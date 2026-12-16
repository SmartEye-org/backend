import {
  Camera,
  CameraStatus,
  StreamType,
} from '../../../domain/entities/camera.entity';
import { Detection, PersonType } from '../../../domain/entities/detection.entity';
import { ValidationError } from '../../../domain/errors/domain.error';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';
import type { IDetectionRepository } from '../../../domain/repositories/detection.repository';
import type { IAiInferenceGateway } from '../../ports/ai-inference.port';
import type { IRealtimeEventsGateway } from '../../ports/realtime-events.port';
import type { MatchResidentFaceUseCase } from '../residents/match-resident-face.use-case';
import type { CreateViolationUseCase } from '../violations/create-violation.use-case';
import { GetRecentDetectionsUseCase } from './get-recent-detections.use-case';
import { GetRecentEventsUseCase } from './get-recent-events.use-case';
import { ProcessImageDetectionUseCase } from './process-image-detection.use-case';

describe('Detections Use Cases', () => {
  const detectionRepo: jest.Mocked<IDetectionRepository> = {
    createAndSave: jest.fn(),
    findRecentEvents: jest.fn(),
    findRecent: jest.fn(),
  };

  const cameraRepo: jest.Mocked<ICameraRepository> = {
    createAndSave: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByBuilding: jest.fn(),
    findOnline: jest.fn(),
    findStreaming: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const aiGateway: jest.Mocked<IAiInferenceGateway> = {
    detectPersons: jest.fn(),
  };

  const realtime: jest.Mocked<IRealtimeEventsGateway> = {
    broadcastFrame: jest.fn(),
    broadcastStreamStatus: jest.fn(),
    broadcastDetection: jest.fn(),
    broadcastViolation: jest.fn(),
    broadcastCameraStatus: jest.fn(),
    broadcastStatsUpdate: jest.fn(),
  };

  const matchResidentFace = {
    execute: jest.fn(),
  } as unknown as MatchResidentFaceUseCase;

  const createViolation = {
    execute: jest.fn(),
  } as unknown as CreateViolationUseCase;

  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when camera does not exist', async () => {
    cameraRepo.findById.mockResolvedValue(null);
    const useCase = new ProcessImageDetectionUseCase(
      detectionRepo,
      cameraRepo,
      aiGateway,
      realtime,
      matchResidentFace,
      createViolation,
    );

    await expect(
      useCase.execute({
        imageBuffer: Buffer.from('img'),
        fileName: 'frame.jpg',
        cameraId: 'missing',
      }),
    ).rejects.toThrow(ValidationError);
  });

  it('processes image detections and broadcasts over realtime port', async () => {
    const cam = new Camera({
      id: 'cam-1',
      name: 'Lobby',
      location: '1F',
      status: CameraStatus.ONLINE,
      fps: 25,
      resolution: '1920x1080',
      stream_type: StreamType.RTSP,
      is_streaming: true,
      frame_count: 0,
      building_id: 'b-1',
      created_at: new Date(),
      updated_at: new Date(),
    });
    cameraRepo.findById.mockResolvedValue(cam);
    aiGateway.detectPersons.mockResolvedValue({
      detections: [
        {
          track_id: 'trk-1',
          person_id: 1,
          frame_id: 1,
          bbox: [0, 0, 100, 200],
          confidence: 0.92,
          action: 'walking',
          face_detected: false,
          timestamp: new Date().toISOString(),
        },
      ],
      violations: [],
      total_persons: 1,
      timestamp: new Date().toISOString(),
    });
    detectionRepo.createAndSave.mockResolvedValue(
      new Detection({
        id: '10',
        camera_id: 'cam-1',
        track_id: 'trk-1',
        bbox: [0, 0, 100, 200],
        confidence: 0.92,
        action: 'walking',
        person_type: PersonType.UNKNOWN,
        violation_detected: false,
        timestamp: new Date(),
        created_at: new Date(),
      }),
    );

    const useCase = new ProcessImageDetectionUseCase(
      detectionRepo,
      cameraRepo,
      aiGateway,
      realtime,
      matchResidentFace,
      createViolation,
    );
    const res = await useCase.execute({
      imageBuffer: Buffer.from('img'),
      fileName: 'frame.jpg',
      cameraId: 'cam-1',
    });

    expect(res.saved_detections).toBe(1);
    expect(realtime.broadcastDetection).toHaveBeenCalledTimes(1);
  });

  it('returns recent detections and formatted events', async () => {
    detectionRepo.findRecent.mockResolvedValue([]);
    const recent = await new GetRecentDetectionsUseCase(detectionRepo).execute(
      20,
      'b-1',
    );
    expect(recent).toEqual({ detections: [], total: 0 });

    detectionRepo.findRecentEvents.mockResolvedValue([[], 0]);
    const events = await new GetRecentEventsUseCase(detectionRepo).execute({
      building_id: 'b-1',
    });
    expect(events).toEqual({ events: [], total: 0, page: 1, pages: 0 });
  });
});
