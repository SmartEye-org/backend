import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';

export class DeleteResidentUseCase {
  constructor(private readonly residentRepo: IResidentRepository) {}

  async execute(id: string): Promise<void> {
    const resident = await this.residentRepo.findById(id, true);
    if (!resident) {
      throw new NotFoundError(`Resident #${id} not found`);
    }
    await this.residentRepo.remove(resident);
  }
}
