import type { Violation } from '../../../domain/entities/violation.entity';
import type {
  IViolationRepository,
  ViolationFilter,
} from '../../../domain/repositories/violation.repository';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../../domain/utils/pagination.util';

export class ListViolationsUseCase {
  constructor(private readonly violationRepo: IViolationRepository) {}

  async execute(
    filter: ViolationFilter = {},
  ): Promise<PaginatedResult<Violation>> {
    const [data, total] = await this.violationRepo.findAll(filter);
    return buildPaginatedResult(
      data,
      total,
      filter.limit ?? 50,
      filter.offset ?? 0,
    );
  }
}
