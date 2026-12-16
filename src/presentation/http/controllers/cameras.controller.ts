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
import { CreateCameraUseCase } from '../../../application/use-cases/cameras/create-camera.use-case';
import { DeleteCameraUseCase } from '../../../application/use-cases/cameras/delete-camera.use-case';
import { GetCameraStreamStatusUseCase } from '../../../application/use-cases/cameras/get-camera-stream-status.use-case';
import { GetCameraUseCase } from '../../../application/use-cases/cameras/get-camera.use-case';
import { ListActiveStreamsUseCase } from '../../../application/use-cases/cameras/list-active-streams.use-case';
import { ListCamerasUseCase } from '../../../application/use-cases/cameras/list-cameras.use-case';
import { StartCameraStreamUseCase } from '../../../application/use-cases/cameras/start-camera-stream.use-case';
import { StopCameraStreamUseCase } from '../../../application/use-cases/cameras/stop-camera-stream.use-case';
import { UpdateCameraUseCase } from '../../../application/use-cases/cameras/update-camera.use-case';
import { type User, UserRole } from '../../../domain/entities/user.entity';
import {
  assertSameBuilding,
  resolveBuildingScope,
} from '../../../domain/utils/tenant.util';
import { CurrentUser, Roles } from '../decorators';
import { CreateCameraDto } from '../dto/cameras/create-camera.dto';
import { StreamStatusDto } from '../dto/cameras/response/stream-status-response';
import { StartStreamDto } from '../dto/cameras/start-stream.dto';
import { UpdateCameraDto } from '../dto/cameras/update-camera.dto';
import { ApiResponseDto } from '../dto/common/api-response.dto';

@ApiTags('cameras')
@ApiBearerAuth()
@Controller('cameras')
export class CamerasController {
  constructor(
    private readonly createCamera: CreateCameraUseCase,
    private readonly listCameras: ListCamerasUseCase,
    private readonly getCamera: GetCameraUseCase,
    private readonly updateCamera: UpdateCameraUseCase,
    private readonly deleteCamera: DeleteCameraUseCase,
    private readonly startCameraStream: StartCameraStreamUseCase,
    private readonly stopCameraStream: StopCameraStreamUseCase,
    private readonly getCameraStreamStatus: GetCameraStreamStatusUseCase,
    private readonly listActiveStreams: ListActiveStreamsUseCase,
  ) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create new camera' })
  @ApiResponse({ status: 201, description: 'Camera created successfully' })
  create(@Body() createCameraDto: CreateCameraDto, @CurrentUser() user: User) {
    assertSameBuilding(user, createCameraDto.building_id);
    return this.createCamera.execute(createCameraDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all cameras (scoped to building)' })
  @ApiQuery({ name: 'buildingId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'List of cameras' })
  findAll(@CurrentUser() user: User, @Query('buildingId') buildingId?: string) {
    const scope = resolveBuildingScope(user, buildingId);
    return this.listCameras.execute(scope);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get camera by ID' })
  @ApiResponse({ status: 200, description: 'Camera details' })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const camera = await this.getCamera.execute(id);
    assertSameBuilding(user, camera.building_id);
    return camera;
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update camera' })
  @ApiResponse({ status: 200, description: 'Camera updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updateCameraDto: UpdateCameraDto,
    @CurrentUser() user: User,
  ) {
    const camera = await this.getCamera.execute(id);
    assertSameBuilding(user, camera.building_id);
    return this.updateCamera.execute(id, updateCameraDto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete camera' })
  @ApiResponse({ status: 200, description: 'Camera deleted successfully' })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    const camera = await this.getCamera.execute(id);
    assertSameBuilding(user, camera.building_id);
    return this.deleteCamera.execute(id);
  }

  @Post(':id/start-stream')
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.SUPERVISOR,
    UserRole.SECURITY,
  )
  @ApiOperation({ summary: 'Start camera streaming' })
  @ApiResponse({ status: 200, description: 'Stream started successfully' })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async startStream(
    @Param('id') id: string,
    @Body() dto: StartStreamDto,
    @CurrentUser() user: User,
  ) {
    const existing = await this.getCamera.execute(id);
    assertSameBuilding(user, existing.building_id);

    const camera = await this.startCameraStream.execute(id, dto.fps);

    return new ApiResponseDto(
      {
        camera_id: camera.id,
        camera_name: camera.name,
        is_streaming: camera.is_streaming,
        status: camera.status,
        stream_config: camera.stream_config,
      },
      'Stream started successfully',
    );
  }

  @Post(':id/stop-stream')
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.SUPERVISOR,
    UserRole.SECURITY,
  )
  @ApiOperation({ summary: 'Stop camera streaming' })
  @ApiResponse({ status: 200, description: 'Stream stopped successfully' })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async stopStream(@Param('id') id: string, @CurrentUser() user: User) {
    const existing = await this.getCamera.execute(id);
    assertSameBuilding(user, existing.building_id);

    const camera = await this.stopCameraStream.execute(id);

    return new ApiResponseDto(
      {
        camera_id: camera.id,
        camera_name: camera.name,
        is_streaming: camera.is_streaming,
        status: camera.status,
      },
      'Stream stopped successfully',
    );
  }

  @Get(':id/stream-status')
  @ApiOperation({ summary: 'Get camera stream status' })
  @ApiResponse({
    status: 200,
    description: 'Stream status retrieved',
    type: StreamStatusDto,
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async getStreamStatus(@Param('id') id: string, @CurrentUser() user: User) {
    const { camera, streamInstance } =
      await this.getCameraStreamStatus.execute(id);
    assertSameBuilding(user, camera.building_id);

    const statusData: StreamStatusDto = {
      camera_id: camera.id,
      camera_name: camera.name,
      status: camera.status,
      is_streaming: camera.is_streaming,
      stream_type: camera.stream_type,
      last_frame_at: camera.last_frame_at ?? null,
      frame_count: camera.frame_count,
      stream_config: camera.stream_config ?? null,
    };

    return new ApiResponseDto(
      {
        ...statusData,
        stream_instance: streamInstance
          ? {
              started_at: streamInstance.startedAt,
              frames_processed: streamInstance.frameCount,
              is_active: streamInstance.isActive,
            }
          : null,
      },
      'Stream status retrieved',
    );
  }

  @Get('active-streams/list')
  @ApiOperation({ summary: 'Get all active streams (scoped to building)' })
  @ApiResponse({ status: 200, description: 'Active streams list' })
  async getActiveStreams(@CurrentUser() user: User) {
    const buildingId = resolveBuildingScope(user);
    const streamData = await this.listActiveStreams.execute(buildingId);

    return new ApiResponseDto(
      {
        total: streamData.length,
        streams: streamData,
      },
      'Active streams retrieved',
    );
  }
}
