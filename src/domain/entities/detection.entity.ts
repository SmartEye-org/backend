import type { Camera } from './camera.entity';
import type { Resident } from './resident.entity';

export enum PersonType {
  RESIDENT = 'resident',
  GUEST = 'guest',
  UNKNOWN = 'unknown',
}

export interface DetectionProps {
  id: string;
  camera_id: string;
  camera?: Camera;
  track_id: string;
  frame_id?: number | null;
  bbox: number[];
  confidence: number;
  action?: string | null;
  person_type: PersonType;
  person_id?: string | null;
  person?: Resident;
  person_name?: string | null;
  face_confidence?: number | null;
  violation_detected: boolean;
  timestamp: Date;
  created_at: Date;
}

export class Detection {
  id: string;
  camera_id: string;
  camera?: Camera;
  track_id: string;
  frame_id?: number | null;
  bbox: number[];
  confidence: number;
  action?: string | null;
  person_type: PersonType;
  person_id?: string | null;
  person?: Resident;
  person_name?: string | null;
  face_confidence?: number | null;
  violation_detected: boolean;
  timestamp: Date;
  created_at: Date;

  constructor(props: DetectionProps) {
    Object.assign(this, props);
  }
}
