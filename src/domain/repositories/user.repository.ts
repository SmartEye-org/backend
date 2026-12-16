import type { User } from '../entities/user.entity';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface IUserRepository {
  findByEmail(email: string, withBuilding?: boolean): Promise<User | null>;
  findById(id: string, withBuilding?: boolean): Promise<User | null>;
  createAndSave(data: Partial<User>): Promise<User>;
  updateLastLogin(id: string, date: Date): Promise<void>;
}
