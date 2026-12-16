import type { Violation } from '../../../domain/entities/violation.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IViolationRepository } from '../../../domain/repositories/violation.repository';

export class GetViolationUseCase {
  constructor(private readonly violationRepo: IViolationRepository) {}

  async execute(id: string, buildingId?: string): Promise<Violation> {
    const violation = await this.violationRepo.findById(id, buildingId);
    if (!violation) {
      throw new NotFoundError(`Violation #${id} not found`);
    }
    return violation;
  }
}
