import type { Camera } from '../../../domain/entities/camera.entity';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';

export class ListCamerasUseCase {
  constructor(private readonly cameraRepo: ICameraRepository) {}

  execute(buildingId?: string): Promise<Camera[]> {
    return this.cameraRepo.findAll(buildingId);
  }
}
