import { Module } from '@nestjs/common';
import { GetDashboardStatsUseCase } from '../../application/use-cases/statistics/get-dashboard-stats.use-case';
import {
  type IStatisticsRepository,
  STATISTICS_REPOSITORY,
} from '../../domain/repositories/statistics.repository';
import { StatisticsController } from '../../presentation/http/controllers/statistics.controller';

@Module({
  controllers: [StatisticsController],
  providers: [
    {
      provide: GetDashboardStatsUseCase,
      useFactory: (repo: IStatisticsRepository) =>
        new GetDashboardStatsUseCase(repo),
      inject: [STATISTICS_REPOSITORY],
    },
  ],
})
export class StatisticsModule {}
