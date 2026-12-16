import { Module } from '@nestjs/common';
import { ManageTrackingRoutesUseCase } from '../../application/use-cases/tracking-routes/manage-tracking-routes.use-case';
import { TrackingRoutesController } from '../../presentation/http/controllers/tracking-routes.controller';

@Module({
  controllers: [TrackingRoutesController],
  providers: [
    {
      provide: ManageTrackingRoutesUseCase,
      useFactory: () => new ManageTrackingRoutesUseCase(),
    },
  ],
})
export class TrackingRoutesModule {}
