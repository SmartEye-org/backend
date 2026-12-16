import { Module } from '@nestjs/common';
import { GetUserUseCase } from '../../application/use-cases/users/get-user.use-case';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository';
import { UsersController } from '../../presentation/http/controllers/users.controller';

@Module({
  controllers: [UsersController],
  providers: [
    {
      provide: GetUserUseCase,
      useFactory: (userRepo: IUserRepository) => new GetUserUseCase(userRepo),
      inject: [USER_REPOSITORY],
    },
  ],
  exports: [GetUserUseCase],
})
export class UsersModule {}
