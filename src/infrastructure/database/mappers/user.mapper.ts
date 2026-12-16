import type { DeepPartial } from 'typeorm';
import { User } from '../../../domain/entities/user.entity';
import type { UserOrmEntity } from '../entities/user.orm-entity';
import { BuildingMapper } from './building.mapper';

export class UserMapper {
  static toDomain(
    orm: UserOrmEntity,
    includeRelations = true,
    includePassword = false,
  ): User {
    return new User({
      id: orm.id,
      email: orm.email,
      password: includePassword ? orm.password : undefined,
      full_name: orm.full_name,
      phone: orm.phone,
      role: orm.role,
      status: orm.status,
      building_id: orm.building_id,
      building:
        includeRelations && orm.building
          ? BuildingMapper.toDomain(orm.building, false)
          : undefined,
      avatar_url: orm.avatar_url,
      last_login_at: orm.last_login_at,
      created_at: orm.created_at,
      updated_at: orm.updated_at,
    });
  }

  static toPersistence(domain: Partial<User>): DeepPartial<UserOrmEntity> {
    const { building, ...scalars } = domain;
    void building;
    return scalars as DeepPartial<UserOrmEntity>;
  }
}
