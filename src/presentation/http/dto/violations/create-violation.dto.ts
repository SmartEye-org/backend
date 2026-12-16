import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsUUID,
  IsNumber,
  IsObject,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ViolationType,
  ViolationSeverity,
} from '../../../../domain/entities/violation.entity';
import { PersonType } from '../../../../domain/entities/detection.entity';

export class CreateViolationDto {
  @ApiProperty({
    example: 'track-001',
    description: 'Tracking ID of the person',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  track_id: string;

  @ApiPropertyOptional({ enum: PersonType })
  @IsEnum(PersonType)
  @IsOptional()
  person_type?: PersonType;

  @ApiPropertyOptional({ example: 'resident-001' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  person_id?: string;

  @ApiProperty({ enum: ViolationType })
  @IsEnum(ViolationType)
  violation_type: ViolationType;

  @ApiProperty({ enum: ViolationSeverity })
  @IsEnum(ViolationSeverity)
  severity: ViolationSeverity;

  @ApiProperty({ example: 'camera-01' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  camera_id: string;

  @ApiProperty({ example: 'Hành lang tầng 3' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location: string;

  @ApiPropertyOptional({ example: 'http://storage/snapshots/v001.jpg' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  snapshot_url?: string;

  @ApiPropertyOptional({ example: 'http://storage/videos/v001.mp4' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  video_url?: string;

  @ApiPropertyOptional({ example: 'Person detected lying in corridor' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: '2026-01-14T10:30:00Z' })
  @IsDateString()
  timestamp: string;

  // Phase 1: floor placement
  @ApiPropertyOptional({ example: 'uuid-floor-id' })
  @IsUUID()
  @IsOptional()
  floor_id?: string;

  @ApiPropertyOptional({ example: 42.5 })
  @IsNumber()
  @IsOptional()
  map_x?: number;

  @ApiPropertyOptional({ example: 61.2 })
  @IsNumber()
  @IsOptional()
  map_y?: number;

  @ApiPropertyOptional({ description: 'AI inference metadata' })
  @IsObject()
  @IsOptional()
  ai_metadata?: {
    confidence?: number;
    bbox?: [number, number, number, number];
    track_id?: string;
  };
}
