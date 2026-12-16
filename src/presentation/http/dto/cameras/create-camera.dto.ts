import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsNumber,
  IsUUID,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CameraZoneType,
  StreamType,
} from '../../../../domain/entities/camera.entity';

export class CreateCameraDto {
  @ApiProperty({
    description: 'Camera ID',
    example: 'camera-01',
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Camera name',
    example: 'Main Entrance Camera',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Camera location',
    example: 'Building A - Floor 1',
  })
  @IsString()
  location: string;

  @ApiPropertyOptional({
    description: 'Zone type',
    enum: CameraZoneType,
    example: CameraZoneType.ENTRANCE,
  })
  @IsOptional()
  @IsEnum(CameraZoneType)
  zone_type?: CameraZoneType;

  @ApiPropertyOptional({
    description: 'RTSP stream URL',
    example: 'rtsp://192.168.1.100:554/stream',
  })
  @IsOptional()
  @IsString()
  rtsp_url?: string;

  @ApiPropertyOptional({
    description: 'Stream URL (file path or HTTP URL)',
    example: '/path/to/video.mp4',
  })
  @IsOptional()
  @IsString()
  stream_url?: string;

  @ApiPropertyOptional({
    description: 'Stream type',
    enum: StreamType,
    example: StreamType.FILE,
  })
  @IsOptional()
  @IsEnum(StreamType)
  stream_type?: StreamType;

  @ApiPropertyOptional({
    description: 'Frames per second',
    example: 25,
    minimum: 1,
    maximum: 60,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  fps?: number;

  @ApiPropertyOptional({
    description: 'Video resolution',
    example: '1920x1080',
  })
  @IsOptional()
  @IsString()
  resolution?: string;

  @ApiProperty({
    description: 'Building ID',
    example: 'uuid-here',
  })
  @IsUUID()
  building_id: string;

  // Phase 1: floor placement
  @ApiPropertyOptional({ description: 'Floor UUID' })
  @IsUUID()
  @IsOptional()
  floor_id?: string;

  @ApiPropertyOptional({
    description: 'X position on floorplan (0-100%)',
    example: 42.5,
  })
  @IsNumber()
  @IsOptional()
  map_x?: number;

  @ApiPropertyOptional({
    description: 'Y position on floorplan (0-100%)',
    example: 61.2,
  })
  @IsNumber()
  @IsOptional()
  map_y?: number;

  @ApiPropertyOptional({ description: 'FOV angle in degrees' })
  @IsNumber()
  @IsOptional()
  fov_angle?: number;

  @ApiPropertyOptional({ description: 'FOV cone width in degrees' })
  @IsNumber()
  @IsOptional()
  fov_width?: number;

  @ApiPropertyOptional({ description: 'FOV range as % of map size' })
  @IsNumber()
  @IsOptional()
  fov_range?: number;
}
