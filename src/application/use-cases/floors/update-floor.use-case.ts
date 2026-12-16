import type { Floor } from '../../../domain/entities/floor.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IFloorRepository } from '../../../domain/repositories/floor.repository';
import type { CreateFloorInput } from './create-floor.use-case';

export type UpdateFloorInput = Partial<CreateFloorInput>;

export class UpdateFloorUseCase {
  constructor(private readonly floorRepo: IFloorRepository) {}

  async execute(id: string, input: UpdateFloorInput): Promise<Floor> {
    const floor = await this.floorRepo.findById(id);
    if (!floor) {
      throw new NotFoundError(`Floor #${id} not found`);
    }
    Object.assign(floor, input);
    return this.floorRepo.save(floor);
  }
}
