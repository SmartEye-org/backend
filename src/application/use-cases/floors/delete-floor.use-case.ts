import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IFloorRepository } from '../../../domain/repositories/floor.repository';

export class DeleteFloorUseCase {
  constructor(private readonly floorRepo: IFloorRepository) {}

  async execute(id: string): Promise<void> {
    const floor = await this.floorRepo.findById(id);
    if (!floor) {
      throw new NotFoundError(`Floor #${id} not found`);
    }
    await this.floorRepo.remove(floor);
  }
}
