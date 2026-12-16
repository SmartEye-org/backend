import type { IStatisticsRepository } from '../../../domain/repositories/statistics.repository';

export interface DashboardStatsOutput {
  today_detections: {
    total: number;
    change_percent: number;
    breakdown: {
      residents: number;
      guests: number;
      unknown: number;
    };
  };
  active_cameras: {
    online: number;
    total: number;
    offline: number;
  };
  violations_today: {
    total: number;
    by_severity: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
    unresolved: number;
  };
  active_tracks: {
    total: number;
  };
}

export class GetDashboardStatsUseCase {
  constructor(private readonly statisticsRepo: IStatisticsRepository) {}

  async execute(buildingId?: string): Promise<DashboardStatsOutput> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);

    const {
      todayDetections,
      yesterdayDetections,
      cameras,
      violations,
      activeTracks,
    } = await this.statisticsRepo.getDashboardSnapshot(
      today,
      yesterday,
      fifteenMinutesAgo,
      buildingId,
    );

    const todayTotal = parseInt(todayDetections?.total ?? '0', 10);
    const changePercent = yesterdayDetections
      ? ((todayTotal - yesterdayDetections) / yesterdayDetections) * 100
      : 0;

    return {
      today_detections: {
        total: todayTotal,
        change_percent: Math.round(changePercent * 10) / 10,
        breakdown: {
          residents: parseInt(todayDetections?.residents ?? '0', 10),
          guests: parseInt(todayDetections?.guests ?? '0', 10),
          unknown: parseInt(todayDetections?.unknown ?? '0', 10),
        },
      },
      active_cameras: {
        online: parseInt(cameras?.online ?? '0', 10),
        total: parseInt(cameras?.total ?? '0', 10),
        offline: parseInt(cameras?.offline ?? '0', 10),
      },
      violations_today: {
        total: parseInt(violations?.total ?? '0', 10),
        by_severity: {
          critical: parseInt(violations?.critical ?? '0', 10),
          high: parseInt(violations?.high ?? '0', 10),
          medium: parseInt(violations?.medium ?? '0', 10),
          low: parseInt(violations?.low ?? '0', 10),
        },
        unresolved: parseInt(violations?.unresolved ?? '0', 10),
      },
      active_tracks: {
        total: parseInt(activeTracks?.total ?? '0', 10),
      },
    };
  }
}
