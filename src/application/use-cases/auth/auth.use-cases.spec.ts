import { BuildingStatus } from '../../../domain/entities/building.entity';
import { User, UserRole, UserStatus } from '../../../domain/entities/user.entity';
import {
  ConflictError,
  UnauthorizedError,
} from '../../../domain/errors/domain.error';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import type { IPasswordHasher } from '../../ports/password-hasher.port';
import type { ITokenService } from '../../ports/token-service.port';
import { GetProfileUseCase } from './get-profile.use-case';
import { LoginUseCase } from './login.use-case';
import { RegisterUseCase } from './register.use-case';

describe('Auth Use Cases', () => {
  const userRepo: jest.Mocked<IUserRepository> = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    createAndSave: jest.fn(),
    updateLastLogin: jest.fn(),
  };

  const buildingRepo: jest.Mocked<IBuildingRepository> = {
    findByNameOrCode: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    createAndSave: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const passwordHasher: jest.Mocked<IPasswordHasher> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  const tokenService: jest.Mocked<ITokenService> = {
    sign: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('logs in an active user and returns a signed token', async () => {
    const user = new User({
      id: 'u-1',
      email: 'admin@smarteyes.vn',
      password: 'hashed-password',
      full_name: 'Admin User',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      building_id: 'b-1',
      building: {
        id: 'b-1',
        name: 'Demo',
        code: 'DEMO',
        status: BuildingStatus.ACTIVE,
        created_at: new Date(),
        updated_at: new Date(),
      },
      created_at: new Date(),
      updated_at: new Date(),
    });
    userRepo.findByEmail.mockResolvedValue(user);
    passwordHasher.compare.mockResolvedValue(true);
    tokenService.sign.mockReturnValue('signed-jwt');

    const useCase = new LoginUseCase(userRepo, passwordHasher, tokenService);
    const result = await useCase.execute({
      email: 'admin@smarteyes.vn',
      password: 'secret',
    });

    expect(result.access_token).toBe('signed-jwt');
    expect(result.user.id).toBe('u-1');
    expect(userRepo.updateLastLogin).toHaveBeenCalledWith(
      'u-1',
      expect.any(Date),
    );
  });

  it('throws UnauthorizedError when credentials are invalid', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    const useCase = new LoginUseCase(userRepo, passwordHasher, tokenService);

    await expect(
      useCase.execute({ email: 'missing@test.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedError);
  });

  it('throws ConflictError when registering an existing email', async () => {
    userRepo.findByEmail.mockResolvedValue({ id: 'u-1' } as User);
    const useCase = new RegisterUseCase(userRepo, buildingRepo, passwordHasher);

    await expect(
      useCase.execute({
        email: 'dup@test.com',
        password: 'secret',
        full_name: 'Dup',
      }),
    ).rejects.toThrow(ConflictError);
  });

  it('retrieves user profile or throws UnauthorizedError', async () => {
    userRepo.findById.mockResolvedValue(null);
    const useCase = new GetProfileUseCase(userRepo);

    await expect(useCase.execute('missing')).rejects.toThrow(UnauthorizedError);
  });
});
