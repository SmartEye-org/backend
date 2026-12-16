import { Controller } from '@nestjs/common';
import { ManageTrackingRoutesUseCase } from '../../../application/use-cases/tracking-routes/manage-tracking-routes.use-case';

@Controller('tracking-routes')
export class TrackingRoutesController {
  constructor(
    private readonly manageTrackingRoutes: ManageTrackingRoutesUseCase,
  ) {}
}
