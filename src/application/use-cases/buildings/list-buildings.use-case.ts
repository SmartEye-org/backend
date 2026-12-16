import type { Building } from '../../../domain/entities/building.entity';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';

export class ListBuildingsUseCase {
  constructor(private readonly buildingRepo: IBuildingRepository) {}

  execute(buildingId?: string): Promise<Building[]> {
    return this.buildingRepo.findAll(buildingId);
  }
}
