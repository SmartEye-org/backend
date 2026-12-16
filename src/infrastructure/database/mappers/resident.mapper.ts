import type { DeepPartial } from 'typeorm';
import { Resident } from '../../../domain/entities/resident.entity';
import type { ResidentOrmEntity } from '../entities/resident.orm-entity';
import { BuildingMapper } from './building.mapper';

export class ResidentMapper {
  static toDomain(orm: ResidentOrmEntity, includeRelations = true): Resident {
    return new Resident({
      id: orm.id,
      name: orm.name,
      apartment: orm.apartment,
      phone: orm.phone,
      email: orm.email,
      face_encoding: orm.face_encoding,
      photo_url: orm.photo_url,
      status: orm.status,
      building_id: orm.building_id,
      building:
        includeRelations && orm.building
          ? BuildingMapper.toDomain(orm.building, false)
          : undefined,
      registered_at: orm.registered_at,
      updated_at: orm.updated_at,
    });
  }

  static toPersistence(
    domain: Partial<Resident>,
  ): DeepPartial<ResidentOrmEntity> {
    const { building, ...scalars } = domain;
    void building;
    return scalars as DeepPartial<ResidentOrmEntity>;
  }
}
