import type { Camera } from '../../../domain/entities/camera.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';
import type {
  IStreamManager,
  StreamInstanceInfo,
} from '../../ports/stream-manager.port';

export interface CameraStreamStatusOutput {
  camera: Camera;
  streamInstance: StreamInstanceInfo | null;
}

export class GetCameraStreamStatusUseCase {
  constructor(
    private readonly cameraRepo: ICameraRepository,
    private readonly streamManager: IStreamManager,
  ) {}

  async execute(cameraId: string): Promise<CameraStreamStatusOutput> {
    const camera = await this.cameraRepo.findById(cameraId, undefined, true);
    if (!camera) {
      throw new NotFoundError(`Camera with ID ${cameraId} not found`);
    }

    return {
      camera,
      streamInstance: this.streamManager.getStreamStatus(cameraId),
    };
  }
}
