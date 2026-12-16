import { Module } from '@nestjs/common';
import { CreateResidentUseCase } from '../../application/use-cases/residents/create-resident.use-case';
import { DeleteResidentUseCase } from '../../application/use-cases/residents/delete-resident.use-case';
import { EnrollResidentFaceUseCase } from '../../application/use-cases/residents/enroll-resident-face.use-case';
import { GetResidentUseCase } from '../../application/use-cases/residents/get-resident.use-case';
import { ListResidentsUseCase } from '../../application/use-cases/residents/list-residents.use-case';
import { MatchResidentFaceUseCase } from '../../application/use-cases/residents/match-resident-face.use-case';
import { UpdateResidentUseCase } from '../../application/use-cases/residents/update-resident.use-case';
import {
  type IResidentRepository,
  RESIDENT_REPOSITORY,
} from '../../domain/repositories/resident.repository';
import { ResidentsController } from '../../presentation/http/controllers/residents.controller';

@Module({
  controllers: [ResidentsController],
  providers: [
    {
      provide: CreateResidentUseCase,
      useFactory: (repo: IResidentRepository) =>
        new CreateResidentUseCase(repo),
      inject: [RESIDENT_REPOSITORY],
    },
    {
      provide: ListResidentsUseCase,
      useFactory: (repo: IResidentRepository) => new ListResidentsUseCase(repo),
      inject: [RESIDENT_REPOSITORY],
    },
    {
      provide: GetResidentUseCase,
      useFactory: (repo: IResidentRepository) => new GetResidentUseCase(repo),
      inject: [RESIDENT_REPOSITORY],
    },
    {
      provide: UpdateResidentUseCase,
      useFactory: (repo: IResidentRepository) =>
        new UpdateResidentUseCase(repo),
      inject: [RESIDENT_REPOSITORY],
    },
    {
      provide: DeleteResidentUseCase,
      useFactory: (repo: IResidentRepository) =>
        new DeleteResidentUseCase(repo),
      inject: [RESIDENT_REPOSITORY],
    },
    {
      provide: EnrollResidentFaceUseCase,
      useFactory: (repo: IResidentRepository) =>
        new EnrollResidentFaceUseCase(repo),
      inject: [RESIDENT_REPOSITORY],
    },
    {
      provide: MatchResidentFaceUseCase,
      useFactory: (repo: IResidentRepository) =>
        new MatchResidentFaceUseCase(repo),
      inject: [RESIDENT_REPOSITORY],
    },
  ],
  exports: [MatchResidentFaceUseCase],
})
export class ResidentsModule {}
