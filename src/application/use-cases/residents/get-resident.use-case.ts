import type { Resident } from '../../../domain/entities/resident.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';

export class GetResidentUseCase {
  constructor(private readonly residentRepo: IResidentRepository) {}

  async execute(id: string): Promise<Resident> {
    const resident = await this.residentRepo.findById(id, true);
    if (!resident) {
      throw new NotFoundError(`Resident #${id} not found`);
    }
    return resident;
  }
}
