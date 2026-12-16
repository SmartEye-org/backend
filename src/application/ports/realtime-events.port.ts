import type { ViolationEventPayload } from '../../domain/utils/violation-mapper.util';

export const REALTIME_EVENTS_GATEWAY = Symbol('REALTIME_EVENTS_GATEWAY');

export interface FrameDetectionItem {
  id?: string | number;
  track_id?: string;
  bbox?: number[];
  confidence: number;
  action?: string;
  person_type?: string;
  person_name?: string | null;
  face_confidence?: number | null;
  violation_detected?: boolean;
  timestamp?: string | Date;
}

export interface FrameBroadcastPayload {
  camera_id: string;
  camera_name: string;
  frame_number: number;
  frame_data: string;
  detections: FrameDetectionItem[];
  total_persons: number;
  timestamp: string;
}

export interface StreamStatusPayload {
  camera_id: string;
  camera_name: string;
  is_streaming: boolean;
  status: string;
}

export interface DetectionBroadcastPayload {
  camera_id: string;
  camera_name?: string;
  location?: string;
  detections: FrameDetectionItem[];
  total_persons: number;
  timestamp: string;
}

export type ViolationBroadcastPayload = ViolationEventPayload;

export interface CameraStatusBroadcastPayload {
  camera_id: string;
  status: string;
  timestamp: string;
}

export type StatsUpdatePayload = Record<string, unknown>;

export interface IRealtimeEventsGateway {
  broadcastFrame(data: FrameBroadcastPayload): void;
  broadcastStreamStatus(data: StreamStatusPayload): void;
  broadcastDetection(data: DetectionBroadcastPayload): void;
  broadcastViolation(data: ViolationBroadcastPayload): void;
  broadcastCameraStatus(data: CameraStatusBroadcastPayload): void;
  broadcastStatsUpdate(data: StatsUpdatePayload): void;
}
