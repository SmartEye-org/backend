import type { DeepPartial } from 'typeorm';
import { Camera } from '../../../domain/entities/camera.entity';
import type { CameraOrmEntity } from '../entities/camera.orm-entity';
import { BuildingMapper } from './building.mapper';
import { FloorMapper } from './floor.mapper';

export class CameraMapper {
  static toDomain(orm: CameraOrmEntity, includeRelations = true): Camera {
    return new Camera({
      id: orm.id,
      name: orm.name,
      location: orm.location,
      zone_type: orm.zone_type,
      coordinates: orm.coordinates,
      rtsp_url: orm.rtsp_url,
      status: orm.status,
      fps: orm.fps,
      resolution: orm.resolution,
      stream_url: orm.stream_url,
      stream_type: orm.stream_type,
      is_streaming: orm.is_streaming,
      stream_config: orm.stream_config,
      last_frame_at: orm.last_frame_at,
      frame_count: orm.frame_count,
      floor_id: orm.floor_id,
      floor:
        includeRelations && orm.floor
          ? FloorMapper.toDomain(orm.floor, false)
          : undefined,
      map_x: orm.map_x,
      map_y: orm.map_y,
      fov_angle: orm.fov_angle,
      fov_width: orm.fov_width,
      fov_range: orm.fov_range,
      building_id: orm.building_id,
      building:
        includeRelations && orm.building
          ? BuildingMapper.toDomain(orm.building, false)
          : undefined,
      created_at: orm.created_at,
      updated_at: orm.updated_at,
    });
  }

  static toPersistence(domain: Partial<Camera>): DeepPartial<CameraOrmEntity> {
    const { building, floor, detections, ...scalars } = domain;
    void building;
    void floor;
    void detections;
    return scalars as DeepPartial<CameraOrmEntity>;
  }
}
