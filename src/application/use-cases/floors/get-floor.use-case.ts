import type { Floor } from '../../../domain/entities/floor.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IFloorRepository } from '../../../domain/repositories/floor.repository';

export class GetFloorUseCase {
  constructor(private readonly floorRepo: IFloorRepository) {}

  async execute(id: string): Promise<Floor> {
    const floor = await this.floorRepo.findById(id);
    if (!floor) {
      throw new NotFoundError(`Floor #${id} not found`);
    }
    return floor;
  }
}
