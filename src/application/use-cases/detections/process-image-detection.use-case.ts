import type { Camera } from '../../../domain/entities/camera.entity';
import {
  type Detection,
  PersonType,
} from '../../../domain/entities/detection.entity';
import type { Resident } from '../../../domain/entities/resident.entity';
import { ValidationError } from '../../../domain/errors/domain.error';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';
import type { IDetectionRepository } from '../../../domain/repositories/detection.repository';
import {
  buildViolationEventPayload,
  mapToSeverity,
  mapToViolationType,
} from '../../../domain/utils/violation-mapper.util';
import type {
  AiDetectionItem,
  IAiInferenceGateway,
} from '../../ports/ai-inference.port';
import type { IRealtimeEventsGateway } from '../../ports/realtime-events.port';
import type { MatchResidentFaceUseCase } from '../residents/match-resident-face.use-case';
import type { CreateViolationUseCase } from '../violations/create-violation.use-case';

export interface ProcessImageDetectionInput {
  imageBuffer: Buffer;
  fileName: string;
  cameraId?: string;
  location?: string;
  buildingId?: string;
}

export interface ProcessImageDetectionOutput {
  saved_detections: number;
  detections: Detection[];
  total_persons: number;
  timestamp: string;
}

export class ProcessImageDetectionUseCase {
  constructor(
    private readonly detectionRepo: IDetectionRepository,
    private readonly cameraRepo: ICameraRepository,
    private readonly aiInferenceGateway: IAiInferenceGateway,
    private readonly realtimeEvents: IRealtimeEventsGateway,
    private readonly matchResidentFace: MatchResidentFaceUseCase,
    private readonly createViolation: CreateViolationUseCase,
  ) {}

  async execute(
    input: ProcessImageDetectionInput,
  ): Promise<ProcessImageDetectionOutput> {
    const cameraId = input.cameraId ?? 'camera-01';
    const camera = await this.cameraRepo.findById(cameraId, input.buildingId);

    if (!camera) {
      throw new ValidationError(`Camera ${cameraId} not found`);
    }

    const aiResults = await this.aiInferenceGateway.detectPersons(
      input.imageBuffer,
      input.fileName,
      camera.id,
      input.location,
    );

    if (aiResults.violations?.length) {
      await this.autoCreateViolations(aiResults.violations, camera);
    }

    const savedDetections: Detection[] = [];

    for (const det of aiResults.detections) {
      let matchedResident: Resident | null = null;
      let personType = PersonType.UNKNOWN;

      if (det.face_detected && det.face_encoding) {
        matchedResident = await this.matchResidentFace.execute(
          det.face_encoding,
          camera.building_id,
        );
        if (matchedResident) {
          personType = PersonType.RESIDENT;
        }
      }

      const saved = await this.detectionRepo.createAndSave({
        camera_id: cameraId,
        track_id: det.track_id || `track_${Date.now()}_${det.person_id}`,
        frame_id: det.frame_id,
        bbox: det.bbox,
        confidence: det.confidence,
        action: det.action,
        person_type: personType,
        person_id: matchedResident?.id,
        person_name: matchedResident?.name,
        face_confidence: det.face_confidence ?? undefined,
        timestamp: new Date(det.timestamp),
      });

      savedDetections.push(saved);
    }

    this.realtimeEvents.broadcastDetection({
      camera_id: cameraId,
      camera_name: camera.name,
      detections: savedDetections.map((d) => ({
        id: d.id,
        track_id: d.track_id,
        person_type: d.person_type,
        person_name: d.person_name,
        confidence: Math.round(d.confidence * 100),
        timestamp: d.timestamp,
      })),
      total_persons: savedDetections.length,
      timestamp: new Date().toISOString(),
    });

    return {
      saved_detections: savedDetections.length,
      detections: savedDetections,
      total_persons: aiResults.total_persons,
      timestamp: aiResults.timestamp,
    };
  }

  private async autoCreateViolations(
    violations: AiDetectionItem[],
    camera: Camera,
  ): Promise<void> {
    for (const v of violations) {
      try {
        const violationType = mapToViolationType(v.violation_type);
        const severity = mapToSeverity(v.violation_severity);
        if (!violationType) continue;

        const created = await this.createViolation.execute({
          track_id: v.track_id,
          violation_type: violationType,
          severity,
          camera_id: camera.id,
          location: camera.location,
          description: v.violation_description ?? `${v.action} detected`,
          timestamp: v.timestamp || new Date().toISOString(),
          floor_id: camera.floor_id ?? undefined,
          map_x: camera.map_x ?? undefined,
          map_y: camera.map_y ?? undefined,
          ai_metadata: {
            confidence: v.confidence,
            bbox: v.bbox as [number, number, number, number],
            track_id: v.track_id,
          },
        });

        const payload = buildViolationEventPayload(
          created,
          camera.building_id ?? null,
        );
        this.realtimeEvents.broadcastViolation(payload);
      } catch {
        // Continue creating remaining violations even if one fails
      }
    }
  }
}
