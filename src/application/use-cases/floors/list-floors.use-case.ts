import type { Floor } from '../../../domain/entities/floor.entity';
import type { IFloorRepository } from '../../../domain/repositories/floor.repository';

export class ListFloorsUseCase {
  constructor(private readonly floorRepo: IFloorRepository) {}

  execute(buildingId?: string): Promise<Floor[]> {
    return this.floorRepo.findAll(buildingId);
  }
}
