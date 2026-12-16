import type { Violation } from '../../../domain/entities/violation.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IViolationRepository } from '../../../domain/repositories/violation.repository';

export class ResolveViolationUseCase {
  constructor(private readonly violationRepo: IViolationRepository) {}

  async execute(
    id: string,
    userId: string,
    buildingId?: string,
  ): Promise<Violation> {
    const violation = await this.violationRepo.findById(id, buildingId);
    if (!violation) {
      throw new NotFoundError(`Violation #${id} not found`);
    }

    violation.resolved = true;
    violation.resolved_at = new Date();
    if (!violation.acknowledged) {
      violation.acknowledged = true;
      violation.acknowledged_by = userId;
      violation.acknowledged_at = new Date();
    }

    return this.violationRepo.save(violation);
  }
}
