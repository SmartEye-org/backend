import type { Resident } from '../../../domain/entities/resident.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';
import type { CreateResidentInput } from './create-resident.use-case';

export type UpdateResidentInput = Partial<CreateResidentInput>;

export class UpdateResidentUseCase {
  constructor(private readonly residentRepo: IResidentRepository) {}

  async execute(id: string, input: UpdateResidentInput): Promise<Resident> {
    const resident = await this.residentRepo.findById(id, true);
    if (!resident) {
      throw new NotFoundError(`Resident #${id} not found`);
    }
    Object.assign(resident, input);
    return this.residentRepo.save(resident);
  }
}
