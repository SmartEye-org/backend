import { ApiProperty } from '@nestjs/swagger';
import { Detection } from '../../../../../domain/entities/detection.entity';

export class GetDetectionsResponseDto {
  @ApiProperty({ description: 'Array of detection records', type: [Detection] })
  detections: Detection[];

  @ApiProperty()
  total: number;
}
