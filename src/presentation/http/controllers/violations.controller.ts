import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AcknowledgeViolationUseCase } from '../../../application/use-cases/violations/acknowledge-violation.use-case';
import { CreateViolationUseCase } from '../../../application/use-cases/violations/create-violation.use-case';
import { DeleteViolationUseCase } from '../../../application/use-cases/violations/delete-violation.use-case';
import { GetViolationStatsUseCase } from '../../../application/use-cases/violations/get-violation-stats.use-case';
import { GetViolationUseCase } from '../../../application/use-cases/violations/get-violation.use-case';
import { ListViolationsUseCase } from '../../../application/use-cases/violations/list-violations.use-case';
import { ResolveViolationUseCase } from '../../../application/use-cases/violations/resolve-violation.use-case';
import { type User, UserRole } from '../../../domain/entities/user.entity';
import {
  ViolationSeverity,
  ViolationType,
} from '../../../domain/entities/violation.entity';
import type { ViolationFilter } from '../../../domain/repositories/violation.repository';
import { resolveBuildingScope } from '../../../domain/utils/tenant.util';
import { CurrentUser, Roles } from '../decorators';
import { AcknowledgeViolationDto } from '../dto/violations/acknowledge-violation.dto';
import { CreateViolationDto } from '../dto/violations/create-violation.dto';

@ApiTags('violations')
@ApiBearerAuth()
@Controller('violations')
export class ViolationsController {
  constructor(
    private readonly createViolation: CreateViolationUseCase,
    private readonly listViolations: ListViolationsUseCase,
    private readonly getViolation: GetViolationUseCase,
    private readonly acknowledgeViolation: AcknowledgeViolationUseCase,
    private readonly resolveViolation: ResolveViolationUseCase,
    private readonly deleteViolation: DeleteViolationUseCase,
    private readonly getViolationStats: GetViolationStatsUseCase,
  ) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a violation (internal/AI service use)' })
  @ApiResponse({ status: 201, description: 'Violation created' })
  create(@Body() dto: CreateViolationDto) {
    return this.createViolation.execute(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List violations with filters (scoped to building)',
  })
  @ApiQuery({ name: 'camera_id', required: false })
  @ApiQuery({ name: 'floor_id', required: false })
  @ApiQuery({ name: 'violation_type', required: false, enum: ViolationType })
  @ApiQuery({ name: 'severity', required: false, enum: ViolationSeverity })
  @ApiQuery({ name: 'resolved', required: false, type: Boolean })
  @ApiQuery({ name: 'acknowledged', required: false, type: Boolean })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  findAll(
    @CurrentUser() user: User,
    @Query('camera_id') camera_id?: string,
    @Query('floor_id') floor_id?: string,
    @Query('violation_type') violation_type?: ViolationType,
    @Query('severity') severity?: ViolationSeverity,
    @Query('resolved') resolved?: string,
    @Query('acknowledged') acknowledged?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const filter: ViolationFilter = {
      building_id: resolveBuildingScope(user),
      camera_id,
      floor_id,
      violation_type,
      severity,
      resolved: resolved !== undefined ? resolved === 'true' : undefined,
      acknowledged:
        acknowledged !== undefined ? acknowledged === 'true' : undefined,
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    };
    return this.listViolations.execute(filter);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get violation statistics for dashboard' })
  getStats(@CurrentUser() user: User, @Query('cameraIds') cameraIds?: string) {
    const ids = cameraIds ? cameraIds.split(',') : undefined;
    const buildingId = resolveBuildingScope(user);
    return this.getViolationStats.execute(ids, buildingId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get violation by ID' })
  @ApiResponse({ status: 404, description: 'Violation not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.getViolation.execute(id, resolveBuildingScope(user));
  }

  @Patch(':id/acknowledge')
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.SUPERVISOR,
    UserRole.SECURITY,
  )
  @ApiOperation({
    summary: 'Acknowledge a violation (mark as seen + actions taken)',
  })
  acknowledge(
    @Param('id') id: string,
    @Body() dto: AcknowledgeViolationDto,
    @CurrentUser() user: User,
  ) {
    return this.acknowledgeViolation.execute(
      id,
      user.id,
      dto,
      resolveBuildingScope(user),
    );
  }

  @Patch(':id/resolve')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Resolve a violation (mark as fully handled)' })
  resolve(@Param('id') id: string, @CurrentUser() user: User) {
    return this.resolveViolation.execute(
      id,
      user.id,
      resolveBuildingScope(user),
    );
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete violation (SUPER_ADMIN only)' })
  remove(@Param('id') id: string) {
    return this.deleteViolation.execute(id);
  }
}
