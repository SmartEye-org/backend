export const STATISTICS_REPOSITORY = Symbol('STATISTICS_REPOSITORY');

export interface TodayDetectionsRaw {
  total: string;
  residents: string;
  guests: string;
  unknown: string;
}

export interface CameraStatsRaw {
  total: string;
  online: string;
  offline: string;
}

export interface ViolationStatsRaw {
  total: string;
  critical: string;
  high: string;
  medium: string;
  low: string;
  unresolved: string;
}

export interface ActiveTracksRaw {
  total: string;
}

export interface DashboardStatsSnapshot {
  todayDetections: TodayDetectionsRaw | undefined;
  yesterdayDetections: number;
  cameras: CameraStatsRaw | undefined;
  violations: ViolationStatsRaw | undefined;
  activeTracks: ActiveTracksRaw | undefined;
}

export interface IStatisticsRepository {
  getDashboardSnapshot(
    today: Date,
    yesterday: Date,
    fifteenMinutesAgo: Date,
    buildingId?: string,
  ): Promise<DashboardStatsSnapshot>;
}
