import { Test, TestingModule } from '@nestjs/testing';
import { ManageNgsiLdsUseCase } from '../../../application/use-cases/ngsi-lds/manage-ngsi-lds.use-case';
import { NgsiLdsController } from './ngsi-lds.controller';

describe('NgsiLdsController', () => {
  let controller: NgsiLdsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NgsiLdsController],
      providers: [
        {
          provide: ManageNgsiLdsUseCase,
          useFactory: () => new ManageNgsiLdsUseCase(),
        },
      ],
    }).compile();

    controller = module.get(NgsiLdsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
