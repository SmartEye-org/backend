import type { Camera } from '../../../domain/entities/camera.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';

export class GetCameraUseCase {
  constructor(private readonly cameraRepo: ICameraRepository) {}

  async execute(id: string): Promise<Camera> {
    const camera = await this.cameraRepo.findById(id, undefined, true);
    if (!camera) {
      throw new NotFoundError(`Camera with ID ${id} not found`);
    }
    return camera;
  }
}
