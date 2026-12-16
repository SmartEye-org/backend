import { type User, UserStatus } from '../../../domain/entities/user.entity';
import { UnauthorizedError } from '../../../domain/errors/domain.error';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

export class ValidateUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId, true);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedError('User account is not active');
    }

    return user;
  }
}
