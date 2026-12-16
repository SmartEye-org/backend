import type { DeepPartial } from 'typeorm';
import { Building } from '../../../domain/entities/building.entity';
import type { BuildingOrmEntity } from '../entities/building.orm-entity';
import { CameraMapper } from './camera.mapper';
import { FloorMapper } from './floor.mapper';
import { ResidentMapper } from './resident.mapper';
import { UserMapper } from './user.mapper';

export class BuildingMapper {
  static toDomain(orm: BuildingOrmEntity, includeRelations = true): Building {
    return new Building({
      id: orm.id,
      name: orm.name,
      code: orm.code,
      address: orm.address,
      city: orm.city,
      location: orm.location,
      contact_email: orm.contact_email,
      contact_phone: orm.contact_phone,
      status: orm.status,
      subscription_expires_at: orm.subscription_expires_at,
      users:
        includeRelations && orm.users
          ? orm.users.map((u) => UserMapper.toDomain(u, false))
          : undefined,
      cameras:
        includeRelations && orm.cameras
          ? orm.cameras.map((c) => CameraMapper.toDomain(c, false))
          : undefined,
      floors:
        includeRelations && orm.floors
          ? orm.floors.map((f) => FloorMapper.toDomain(f, false))
          : undefined,
      residents:
        includeRelations && orm.residents
          ? orm.residents.map((r) => ResidentMapper.toDomain(r, false))
          : undefined,
      created_at: orm.created_at,
      updated_at: orm.updated_at,
    });
  }

  static toPersistence(
    domain: Partial<Building>,
  ): DeepPartial<BuildingOrmEntity> {
    const { users, cameras, floors, residents, ...scalars } = domain;
    void users;
    void cameras;
    void floors;
    void residents;
    return scalars as DeepPartial<BuildingOrmEntity>;
  }
}
