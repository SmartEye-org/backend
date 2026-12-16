import type { UserRole } from '../../../domain/entities/user.entity';
import { UnauthorizedError } from '../../../domain/errors/domain.error';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

export interface ProfileOutput {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  building_id?: string | null;
  created_at: Date;
  updated_at: Date;
}

export class GetProfileUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<ProfileOutput> {
    const user = await this.userRepository.findById(userId, true);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.full_name,
      role: user.role,
      building_id: user.building_id,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }
}
