import type { User } from '../../../domain/entities/user.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

export class GetUserUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(id: string): Promise<User> {
    const user = await this.userRepo.findById(id, true);
    if (!user) {
      throw new NotFoundError(`User #${id} not found`);
    }
    return user;
  }
}
