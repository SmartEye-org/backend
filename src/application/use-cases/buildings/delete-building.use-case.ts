import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';

export class DeleteBuildingUseCase {
  constructor(private readonly buildingRepo: IBuildingRepository) {}

  async execute(id: string): Promise<void> {
    const building = await this.buildingRepo.findById(id, true);
    if (!building) {
      throw new NotFoundError(`Building #${id} not found`);
    }
    await this.buildingRepo.remove(building);
  }
}
