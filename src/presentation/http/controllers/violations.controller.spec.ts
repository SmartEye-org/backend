import { Test, TestingModule } from '@nestjs/testing';
import { AcknowledgeViolationUseCase } from '../../../application/use-cases/violations/acknowledge-violation.use-case';
import { CreateViolationUseCase } from '../../../application/use-cases/violations/create-violation.use-case';
import { DeleteViolationUseCase } from '../../../application/use-cases/violations/delete-violation.use-case';
import { GetViolationStatsUseCase } from '../../../application/use-cases/violations/get-violation-stats.use-case';
import { GetViolationUseCase } from '../../../application/use-cases/violations/get-violation.use-case';
import { ListViolationsUseCase } from '../../../application/use-cases/violations/list-violations.use-case';
import { ResolveViolationUseCase } from '../../../application/use-cases/violations/resolve-violation.use-case';
import { ViolationsController } from './violations.controller';

describe('ViolationsController', () => {
  let controller: ViolationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ViolationsController],
      providers: [
        { provide: CreateViolationUseCase, useValue: { execute: jest.fn() } },
        { provide: ListViolationsUseCase, useValue: { execute: jest.fn() } },
        { provide: GetViolationUseCase, useValue: { execute: jest.fn() } },
        {
          provide: AcknowledgeViolationUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: ResolveViolationUseCase,
          useValue: { execute: jest.fn() },
        },
        { provide: DeleteViolationUseCase, useValue: { execute: jest.fn() } },
        {
          provide: GetViolationStatsUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(ViolationsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
