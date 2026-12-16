import type { Building } from '../../../domain/entities/building.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';
import type { CreateBuildingInput } from './create-building.use-case';

export type UpdateBuildingInput = Partial<CreateBuildingInput>;

export class UpdateBuildingUseCase {
  constructor(private readonly buildingRepo: IBuildingRepository) {}

  async execute(id: string, input: UpdateBuildingInput): Promise<Building> {
    const building = await this.buildingRepo.findById(id, true);
    if (!building) {
      throw new NotFoundError(`Building #${id} not found`);
    }

    Object.assign(building, {
      ...input,
      subscription_expires_at: input.subscription_expires_at
        ? new Date(input.subscription_expires_at)
        : building.subscription_expires_at,
    });

    return this.buildingRepo.save(building);
  }
}
