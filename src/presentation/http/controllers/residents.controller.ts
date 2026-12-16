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
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateResidentUseCase } from '../../../application/use-cases/residents/create-resident.use-case';
import { DeleteResidentUseCase } from '../../../application/use-cases/residents/delete-resident.use-case';
import { EnrollResidentFaceUseCase } from '../../../application/use-cases/residents/enroll-resident-face.use-case';
import { GetResidentUseCase } from '../../../application/use-cases/residents/get-resident.use-case';
import { ListResidentsUseCase } from '../../../application/use-cases/residents/list-residents.use-case';
import { UpdateResidentUseCase } from '../../../application/use-cases/residents/update-resident.use-case';
import { type User, UserRole } from '../../../domain/entities/user.entity';
import {
  assertSameBuilding,
  resolveBuildingScope,
} from '../../../domain/utils/tenant.util';
import { CurrentUser, Roles } from '../decorators';
import { CreateResidentDto } from '../dto/residents/create-resident.dto';
import { UpdateResidentDto } from '../dto/residents/update-resident.dto';

@ApiTags('residents')
@ApiBearerAuth()
@Controller('residents')
export class ResidentsController {
  constructor(
    private readonly createResident: CreateResidentUseCase,
    private readonly listResidents: ListResidentsUseCase,
    private readonly getResident: GetResidentUseCase,
    private readonly updateResident: UpdateResidentUseCase,
    private readonly deleteResident: DeleteResidentUseCase,
    private readonly enrollResidentFace: EnrollResidentFaceUseCase,
  ) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new resident' })
  @ApiResponse({ status: 201, description: 'Resident created' })
  create(@Body() dto: CreateResidentDto, @CurrentUser() user: User) {
    assertSameBuilding(user, dto.building_id);
    return this.createResident.execute(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List residents (scoped by building)' })
  @ApiQuery({ name: 'buildingId', required: false, type: String })
  findAll(@CurrentUser() user: User, @Query('buildingId') buildingId?: string) {
    const scope = resolveBuildingScope(user, buildingId);
    return this.listResidents.execute(scope);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get resident by ID' })
  @ApiResponse({ status: 404, description: 'Resident not found' })
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const resident = await this.getResident.execute(id);
    assertSameBuilding(user, resident.building_id);
    return resident;
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update resident info' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateResidentDto,
    @CurrentUser() user: User,
  ) {
    const resident = await this.getResident.execute(id);
    assertSameBuilding(user, resident.building_id);
    return this.updateResident.execute(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete resident' })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    const resident = await this.getResident.execute(id);
    assertSameBuilding(user, resident.building_id);
    return this.deleteResident.execute(id);
  }

  @Post(':id/enroll-face')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Enroll face embedding for resident',
    description:
      'Stores the 512-dim ArcFace embedding. Call this after AI service extracts embedding from a resident photo.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        embedding: {
          type: 'array',
          items: { type: 'number' },
          description: '512-dimensional ArcFace embedding vector',
        },
        photo_url: { type: 'string', description: 'URL of the stored photo' },
      },
      required: ['embedding'],
    },
  })
  @ApiResponse({ status: 200, description: 'Face enrolled successfully' })
  async enrollFace(
    @Param('id') id: string,
    @Body() body: { embedding: number[]; photo_url?: string },
    @CurrentUser() user: User,
  ) {
    const resident = await this.getResident.execute(id);
    assertSameBuilding(user, resident.building_id);
    return this.enrollResidentFace.execute(id, body.embedding, body.photo_url);
  }
}
