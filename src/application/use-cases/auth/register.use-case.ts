import type { UserRole } from '../../../domain/entities/user.entity';
import { ConflictError } from '../../../domain/errors/domain.error';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import type { IPasswordHasher } from '../../ports/password-hasher.port';

export interface RegisterInput {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  role?: UserRole;
  building_id?: string;
}

export interface RegisterOutput {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  building_id?: string | null;
  created_at: Date;
}

export class RegisterUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly buildingRepository: IBuildingRepository,
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(input: RegisterInput): Promise<RegisterOutput> {
    const { email, password, building_id, ...userData } = input;

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictError('Email already exists');
    }

    if (building_id) {
      const building = await this.buildingRepository.findById(building_id);
      if (!building) {
        throw new ConflictError('Building not found');
      }
    }

    const hashedPassword = await this.passwordHasher.hash(password, 10);

    const savedUser = await this.userRepository.createAndSave({
      email,
      password: hashedPassword,
      building_id,
      ...userData,
    });

    return {
      id: savedUser.id,
      email: savedUser.email,
      name: savedUser.full_name,
      role: savedUser.role,
      building_id: savedUser.building_id,
      created_at: savedUser.created_at,
    };
  }
}
