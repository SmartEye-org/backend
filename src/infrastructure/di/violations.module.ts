import { Module } from '@nestjs/common';
import { AcknowledgeViolationUseCase } from '../../application/use-cases/violations/acknowledge-violation.use-case';
import { CreateViolationUseCase } from '../../application/use-cases/violations/create-violation.use-case';
import { DeleteViolationUseCase } from '../../application/use-cases/violations/delete-violation.use-case';
import { GetViolationStatsUseCase } from '../../application/use-cases/violations/get-violation-stats.use-case';
import { GetViolationUseCase } from '../../application/use-cases/violations/get-violation.use-case';
import { ListViolationsUseCase } from '../../application/use-cases/violations/list-violations.use-case';
import { ResolveViolationUseCase } from '../../application/use-cases/violations/resolve-violation.use-case';
import {
  type IViolationRepository,
  VIOLATION_REPOSITORY,
} from '../../domain/repositories/violation.repository';
import { ViolationsController } from '../../presentation/http/controllers/violations.controller';

@Module({
  controllers: [ViolationsController],
  providers: [
    {
      provide: CreateViolationUseCase,
      useFactory: (repo: IViolationRepository) =>
        new CreateViolationUseCase(repo),
      inject: [VIOLATION_REPOSITORY],
    },
    {
      provide: ListViolationsUseCase,
      useFactory: (repo: IViolationRepository) =>
        new ListViolationsUseCase(repo),
      inject: [VIOLATION_REPOSITORY],
    },
    {
      provide: GetViolationUseCase,
      useFactory: (repo: IViolationRepository) => new GetViolationUseCase(repo),
      inject: [VIOLATION_REPOSITORY],
    },
    {
      provide: AcknowledgeViolationUseCase,
      useFactory: (repo: IViolationRepository) =>
        new AcknowledgeViolationUseCase(repo),
      inject: [VIOLATION_REPOSITORY],
    },
    {
      provide: ResolveViolationUseCase,
      useFactory: (repo: IViolationRepository) =>
        new ResolveViolationUseCase(repo),
      inject: [VIOLATION_REPOSITORY],
    },
    {
      provide: DeleteViolationUseCase,
      useFactory: (repo: IViolationRepository) =>
        new DeleteViolationUseCase(repo),
      inject: [VIOLATION_REPOSITORY],
    },
    {
      provide: GetViolationStatsUseCase,
      useFactory: (repo: IViolationRepository) =>
        new GetViolationStatsUseCase(repo),
      inject: [VIOLATION_REPOSITORY],
    },
  ],
  exports: [CreateViolationUseCase],
})
export class ViolationsModule {}
