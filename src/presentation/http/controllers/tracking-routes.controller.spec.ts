import { Test, TestingModule } from '@nestjs/testing';
import { ManageTrackingRoutesUseCase } from '../../../application/use-cases/tracking-routes/manage-tracking-routes.use-case';
import { TrackingRoutesController } from './tracking-routes.controller';

describe('TrackingRoutesController', () => {
  let controller: TrackingRoutesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TrackingRoutesController],
      providers: [
        {
          provide: ManageTrackingRoutesUseCase,
          useFactory: () => new ManageTrackingRoutesUseCase(),
        },
      ],
    }).compile();

    controller = module.get(TrackingRoutesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
