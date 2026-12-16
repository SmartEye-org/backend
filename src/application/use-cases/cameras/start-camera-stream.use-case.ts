import type { Camera } from '../../../domain/entities/camera.entity';
import type { IStreamManager } from '../../ports/stream-manager.port';

export class StartCameraStreamUseCase {
  constructor(private readonly streamManager: IStreamManager) {}

  execute(cameraId: string, fps?: number): Promise<Camera> {
    return this.streamManager.startStream(cameraId, fps);
  }
}
