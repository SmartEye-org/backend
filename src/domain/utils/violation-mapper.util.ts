import { type Detection, PersonType } from '../entities/detection.entity';
import {
  type Violation,
  ViolationSeverity,
  ViolationType,
} from '../entities/violation.entity';

const VIOLATION_TYPE_MAP: Record<string, ViolationType> = {
  lying: ViolationType.LYING,
  running: ViolationType.RUNNING,
  unauthorized_access: ViolationType.UNAUTHORIZED_ACCESS,
  suspicious_behavior: ViolationType.SUSPICIOUS_BEHAVIOR,
  restricted_area: ViolationType.RESTRICTED_AREA,
  loitering: ViolationType.LOITERING,
};

const VIOLATION_SEVERITY_MAP: Record<string, ViolationSeverity> = {
  low: ViolationSeverity.LOW,
  medium: ViolationSeverity.MEDIUM,
  high: ViolationSeverity.HIGH,
  critical: ViolationSeverity.CRITICAL,
};

export function mapToViolationType(raw?: string | null): ViolationType | null {
  if (!raw) return null;
  return VIOLATION_TYPE_MAP[raw.toLowerCase()] ?? null;
}

export function mapToSeverity(raw?: string | null): ViolationSeverity {
  if (!raw) return ViolationSeverity.MEDIUM;
  return VIOLATION_SEVERITY_MAP[raw.toLowerCase()] ?? ViolationSeverity.MEDIUM;
}

export function getEventDetails(
  detection: Pick<Detection, 'person_name' | 'person_type' | 'action'>,
): string {
  const actionSuffix = detection.action ? ` (${detection.action})` : '';

  if (detection.person_name) {
    return `Known - ${detection.person_name}${actionSuffix}`;
  }

  if (detection.person_type === PersonType.GUEST) {
    return `Guest${actionSuffix}`;
  }

  return `Unknown person${actionSuffix}`;
}

export function getAlertLevel(
  detection: Pick<Detection, 'person_type' | 'action'>,
): 'normal' | 'warning' | 'critical' {
  if (detection.person_type === PersonType.UNKNOWN) {
    return 'warning';
  }

  if (detection.action === 'running' || detection.action === 'lying') {
    return 'warning';
  }

  return 'normal';
}

export interface ViolationEventPayload {
  event_id: string;
  type: 'violation';
  building_id: string | null;
  floor_id: string | null;
  camera_id: string;
  violation_type: string;
  severity: string;
  timestamp: string;
  map_anchor: { x: number | null; y: number | null; source: string };
  evidence: { snapshot_url: string | null; video_url: string | null };
  ai: { confidence?: number; bbox?: number[]; track_id?: string };
}

export function buildViolationEventPayload(
  violation: Violation,
  buildingId: string | null,
): ViolationEventPayload {
  return {
    event_id: String(violation.id),
    type: 'violation',
    building_id: buildingId,
    floor_id: violation.floor_id ?? null,
    camera_id: violation.camera_id,
    violation_type: violation.violation_type,
    severity: violation.severity,
    timestamp: violation.timestamp.toISOString(),
    map_anchor: {
      x: violation.map_x ?? null,
      y: violation.map_y ?? null,
      source: 'camera',
    },
    evidence: {
      snapshot_url: violation.snapshot_url ?? null,
      video_url: violation.video_url ?? null,
    },
    ai: {
      confidence: violation.ai_metadata?.confidence,
      bbox: violation.ai_metadata?.bbox,
      track_id: violation.ai_metadata?.track_id ?? violation.track_id,
    },
  };
}
