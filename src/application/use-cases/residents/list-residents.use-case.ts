import type { Resident } from '../../../domain/entities/resident.entity';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';

export class ListResidentsUseCase {
  constructor(private readonly residentRepo: IResidentRepository) {}

  execute(buildingId?: string): Promise<Resident[]> {
    return this.residentRepo.findAll(buildingId);
  }
}
