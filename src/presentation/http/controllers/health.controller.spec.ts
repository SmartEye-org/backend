import { Test, TestingModule } from '@nestjs/testing';
import { GetHealthUseCase } from '../../../application/use-cases/health/get-health.use-case';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: GetHealthUseCase,
          useFactory: () => new GetHealthUseCase(),
        },
      ],
    }).compile();

    controller = module.get(HealthController);
  });

  it('returns basic health on root', () => {
    const res = controller.getRoot();
    expect(res.status).toBe('ok');
    expect(res.service).toBeDefined();
  });

  it('returns detailed health with uptime', () => {
    const res = controller.getHealth();
    expect(res.status).toBe('ok');
    expect(typeof res.uptime).toBe('number');
  });
});
