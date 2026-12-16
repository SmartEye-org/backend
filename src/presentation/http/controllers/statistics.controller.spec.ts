import { Test, TestingModule } from '@nestjs/testing';
import { GetDashboardStatsUseCase } from '../../../application/use-cases/statistics/get-dashboard-stats.use-case';
import { StatisticsController } from './statistics.controller';

describe('StatisticsController', () => {
  let controller: StatisticsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StatisticsController],
      providers: [
        {
          provide: GetDashboardStatsUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(StatisticsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
