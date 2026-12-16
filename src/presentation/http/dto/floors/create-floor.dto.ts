import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsNumber,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFloorDto {
  @ApiProperty({ example: 'uuid-building-id', description: 'Building UUID' })
  @IsUUID()
  building_id: string;

  @ApiProperty({ example: 'Tầng 1', description: 'Floor name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: 1,
    description: 'Floor level (-1=B1, 0=ground, 1=1st, ...)',
  })
  @IsInt()
  level: number;

  @ApiPropertyOptional({ example: '/uploads/floorplans/floor1.png' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  map_image_url?: string;

  @ApiPropertyOptional({
    example: 1920,
    description: 'Reference width in pixels',
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  map_width?: number;

  @ApiPropertyOptional({
    example: 1080,
    description: 'Reference height in pixels',
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  map_height?: number;
}
