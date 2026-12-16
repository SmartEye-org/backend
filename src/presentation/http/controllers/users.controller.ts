import { Controller } from '@nestjs/common';
import { GetUserUseCase } from '../../../application/use-cases/users/get-user.use-case';

@Controller('users')
export class UsersController {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}
}
