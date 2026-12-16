import type { DeepPartial } from 'typeorm';
import { Violation } from '../../../domain/entities/violation.entity';
import type { ViolationOrmEntity } from '../entities/violation.orm-entity';
import { UserMapper } from './user.mapper';

export class ViolationMapper {
  static toDomain(orm: ViolationOrmEntity, includeRelations = true): Violation {
    return new Violation({
      id: orm.id,
      track_id: orm.track_id,
      person_type: orm.person_type,
      person_id: orm.person_id,
      violation_type: orm.violation_type,
      severity: orm.severity,
      camera_id: orm.camera_id,
      location: orm.location,
      floor_id: orm.floor_id,
      map_x: orm.map_x,
      map_y: orm.map_y,
      ai_metadata: orm.ai_metadata,
      snapshot_url: orm.snapshot_url,
      video_url: orm.video_url,
      description: orm.description,
      alert_sent: orm.alert_sent,
      acknowledged: orm.acknowledged,
      acknowledged_by: orm.acknowledged_by,
      acknowledger:
        includeRelations && orm.acknowledger
          ? UserMapper.toDomain(orm.acknowledger, false)
          : undefined,
      acknowledged_at: orm.acknowledged_at,
      actions_taken: orm.actions_taken,
      resolved: orm.resolved,
      resolved_at: orm.resolved_at,
      timestamp: orm.timestamp,
      created_at: orm.created_at,
    });
  }

  static toPersistence(
    domain: Partial<Violation>,
  ): DeepPartial<ViolationOrmEntity> {
    const { acknowledger, ...scalars } = domain;
    void acknowledger;
    return scalars as DeepPartial<ViolationOrmEntity>;
  }
}
