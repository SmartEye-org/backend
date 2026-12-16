import {
  BadRequestException,
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GetRecentDetectionsUseCase } from '../../../application/use-cases/detections/get-recent-detections.use-case';
import { GetRecentEventsUseCase } from '../../../application/use-cases/detections/get-recent-events.use-case';
import { ProcessImageDetectionUseCase } from '../../../application/use-cases/detections/process-image-detection.use-case';
import type { User } from '../../../domain/entities/user.entity';
import { resolveBuildingScope } from '../../../domain/utils/tenant.util';
import { CurrentUser } from '../decorators';
import { ApiResponseDto } from '../dto/common/api-response.dto';
import { PaginatedResponseDto } from '../dto/common/paginated-response.dto';
import { GetDetectionsDto } from '../dto/detections/get-detections.dto';
import { GetEventsDto } from '../dto/detections/get-events.dto';
import { ProcessImageDto } from '../dto/detections/process-image.dto';
import { GetEventsResponseDto } from '../dto/detections/response/event-item-response.dto';
import { GetDetectionsResponseDto } from '../dto/detections/response/get-detection-response.dto';

@ApiTags('detections')
@ApiBearerAuth()
@Controller('detections')
export class DetectionsController {
  constructor(
    private readonly processImageDetection: ProcessImageDetectionUseCase,
    private readonly getRecentDetectionsUseCase: GetRecentDetectionsUseCase,
    private readonly getRecentEventsUseCase: GetRecentEventsUseCase,
  ) {}

  @Post('process')
  @ApiOperation({
    summary: 'Process image for person detection',
    description:
      'Upload an image to detect persons, track movements, and identify residents',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image'],
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Image file (JPEG, PNG)',
        },
        camera_id: {
          type: 'string',
          default: 'camera-01',
          description: 'Camera identifier',
        },
        location: {
          type: 'string',
          description: 'Location description (optional)',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Detection results',
    type: ProcessImageDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @UseInterceptors(FileInterceptor('image'))
  async processImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Query() dto: ProcessImageDto,
    @CurrentUser() user: User,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const result = await this.processImageDetection.execute({
      imageBuffer: file.buffer,
      fileName: file.originalname,
      cameraId: dto.camera_id,
      location: dto.location,
      buildingId: resolveBuildingScope(user),
    });

    return new ApiResponseDto(result, 'Image processed successfully', 200);
  }

  @Get()
  @ApiOperation({
    summary: 'Get recent detections (scoped to building)',
    description: 'Retrieve recent detection records with optional limit',
  })
  @ApiResponse({
    status: 200,
    description: 'List of recent detections',
    type: GetDetectionsResponseDto,
  })
  async getRecentDetections(
    @Query() dto: GetDetectionsDto,
    @CurrentUser() user: User,
  ) {
    const buildingId = resolveBuildingScope(user);
    const result = await this.getRecentDetectionsUseCase.execute(
      dto.limit,
      buildingId,
    );

    return new ApiResponseDto(result, 'Detections retrieved successfully', 200);
  }

  @Get('events')
  @ApiOperation({
    summary: 'Get recent events (scoped to building)',
    description:
      'Retrieve recent detection events with filtering and pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'List of recent events',
    type: GetEventsResponseDto,
  })
  async getRecentEvents(
    @Query() params: GetEventsDto,
    @CurrentUser() user: User,
  ) {
    const result = await this.getRecentEventsUseCase.execute({
      building_id: resolveBuildingScope(user),
      limit: params.limit,
      offset: params.offset,
      camera_id: params.camera_id,
      person_type: params.person_type,
      start_date: params.start_date,
      end_date: params.end_date,
    });

    return new PaginatedResponseDto(
      result.events,
      result.total,
      result.page,
      params.limit || 50,
      'Events retrieved successfully',
    );
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get detection statistics',
    description: 'Get summary statistics of detections',
  })
  @ApiResponse({ status: 200, description: 'Detection statistics' })
  getStats() {
    return new ApiResponseDto(
      { message: 'Statistics endpoint - to be implemented' },
      'Statistics retrieved successfully',
      200,
    );
  }
}
