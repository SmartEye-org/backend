import type {
  Building,
  BuildingStatus,
  GeoLocation,
} from '../../../domain/entities/building.entity';
import { ConflictError } from '../../../domain/errors/domain.error';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';

export interface CreateBuildingInput {
  name: string;
  code: string;
  address?: string;
  city?: string;
  location?: GeoLocation;
  contact_email?: string;
  contact_phone?: string;
  status?: BuildingStatus;
  subscription_expires_at?: string;
}

export class CreateBuildingUseCase {
  constructor(private readonly buildingRepo: IBuildingRepository) {}

  async execute(input: CreateBuildingInput): Promise<Building> {
    const existing = await this.buildingRepo.findByNameOrCode(
      input.name,
      input.code,
    );
    if (existing) {
      throw new ConflictError('Building with this name or code already exists');
    }

    return this.buildingRepo.createAndSave({
      ...input,
      subscription_expires_at: input.subscription_expires_at
        ? new Date(input.subscription_expires_at)
        : undefined,
    });
  }
}
