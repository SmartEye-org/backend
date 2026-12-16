import type { DeepPartial } from 'typeorm';
import { Detection } from '../../../domain/entities/detection.entity';
import type { DetectionOrmEntity } from '../entities/detection.orm-entity';
import { CameraMapper } from './camera.mapper';
import { ResidentMapper } from './resident.mapper';

export class DetectionMapper {
  static toDomain(orm: DetectionOrmEntity, includeRelations = true): Detection {
    return new Detection({
      id: orm.id,
      camera_id: orm.camera_id,
      camera:
        includeRelations && orm.camera
          ? CameraMapper.toDomain(orm.camera, false)
          : undefined,
      track_id: orm.track_id,
      frame_id: orm.frame_id,
      bbox: orm.bbox,
      confidence: orm.confidence,
      action: orm.action,
      person_type: orm.person_type,
      person_id: orm.person_id,
      person:
        includeRelations && orm.person
          ? ResidentMapper.toDomain(orm.person, false)
          : undefined,
      person_name: orm.person_name,
      face_confidence: orm.face_confidence,
      violation_detected: orm.violation_detected,
      timestamp: orm.timestamp,
      created_at: orm.created_at,
    });
  }

  static toPersistence(
    domain: Partial<Detection>,
  ): DeepPartial<DetectionOrmEntity> {
    const { camera, person, ...scalars } = domain;
    void camera;
    void person;
    return scalars as DeepPartial<DetectionOrmEntity>;
  }
}
