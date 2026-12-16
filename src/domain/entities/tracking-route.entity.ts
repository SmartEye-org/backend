import type { PersonType } from './detection.entity';

export enum RouteStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  SUSPICIOUS = 'suspicious',
}

export interface RoutePoint {
  camera_id: string;
  timestamp: string;
  action: string;
}

export interface TrackingRouteProps {
  id: string;
  track_id: string;
  person_type?: PersonType | null;
  person_id?: string | null;
  route: RoutePoint[];
  start_camera?: string | null;
  end_camera?: string | null;
  start_time: Date;
  end_time?: Date | null;
  duration_seconds?: number | null;
  status: RouteStatus;
  violation_detected: boolean;
  created_at: Date;
}

export class TrackingRoute {
  id: string;
  track_id: string;
  person_type?: PersonType | null;
  person_id?: string | null;
  route: RoutePoint[];
  start_camera?: string | null;
  end_camera?: string | null;
  start_time: Date;
  end_time?: Date | null;
  duration_seconds?: number | null;
  status: RouteStatus;
  violation_detected: boolean;
  created_at: Date;

  constructor(props: TrackingRouteProps) {
    Object.assign(this, props);
  }
}
