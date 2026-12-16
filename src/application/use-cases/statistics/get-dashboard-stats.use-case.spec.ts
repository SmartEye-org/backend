import type { IStatisticsRepository } from '../../../domain/repositories/statistics.repository';
import { GetDashboardStatsUseCase } from './get-dashboard-stats.use-case';

describe('GetDashboardStatsUseCase', () => {
  const repo: jest.Mocked<IStatisticsRepository> = {
    getDashboardSnapshot: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it('computes dashboard metrics and percentage change', async () => {
    repo.getDashboardSnapshot.mockResolvedValue({
      todayDetections: {
        total: '150',
        residents: '100',
        guests: '30',
        unknown: '20',
      },
      yesterdayDetections: 100,
      cameras: { total: '5', online: '4', offline: '1' },
      violations: {
        total: '3',
        critical: '1',
        high: '1',
        medium: '1',
        low: '0',
        unresolved: '2',
      },
      activeTracks: { total: '7' },
    });

    const stats = await new GetDashboardStatsUseCase(repo).execute('b-1');
    expect(stats.today_detections.total).toBe(150);
    expect(stats.today_detections.change_percent).toBe(50);
    expect(stats.active_cameras.online).toBe(4);
    expect(stats.violations_today.unresolved).toBe(2);
    expect(stats.active_tracks.total).toBe(7);
  });
});
