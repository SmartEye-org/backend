import { Module } from '@nestjs/common';
import { CreateFloorUseCase } from '../../application/use-cases/floors/create-floor.use-case';
import { DeleteFloorUseCase } from '../../application/use-cases/floors/delete-floor.use-case';
import { GetFloorUseCase } from '../../application/use-cases/floors/get-floor.use-case';
import { ListFloorsUseCase } from '../../application/use-cases/floors/list-floors.use-case';
import { UpdateFloorUseCase } from '../../application/use-cases/floors/update-floor.use-case';
import {
  FLOOR_REPOSITORY,
  type IFloorRepository,
} from '../../domain/repositories/floor.repository';
import { FloorsController } from '../../presentation/http/controllers/floors.controller';

@Module({
  controllers: [FloorsController],
  providers: [
    {
      provide: CreateFloorUseCase,
      useFactory: (repo: IFloorRepository) => new CreateFloorUseCase(repo),
      inject: [FLOOR_REPOSITORY],
    },
    {
      provide: ListFloorsUseCase,
      useFactory: (repo: IFloorRepository) => new ListFloorsUseCase(repo),
      inject: [FLOOR_REPOSITORY],
    },
    {
      provide: GetFloorUseCase,
      useFactory: (repo: IFloorRepository) => new GetFloorUseCase(repo),
      inject: [FLOOR_REPOSITORY],
    },
    {
      provide: UpdateFloorUseCase,
      useFactory: (repo: IFloorRepository) => new UpdateFloorUseCase(repo),
      inject: [FLOOR_REPOSITORY],
    },
    {
      provide: DeleteFloorUseCase,
      useFactory: (repo: IFloorRepository) => new DeleteFloorUseCase(repo),
      inject: [FLOOR_REPOSITORY],
    },
  ],
})
export class FloorsModule {}
