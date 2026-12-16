import type {
  Resident,
  ResidentStatus,
} from '../../../domain/entities/resident.entity';
import { ConflictError } from '../../../domain/errors/domain.error';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';

export interface CreateResidentInput {
  id: string;
  name: string;
  apartment?: string;
  phone?: string;
  email?: string;
  photo_url?: string;
  face_encoding?: number[];
  status?: ResidentStatus;
  building_id: string;
}

export class CreateResidentUseCase {
  constructor(private readonly residentRepo: IResidentRepository) {}

  async execute(input: CreateResidentInput): Promise<Resident> {
    const existing = await this.residentRepo.findById(input.id);
    if (existing) {
      throw new ConflictError(`Resident with id "${input.id}" already exists`);
    }
    return this.residentRepo.createAndSave(input);
  }
}
