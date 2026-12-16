import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { User } from '../../../domain/entities/user.entity';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { UserOrmEntity } from '../entities/user.orm-entity';
import { UserMapper } from '../mappers/user.mapper';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly repo: Repository<UserOrmEntity>,
  ) {}

  async findByEmail(email: string, withBuilding = false): Promise<User | null> {
    const orm = await this.repo.findOne({
      where: { email },
      relations: withBuilding ? ['building'] : [],
    });
    return orm ? UserMapper.toDomain(orm, withBuilding, true) : null;
  }

  async findById(id: string, withBuilding = false): Promise<User | null> {
    const orm = await this.repo.findOne({
      where: { id },
      relations: withBuilding ? ['building'] : [],
    });
    return orm ? UserMapper.toDomain(orm, withBuilding, false) : null;
  }

  async createAndSave(data: Partial<User>): Promise<User> {
    const entity = this.repo.create(UserMapper.toPersistence(data));
    const saved = await this.repo.save(entity);
    return UserMapper.toDomain(saved);
  }

  async updateLastLogin(id: string, date: Date): Promise<void> {
    await this.repo.update(id, { last_login_at: date });
  }
}
