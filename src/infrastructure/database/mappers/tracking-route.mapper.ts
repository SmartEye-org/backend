import type { DeepPartial } from 'typeorm';
import { TrackingRoute } from '../../../domain/entities/tracking-route.entity';
import type { TrackingRouteOrmEntity } from '../entities/tracking-route.orm-entity';

export class TrackingRouteMapper {
  static toDomain(orm: TrackingRouteOrmEntity): TrackingRoute {
    return new TrackingRoute({
      id: orm.id,
      track_id: orm.track_id,
      person_type: orm.person_type,
      person_id: orm.person_id,
      route: orm.route,
      start_camera: orm.start_camera,
      end_camera: orm.end_camera,
      start_time: orm.start_time,
      end_time: orm.end_time,
      duration_seconds: orm.duration_seconds,
      status: orm.status,
      violation_detected: orm.violation_detected,
      created_at: orm.created_at,
    });
  }

  static toPersistence(
    domain: Partial<TrackingRoute>,
  ): DeepPartial<TrackingRouteOrmEntity> {
    return domain as DeepPartial<TrackingRouteOrmEntity>;
  }
}
