import type { PersonType } from './detection.entity';
import type { User } from './user.entity';

export enum ViolationType {
  UNAUTHORIZED_ACCESS = 'unauthorized_access',
  SUSPICIOUS_BEHAVIOR = 'suspicious_behavior',
  RESTRICTED_AREA = 'restricted_area',
  LOITERING = 'loitering',
  RUNNING = 'running',
  LYING = 'lying',
}

export enum ViolationSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface ViolationAiMetadata {
  confidence?: number;
  bbox?: [number, number, number, number];
  track_id?: string;
}

export interface ViolationProps {
  id: string;
  track_id: string;
  person_type?: PersonType | null;
  person_id?: string | null;
  violation_type: ViolationType;
  severity: ViolationSeverity;
  camera_id: string;
  location: string;
  floor_id?: string | null;
  map_x?: number | null;
  map_y?: number | null;
  ai_metadata?: ViolationAiMetadata | null;
  snapshot_url?: string | null;
  video_url?: string | null;
  description?: string | null;
  alert_sent: boolean;
  acknowledged: boolean;
  acknowledged_by?: string | null;
  acknowledger?: User;
  acknowledged_at?: Date | null;
  actions_taken?: string | null;
  resolved: boolean;
  resolved_at?: Date | null;
  timestamp: Date;
  created_at: Date;
}

export class Violation {
  id: string;
  track_id: string;
  person_type?: PersonType | null;
  person_id?: string | null;
  violation_type: ViolationType;
  severity: ViolationSeverity;
  camera_id: string;
  location: string;
  floor_id?: string | null;
  map_x?: number | null;
  map_y?: number | null;
  ai_metadata?: ViolationAiMetadata | null;
  snapshot_url?: string | null;
  video_url?: string | null;
  description?: string | null;
  alert_sent: boolean;
  acknowledged: boolean;
  acknowledged_by?: string | null;
  acknowledger?: User;
  acknowledged_at?: Date | null;
  actions_taken?: string | null;
  resolved: boolean;
  resolved_at?: Date | null;
  timestamp: Date;
  created_at: Date;

  constructor(props: ViolationProps) {
    Object.assign(this, props);
  }
}
