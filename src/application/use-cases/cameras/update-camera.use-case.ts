import type { Camera } from '../../../domain/entities/camera.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';
import type { CreateCameraInput } from './create-camera.use-case';

export type UpdateCameraInput = Partial<CreateCameraInput>;

export class UpdateCameraUseCase {
  constructor(private readonly cameraRepo: ICameraRepository) {}

  async execute(id: string, input: UpdateCameraInput): Promise<Camera> {
    const camera = await this.cameraRepo.findById(id, undefined, true);
    if (!camera) {
      throw new NotFoundError(`Camera with ID ${id} not found`);
    }
    Object.assign(camera, input);
    return this.cameraRepo.save(camera);
  }
}
