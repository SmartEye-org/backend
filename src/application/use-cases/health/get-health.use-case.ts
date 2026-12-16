export interface HealthStatusOutput {
  status: string;
  timestamp: string;
  service: string;
  version: string;
  uptime?: number;
  environment?: string;
}

export class GetHealthUseCase {
  getBasic(): HealthStatusOutput {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'Smart Residential Security API',
      version: '1.0.0',
    };
  }

  getDetailed(): HealthStatusOutput {
    return {
      ...this.getBasic(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
    };
  }
}
