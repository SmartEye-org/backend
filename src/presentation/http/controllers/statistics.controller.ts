import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GetDashboardStatsUseCase } from '../../../application/use-cases/statistics/get-dashboard-stats.use-case';
import type { User } from '../../../domain/entities/user.entity';
import { resolveBuildingScope } from '../../../domain/utils/tenant.util';
import { CurrentUser } from '../decorators';
import { ApiResponseDto } from '../dto/common/api-response.dto';
import { DashboardResponseDto } from '../dto/statistics/response/dashboard-response.dto';

@ApiTags('statistics')
@ApiBearerAuth()
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly getDashboardStats: GetDashboardStatsUseCase) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Get dashboard statistics',
    description:
      'Retrieve overall dashboard statistics scoped to the user building',
  })
  @ApiQuery({ name: 'buildingId', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Dashboard statistics',
    type: DashboardResponseDto,
  })
  async getDashboard(
    @CurrentUser() user: User,
    @Query('buildingId') buildingId?: string,
  ) {
    const scope = resolveBuildingScope(user, buildingId);
    const data = await this.getDashboardStats.execute(scope);

    return new ApiResponseDto(
      data,
      'Dashboard statistics retrieved successfully',
      200,
    );
  }
}
