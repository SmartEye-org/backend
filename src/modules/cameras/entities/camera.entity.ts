import { Building } from 'src/modules/buildings/entities/building.entity';
import { Detection } from 'src/modules/detections/entities/detection.entity';
import { Floor } from 'src/modules/floors/entities/floor.entity';
import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

export enum CameraZoneType {
  ENTRANCE = 'entrance',
  LOBBY = 'lobby',
  ELEVATOR = 'elevator',
  FLOOR = 'floor',
  RESTRICTED = 'restricted',
}

export enum CameraStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
}

// Stream Type Enum
export enum StreamType {
  RTSP = 'rtsp',
  HTTP = 'http',
  FILE = 'file',
  WEBCAM = 'webcam',
}

@Entity('cameras')
export class Camera {
  @PrimaryColumn({ length: 50 })
  id: string; // camera-01

  @Column({ length: 255 })
  name: string;

  @Column({ length: 255 })
  location: string;

  @Column({
    type: 'enum',
    enum: CameraZoneType,
    nullable: true,
  })
  zone_type: CameraZoneType;

  @Column({ type: 'point', nullable: true })
  coordinates: string; // PostGIS POINT(lon, lat)

  @Column({ length: 500, nullable: true })
  rtsp_url: string;

  @Column({
    type: 'enum',
    enum: CameraStatus,
    default: CameraStatus.OFFLINE,
  })
  status: CameraStatus;

  @Column({ type: 'int', default: 25 })
  fps: number;

  @Column({ length: 20, default: '1920x1080' })
  resolution: string;

  @Column({ length: 500, nullable: true })
  stream_url: string; // RTSP/HTTP URL or file path

  @Column({
    type: 'enum',
    enum: StreamType,
    default: StreamType.RTSP,
  })
  stream_type: StreamType;

  @Column({ default: false })
  is_streaming: boolean; // Is currently streaming?

  @Column({ type: 'jsonb', nullable: true })
  stream_config: {
    fps?: number; // Target FPS for processing
    resolution?: string; // e.g., "1920x1080"
    codec?: string; // e.g., "h264"
    buffer_size?: number; // Frame buffer size
  };

  @Column({ type: 'timestamptz', nullable: true })
  last_frame_at: Date; // Last frame received timestamp

  @Column({ default: 0 })
  frame_count: number; // Total frames processed

  // Floor placement (Phase 1)
  @Column({ type: 'uuid', nullable: true })
  floor_id: string | null;

  @ManyToOne(() => Floor, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'floor_id' })
  floor: Floor;

  /** Position on floorplan as percentage (0-100) */
  @Column({ type: 'float', nullable: true })
  map_x: number | null;

  @Column({ type: 'float', nullable: true })
  map_y: number | null;

  @Column({ type: 'float', nullable: true })
  fov_angle: number | null; // degrees from north

  @Column({ type: 'float', nullable: true })
  fov_width: number | null; // FOV cone width in degrees

  @Column({ type: 'float', nullable: true })
  fov_range: number | null; // FOV range as % of map size

  // Multi-tenant
  @Column({ type: 'uuid' })
  building_id: string;

  @ManyToOne(() => Building, (building) => building.cameras)
  @JoinColumn({ name: 'building_id' })
  building: Building;

  // Relations
  @OneToMany(() => Detection, (detection) => detection.camera)
  detections: Detection[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
