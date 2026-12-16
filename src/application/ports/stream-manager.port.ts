import type { Camera } from '../../domain/entities/camera.entity';

export const STREAM_MANAGER = Symbol('STREAM_MANAGER');

export interface StreamInstanceInfo {
  cameraId: string;
  frameCount: number;
  startedAt: Date;
  isActive: boolean;
}

export interface IStreamManager {
  startStream(cameraId: string, fps?: number): Promise<Camera>;
  stopStream(cameraId: string): Promise<Camera>;
  getStreamStatus(cameraId: string): StreamInstanceInfo | null;
  getActiveStreams(): StreamInstanceInfo[];
  isStreaming(cameraId: string): boolean;
  stopAllStreams(): Promise<void>;
}
