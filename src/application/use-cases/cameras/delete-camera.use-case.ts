import { NotFoundError } from '../../../domain/errors/domain.error';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';

export class DeleteCameraUseCase {
  constructor(private readonly cameraRepo: ICameraRepository) {}

  async execute(id: string): Promise<void> {
    const camera = await this.cameraRepo.findById(id, undefined, true);
    if (!camera) {
      throw new NotFoundError(`Camera with ID ${id} not found`);
    }
    await this.cameraRepo.remove(camera);
  }
}
