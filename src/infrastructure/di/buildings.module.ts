import { Module } from '@nestjs/common';
import { CreateBuildingUseCase } from '../../application/use-cases/buildings/create-building.use-case';
import { DeleteBuildingUseCase } from '../../application/use-cases/buildings/delete-building.use-case';
import { GetBuildingUseCase } from '../../application/use-cases/buildings/get-building.use-case';
import { ListBuildingsUseCase } from '../../application/use-cases/buildings/list-buildings.use-case';
import { UpdateBuildingUseCase } from '../../application/use-cases/buildings/update-building.use-case';
import {
  BUILDING_REPOSITORY,
  type IBuildingRepository,
} from '../../domain/repositories/building.repository';
import { BuildingsController } from '../../presentation/http/controllers/buildings.controller';

@Module({
  controllers: [BuildingsController],
  providers: [
    {
      provide: CreateBuildingUseCase,
      useFactory: (repo: IBuildingRepository) =>
        new CreateBuildingUseCase(repo),
      inject: [BUILDING_REPOSITORY],
    },
    {
      provide: ListBuildingsUseCase,
      useFactory: (repo: IBuildingRepository) => new ListBuildingsUseCase(repo),
      inject: [BUILDING_REPOSITORY],
    },
    {
      provide: GetBuildingUseCase,
      useFactory: (repo: IBuildingRepository) => new GetBuildingUseCase(repo),
      inject: [BUILDING_REPOSITORY],
    },
    {
      provide: UpdateBuildingUseCase,
      useFactory: (repo: IBuildingRepository) =>
        new UpdateBuildingUseCase(repo),
      inject: [BUILDING_REPOSITORY],
    },
    {
      provide: DeleteBuildingUseCase,
      useFactory: (repo: IBuildingRepository) =>
        new DeleteBuildingUseCase(repo),
      inject: [BUILDING_REPOSITORY],
    },
  ],
})
export class BuildingsModule {}
