import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  ActiveTracksRaw,
  CameraStatsRaw,
  DashboardStatsSnapshot,
  IStatisticsRepository,
  TodayDetectionsRaw,
  ViolationStatsRaw,
} from '../../../domain/repositories/statistics.repository';
import { CameraOrmEntity } from '../entities/camera.orm-entity';
import { DetectionOrmEntity } from '../entities/detection.orm-entity';
import { ViolationOrmEntity } from '../entities/violation.orm-entity';

@Injectable()
export class TypeOrmStatisticsRepository implements IStatisticsRepository {
  constructor(
    @InjectRepository(DetectionOrmEntity)
    private readonly detectionRepo: Repository<DetectionOrmEntity>,
    @InjectRepository(CameraOrmEntity)
    private readonly cameraRepo: Repository<CameraOrmEntity>,
    @InjectRepository(ViolationOrmEntity)
    private readonly violationRepo: Repository<ViolationOrmEntity>,
  ) {}

  async getDashboardSnapshot(
    today: Date,
    yesterday: Date,
    fifteenMinutesAgo: Date,
    buildingId?: string,
  ): Promise<DashboardStatsSnapshot> {
    const todayQb = this.detectionRepo
      .createQueryBuilder('d')
      .select('COUNT(*)', 'total')
      .addSelect(
        "COUNT(CASE WHEN d.person_type = 'resident' THEN 1 END)",
        'residents',
      )
      .addSelect(
        "COUNT(CASE WHEN d.person_type = 'guest' THEN 1 END)",
        'guests',
      )
      .addSelect(
        "COUNT(CASE WHEN d.person_type = 'unknown' THEN 1 END)",
        'unknown',
      )
      .where('d.timestamp >= :today', { today });

    const yesterdayQb = this.detectionRepo
      .createQueryBuilder('d')
      .where('d.timestamp >= :yesterday AND d.timestamp < :today', {
        yesterday,
        today,
      });

    const camerasQb = this.cameraRepo
      .createQueryBuilder('c')
      .select('COUNT(*)', 'total')
      .addSelect("COUNT(CASE WHEN c.status = 'online' THEN 1 END)", 'online')
      .addSelect("COUNT(CASE WHEN c.status = 'offline' THEN 1 END)", 'offline');

    const violationsQb = this.violationRepo
      .createQueryBuilder('v')
      .select('COUNT(*)', 'total')
      .addSelect(
        "COUNT(CASE WHEN v.severity = 'critical' THEN 1 END)",
        'critical',
      )
      .addSelect("COUNT(CASE WHEN v.severity = 'high' THEN 1 END)", 'high')
      .addSelect("COUNT(CASE WHEN v.severity = 'medium' THEN 1 END)", 'medium')
      .addSelect("COUNT(CASE WHEN v.severity = 'low' THEN 1 END)", 'low')
      .addSelect('COUNT(CASE WHEN v.resolved = false THEN 1 END)', 'unresolved')
      .where('v.timestamp >= :today', { today });

    const activeTracksQb = this.detectionRepo
      .createQueryBuilder('d')
      .select('COUNT(DISTINCT d.track_id)', 'total')
      .where('d.timestamp >= :fifteenMinutesAgo', { fifteenMinutesAgo });

    if (buildingId) {
      todayQb
        .innerJoin('d.camera', 'c')
        .andWhere('c.building_id = :buildingId', { buildingId });
      yesterdayQb
        .innerJoin('d.camera', 'c')
        .andWhere('c.building_id = :buildingId', { buildingId });
      camerasQb.where('c.building_id = :buildingId', { buildingId });
      violationsQb
        .innerJoin(CameraOrmEntity, 'c', 'c.id = v.camera_id')
        .andWhere('c.building_id = :buildingId', { buildingId });
      activeTracksQb
        .innerJoin('d.camera', 'c')
        .andWhere('c.building_id = :buildingId', { buildingId });
    }

    const [
      todayDetections,
      yesterdayDetections,
      cameras,
      violations,
      activeTracks,
    ] = await Promise.all([
      todayQb.getRawOne<TodayDetectionsRaw>(),
      yesterdayQb.getCount(),
      camerasQb.getRawOne<CameraStatsRaw>(),
      violationsQb.getRawOne<ViolationStatsRaw>(),
      activeTracksQb.getRawOne<ActiveTracksRaw>(),
    ]);

    return {
      todayDetections,
      yesterdayDetections,
      cameras,
      violations,
      activeTracks,
    };
  }
}
