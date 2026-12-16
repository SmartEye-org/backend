import { Controller, Get } from '@nestjs/common';
import {
  ApiOperation,
  ApiProperty,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  GetHealthUseCase,
  type HealthStatusOutput,
} from '../../../application/use-cases/health/get-health.use-case';
import { Public } from '../decorators';

export class HealthResponseDto implements HealthStatusOutput {
  @ApiProperty({ example: 'ok' })
  status: string;

  @ApiProperty({ example: '2025-11-18T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: 'Smart Residential Security API' })
  service: string;

  @ApiProperty({ example: '1.0.0' })
  version: string;

  @ApiProperty({ example: 12345.67, required: false })
  uptime?: number;

  @ApiProperty({ example: 'development', required: false })
  environment?: string;
}

@ApiTags('health')
@Controller()
export class HealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Root endpoint' })
  @ApiResponse({ status: 200, type: HealthResponseDto })
  getRoot(): HealthStatusOutput {
    return this.getHealthUseCase.getBasic();
  }

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, type: HealthResponseDto })
  getHealth(): HealthStatusOutput {
    return this.getHealthUseCase.getDetailed();
  }
}
