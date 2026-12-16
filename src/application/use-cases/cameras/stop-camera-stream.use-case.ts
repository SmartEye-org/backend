import type { Camera } from '../../../domain/entities/camera.entity';
import type { IStreamManager } from '../../ports/stream-manager.port';

export class StopCameraStreamUseCase {
  constructor(private readonly streamManager: IStreamManager) {}

  execute(cameraId: string): Promise<Camera> {
    return this.streamManager.stopStream(cameraId);
  }
}
