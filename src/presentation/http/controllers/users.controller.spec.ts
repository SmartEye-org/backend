import { Test, TestingModule } from '@nestjs/testing';
import { GetUserUseCase } from '../../../application/use-cases/users/get-user.use-case';
import { UsersController } from './users.controller';

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: GetUserUseCase, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    controller = module.get(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
