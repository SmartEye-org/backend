import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CreateFloorUseCase } from '../../../application/use-cases/floors/create-floor.use-case';
import { DeleteFloorUseCase } from '../../../application/use-cases/floors/delete-floor.use-case';
import { GetFloorUseCase } from '../../../application/use-cases/floors/get-floor.use-case';
import { ListFloorsUseCase } from '../../../application/use-cases/floors/list-floors.use-case';
import { UpdateFloorUseCase } from '../../../application/use-cases/floors/update-floor.use-case';
import { type User, UserRole } from '../../../domain/entities/user.entity';
import {
  assertSameBuilding,
  resolveBuildingScope,
} from '../../../domain/utils/tenant.util';
import { CurrentUser, Roles } from '../decorators';
import { CreateFloorDto } from '../dto/floors/create-floor.dto';
import { UpdateFloorDto } from '../dto/floors/update-floor.dto';

@ApiTags('Floors')
@ApiBearerAuth()
@Controller('floors')
export class FloorsController {
  constructor(
    private readonly createFloor: CreateFloorUseCase,
    private readonly listFloors: ListFloorsUseCase,
    private readonly getFloor: GetFloorUseCase,
    private readonly updateFloor: UpdateFloorUseCase,
    private readonly deleteFloor: DeleteFloorUseCase,
  ) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new floor' })
  create(@Body() dto: CreateFloorDto, @CurrentUser() user: User) {
    assertSameBuilding(user, dto.building_id);
    return this.createFloor.execute(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List floors, scoped by buildingId' })
  @ApiQuery({ name: 'buildingId', required: false })
  findAll(@CurrentUser() user: User, @Query('buildingId') buildingId?: string) {
    const scope = resolveBuildingScope(user, buildingId);
    return this.listFloors.execute(scope);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get floor by ID' })
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const floor = await this.getFloor.execute(id);
    assertSameBuilding(user, floor.building_id);
    return floor;
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update floor' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateFloorDto,
    @CurrentUser() user: User,
  ) {
    const floor = await this.getFloor.execute(id);
    assertSameBuilding(user, floor.building_id);
    return this.updateFloor.execute(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete floor' })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    const floor = await this.getFloor.execute(id);
    assertSameBuilding(user, floor.building_id);
    return this.deleteFloor.execute(id);
  }
}
