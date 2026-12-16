import type { Building } from '../../../domain/entities/building.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';

export class GetBuildingUseCase {
  constructor(private readonly buildingRepo: IBuildingRepository) {}

  async execute(id: string): Promise<Building> {
    const building = await this.buildingRepo.findById(id, true);
    if (!building) {
      throw new NotFoundError(`Building #${id} not found`);
    }
    return building;
  }
}
