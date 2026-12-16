import type { DeepPartial } from 'typeorm';
import { Floor } from '../../../domain/entities/floor.entity';
import type { FloorOrmEntity } from '../entities/floor.orm-entity';
import { BuildingMapper } from './building.mapper';

export class FloorMapper {
  static toDomain(orm: FloorOrmEntity, includeRelations = true): Floor {
    return new Floor({
      id: orm.id,
      building_id: orm.building_id,
      building:
        includeRelations && orm.building
          ? BuildingMapper.toDomain(orm.building, false)
          : undefined,
      name: orm.name,
      level: orm.level,
      map_image_url: orm.map_image_url,
      map_width: orm.map_width,
      map_height: orm.map_height,
      created_at: orm.created_at,
      updated_at: orm.updated_at,
    });
  }

  static toPersistence(domain: Partial<Floor>): DeepPartial<FloorOrmEntity> {
    const { building, ...scalars } = domain;
    void building;
    return scalars as DeepPartial<FloorOrmEntity>;
  }
}
