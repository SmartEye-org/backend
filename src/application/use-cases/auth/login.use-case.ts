import { BuildingStatus } from '../../../domain/entities/building.entity';
import { UserStatus } from '../../../domain/entities/user.entity';
import { UnauthorizedError } from '../../../domain/errors/domain.error';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import type { IPasswordHasher } from '../../ports/password-hasher.port';
import type { ITokenService } from '../../ports/token-service.port';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    email: string;
    full_name: string;
    role: string;
    building?: {
      id: string;
      name: string;
      code: string;
    };
  };
}

export class LoginUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const user = await this.userRepository.findByEmail(input.email, true);
    if (!user || !user.password) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isPasswordValid = await this.passwordHasher.compare(
      input.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedError('Account is not active');
    }

    if (user.building && user.building.status !== BuildingStatus.ACTIVE) {
      throw new UnauthorizedError('Building subscription has expired');
    }

    await this.userRepository.updateLastLogin(user.id, new Date());

    const access_token = this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      building_id: user.building_id,
    });

    return {
      access_token,
      token_type: 'Bearer',
      expires_in: 3600,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        building: user.building
          ? {
              id: user.building.id,
              name: user.building.name,
              code: user.building.code,
            }
          : undefined,
      },
    };
  }
}
