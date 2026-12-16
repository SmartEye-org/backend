import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AcknowledgeViolationDto {
  @ApiPropertyOptional({ example: 'Đã điều phối bảo vệ đến kiểm tra' })
  @IsString()
  @IsOptional()
  actions_taken?: string;
}
