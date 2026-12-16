import type { Violation } from '../../../domain/entities/violation.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IViolationRepository } from '../../../domain/repositories/violation.repository';

export interface AcknowledgeViolationInput {
  actions_taken?: string;
}

export class AcknowledgeViolationUseCase {
  constructor(private readonly violationRepo: IViolationRepository) {}

  async execute(
    id: string,
    userId: string,
    input: AcknowledgeViolationInput,
    buildingId?: string,
  ): Promise<Violation> {
    const violation = await this.violationRepo.findById(id, buildingId);
    if (!violation) {
      throw new NotFoundError(`Violation #${id} not found`);
    }

    violation.acknowledged = true;
    violation.acknowledged_by = userId;
    violation.acknowledged_at = new Date();
    if (input.actions_taken) {
      violation.actions_taken = input.actions_taken;
    }

    return this.violationRepo.save(violation);
  }
}
