import type { PersonType } from '../../../domain/entities/detection.entity';
import type {
  DetectionEventsFilter,
  IDetectionRepository,
} from '../../../domain/repositories/detection.repository';
import { buildPaginatedResult } from '../../../domain/utils/pagination.util';
import {
  getAlertLevel,
  getEventDetails,
} from '../../../domain/utils/violation-mapper.util';

export interface DetectionEventItemOutput {
  id: string;
  event_id: string;
  camera_id: string;
  camera_name: string;
  detected_time: string;
  track_id: string;
  person_type: PersonType;
  person_name?: string | null;
  face_id: string;
  action: string;
  confidence: number;
  face_confidence: number | null;
  event_type: string;
  event_details: string;
  alert_level: 'normal' | 'warning' | 'critical';
  bbox: number[];
  snapshot_url: string;
  has_violation: boolean;
  is_acknowledged: boolean;
  notes: null;
}

export interface RecentEventsOutput {
  events: DetectionEventItemOutput[];
  total: number;
  page: number;
  pages: number;
}

export class GetRecentEventsUseCase {
  constructor(private readonly detectionRepo: IDetectionRepository) {}

  async execute(params: DetectionEventsFilter): Promise<RecentEventsOutput> {
    const limit = params.limit ?? 50;
    const offset = params.offset ?? 0;

    const [detections, total] =
      await this.detectionRepo.findRecentEvents(params);

    const events: DetectionEventItemOutput[] = detections.map((d) => ({
      id: d.id.toString(),
      event_id: `EVT-${String(d.id).padStart(6, '0')}`,
      camera_id: d.camera_id,
      camera_name: d.camera?.name || 'Unknown',
      detected_time: d.timestamp.toISOString(),
      track_id: d.track_id,
      person_type: d.person_type,
      person_name: d.person_name,
      face_id: d.person_name
        ? `Face #${d.person_id}`
        : `Face #${d.track_id.slice(-3)}`,
      action: d.action || 'unknown',
      confidence: Math.round(d.confidence * 100),
      face_confidence: d.face_confidence
        ? Math.round(d.face_confidence * 100)
        : null,
      event_type: d.person_name ? 'Face Recognition' : 'Person Detection',
      event_details: getEventDetails(d),
      alert_level: getAlertLevel(d),
      bbox: d.bbox,
      snapshot_url: `/api/detections/${d.id}/snapshot`,
      has_violation: d.violation_detected ?? false,
      is_acknowledged: false,
      notes: null,
    }));

    const paginated = buildPaginatedResult(events, total, limit, offset);
    return {
      events: paginated.data,
      total: paginated.total,
      page: paginated.page,
      pages: paginated.pages,
    };
  }
}
