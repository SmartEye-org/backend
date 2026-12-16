import { Test, TestingModule } from '@nestjs/testing';
import { CreateResidentUseCase } from '../../../application/use-cases/residents/create-resident.use-case';
import { DeleteResidentUseCase } from '../../../application/use-cases/residents/delete-resident.use-case';
import { EnrollResidentFaceUseCase } from '../../../application/use-cases/residents/enroll-resident-face.use-case';
import { GetResidentUseCase } from '../../../application/use-cases/residents/get-resident.use-case';
import { ListResidentsUseCase } from '../../../application/use-cases/residents/list-residents.use-case';
import { UpdateResidentUseCase } from '../../../application/use-cases/residents/update-resident.use-case';
import { ResidentsController } from './residents.controller';

describe('ResidentsController', () => {
  let controller: ResidentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResidentsController],
      providers: [
        { provide: CreateResidentUseCase, useValue: { execute: jest.fn() } },
        { provide: ListResidentsUseCase, useValue: { execute: jest.fn() } },
        { provide: GetResidentUseCase, useValue: { execute: jest.fn() } },
        { provide: UpdateResidentUseCase, useValue: { execute: jest.fn() } },
        { provide: DeleteResidentUseCase, useValue: { execute: jest.fn() } },
        {
          provide: EnrollResidentFaceUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(ResidentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
