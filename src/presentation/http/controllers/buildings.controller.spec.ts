import { Test, TestingModule } from '@nestjs/testing';
import { CreateBuildingUseCase } from '../../../application/use-cases/buildings/create-building.use-case';
import { DeleteBuildingUseCase } from '../../../application/use-cases/buildings/delete-building.use-case';
import { GetBuildingUseCase } from '../../../application/use-cases/buildings/get-building.use-case';
import { ListBuildingsUseCase } from '../../../application/use-cases/buildings/list-buildings.use-case';
import { UpdateBuildingUseCase } from '../../../application/use-cases/buildings/update-building.use-case';
import { BuildingsController } from './buildings.controller';

describe('BuildingsController', () => {
  let controller: BuildingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BuildingsController],
      providers: [
        { provide: CreateBuildingUseCase, useValue: { execute: jest.fn() } },
        { provide: ListBuildingsUseCase, useValue: { execute: jest.fn() } },
        { provide: GetBuildingUseCase, useValue: { execute: jest.fn() } },
        { provide: UpdateBuildingUseCase, useValue: { execute: jest.fn() } },
        { provide: DeleteBuildingUseCase, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    controller = module.get(BuildingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
