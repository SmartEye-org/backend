import type { DeepPartial } from 'typeorm';
import { NgsiLd } from '../../../domain/entities/ngsi-ld.entity';
import type { NgsiLdOrmEntity } from '../entities/ngsi-ld.orm-entity';

export class NgsiLdMapper {
  static toDomain(orm: NgsiLdOrmEntity): NgsiLd {
    return new NgsiLd({
      id: orm.id,
      type: orm.type,
      data: orm.data,
      created_at: orm.created_at,
      updated_at: orm.updated_at,
    });
  }

  static toPersistence(domain: Partial<NgsiLd>): DeepPartial<NgsiLdOrmEntity> {
    return domain;
  }
}
