import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateBuildingUseCase } from '../../../application/use-cases/buildings/create-building.use-case';
import { DeleteBuildingUseCase } from '../../../application/use-cases/buildings/delete-building.use-case';
import { GetBuildingUseCase } from '../../../application/use-cases/buildings/get-building.use-case';
import { ListBuildingsUseCase } from '../../../application/use-cases/buildings/list-buildings.use-case';
import { UpdateBuildingUseCase } from '../../../application/use-cases/buildings/update-building.use-case';
import { type User, UserRole } from '../../../domain/entities/user.entity';
import {
  assertSameBuilding,
  resolveBuildingScope,
} from '../../../domain/utils/tenant.util';
import { CurrentUser, Roles } from '../decorators';
import { CreateBuildingDto } from '../dto/buildings/create-building.dto';
import { UpdateBuildingDto } from '../dto/buildings/update-building.dto';

@ApiTags('buildings')
@ApiBearerAuth()
@Controller('buildings')
export class BuildingsController {
  constructor(
    private readonly createBuilding: CreateBuildingUseCase,
    private readonly listBuildings: ListBuildingsUseCase,
    private readonly getBuilding: GetBuildingUseCase,
    private readonly updateBuilding: UpdateBuildingUseCase,
    private readonly deleteBuilding: DeleteBuildingUseCase,
  ) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new building (SUPER_ADMIN only)' })
  @ApiResponse({ status: 201, description: 'Building created successfully' })
  @ApiResponse({
    status: 409,
    description: 'Building name or code already exists',
  })
  create(@Body() dto: CreateBuildingDto) {
    return this.createBuilding.execute(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List buildings (scoped to user building)' })
  @ApiResponse({ status: 200, description: 'List of buildings' })
  findAll(@CurrentUser() user: User) {
    const scope = resolveBuildingScope(user);
    return this.listBuildings.execute(scope);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get building by ID (with cameras & residents)' })
  @ApiResponse({ status: 200, description: 'Building details' })
  @ApiResponse({ status: 404, description: 'Building not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    assertSameBuilding(user, id);
    return this.getBuilding.execute(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update building' })
  @ApiResponse({ status: 200, description: 'Building updated' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBuildingDto,
    @CurrentUser() user: User,
  ) {
    assertSameBuilding(user, id);
    return this.updateBuilding.execute(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete building (SUPER_ADMIN only)' })
  @ApiResponse({ status: 200, description: 'Building deleted' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.deleteBuilding.execute(id);
  }
}
