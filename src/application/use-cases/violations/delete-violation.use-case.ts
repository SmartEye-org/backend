import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IViolationRepository } from '../../../domain/repositories/violation.repository';

export class DeleteViolationUseCase {
  constructor(private readonly violationRepo: IViolationRepository) {}

  async execute(id: string): Promise<void> {
    const violation = await this.violationRepo.findById(id);
    if (!violation) {
      throw new NotFoundError(`Violation #${id} not found`);
    }
    await this.violationRepo.remove(violation);
  }
}
