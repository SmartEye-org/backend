import type { Building } from './building.entity';
import type { Detection } from './detection.entity';
import type { Floor } from './floor.entity';

export enum CameraZoneType {
  ENTRANCE = 'entrance',
  LOBBY = 'lobby',
  ELEVATOR = 'elevator',
  FLOOR = 'floor',
  RESTRICTED = 'restricted',
}

export enum CameraStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
}

export enum StreamType {
  RTSP = 'rtsp',
  HTTP = 'http',
  FILE = 'file',
  WEBCAM = 'webcam',
}

export interface StreamConfig {
  fps?: number;
  resolution?: string;
  codec?: string;
  buffer_size?: number;
}

export interface CameraProps {
  id: string;
  name: string;
  location: string;
  zone_type?: CameraZoneType | null;
  coordinates?: string | null;
  rtsp_url?: string | null;
  status: CameraStatus;
  fps: number;
  resolution: string;
  stream_url?: string | null;
  stream_type: StreamType;
  is_streaming: boolean;
  stream_config?: StreamConfig | null;
  last_frame_at?: Date | null;
  frame_count: number;
  floor_id?: string | null;
  floor?: Floor;
  map_x?: number | null;
  map_y?: number | null;
  fov_angle?: number | null;
  fov_width?: number | null;
  fov_range?: number | null;
  building_id: string;
  building?: Building;
  detections?: Detection[];
  created_at: Date;
  updated_at: Date;
}

export class Camera {
  id: string;
  name: string;
  location: string;
  zone_type?: CameraZoneType | null;
  coordinates?: string | null;
  rtsp_url?: string | null;
  status: CameraStatus;
  fps: number;
  resolution: string;
  stream_url?: string | null;
  stream_type: StreamType;
  is_streaming: boolean;
  stream_config?: StreamConfig | null;
  last_frame_at?: Date | null;
  frame_count: number;
  floor_id?: string | null;
  floor?: Floor;
  map_x?: number | null;
  map_y?: number | null;
  fov_angle?: number | null;
  fov_width?: number | null;
  fov_range?: number | null;
  building_id: string;
  building?: Building;
  detections?: Detection[];
  created_at: Date;
  updated_at: Date;

  constructor(props: CameraProps) {
    Object.assign(this, props);
  }
}
