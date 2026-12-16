import type { Detection } from '../../../domain/entities/detection.entity';
import type { IDetectionRepository } from '../../../domain/repositories/detection.repository';

export interface RecentDetectionsOutput {
  detections: Detection[];
  total: number;
}

export class GetRecentDetectionsUseCase {
  constructor(private readonly detectionRepo: IDetectionRepository) {}

  async execute(
    limit = 50,
    buildingId?: string,
  ): Promise<RecentDetectionsOutput> {
    const detections = await this.detectionRepo.findRecent(limit, buildingId);
    return {
      detections,
      total: detections.length,
    };
  }
}
