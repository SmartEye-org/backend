import type { IViolationRepository } from '../../../domain/repositories/violation.repository';

export interface ViolationStatsOutput {
  total: number;
  unresolved: number;
  unacknowledged: number;
  by_type: Record<string, number>;
  by_severity: Record<string, number>;
}

export class GetViolationStatsUseCase {
  constructor(private readonly violationRepo: IViolationRepository) {}

  async execute(
    cameraIds?: string[],
    buildingId?: string,
  ): Promise<ViolationStatsOutput> {
    const all = await this.violationRepo.findForStats(cameraIds, buildingId);

    const by_type: Record<string, number> = {};
    const by_severity: Record<string, number> = {};
    let unresolved = 0;
    let unacknowledged = 0;

    for (const v of all) {
      by_type[v.violation_type] = (by_type[v.violation_type] || 0) + 1;
      by_severity[v.severity] = (by_severity[v.severity] || 0) + 1;
      if (!v.resolved) unresolved++;
      if (!v.acknowledged) unacknowledged++;
    }

    return {
      total: all.length,
      unresolved,
      unacknowledged,
      by_type,
      by_severity,
    };
  }
}
