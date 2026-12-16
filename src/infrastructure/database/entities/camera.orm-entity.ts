import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  CameraStatus,
  CameraZoneType,
  StreamType,
} from '../../../domain/entities/camera.entity';
import { BuildingOrmEntity } from './building.orm-entity';
import { DetectionOrmEntity } from './detection.orm-entity';
import { FloorOrmEntity } from './floor.orm-entity';

@Entity('cameras')
export class CameraOrmEntity {
  @PrimaryColumn({ length: 50 })
  id: string;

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
  coordinates: string;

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
  stream_url: string;

  @Column({
    type: 'enum',
    enum: StreamType,
    default: StreamType.RTSP,
  })
  stream_type: StreamType;

  @Column({ default: false })
  is_streaming: boolean;

  @Column({ type: 'jsonb', nullable: true })
  stream_config: {
    fps?: number;
    resolution?: string;
    codec?: string;
    buffer_size?: number;
  };

  @Column({ type: 'timestamptz', nullable: true })
  last_frame_at: Date;

  @Column({ default: 0 })
  frame_count: number;

  @Column({ type: 'uuid', nullable: true })
  floor_id: string | null;

  @ManyToOne(() => FloorOrmEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'floor_id' })
  floor: FloorOrmEntity;

  @Column({ type: 'float', nullable: true })
  map_x: number | null;

  @Column({ type: 'float', nullable: true })
  map_y: number | null;

  @Column({ type: 'float', nullable: true })
  fov_angle: number | null;

  @Column({ type: 'float', nullable: true })
  fov_width: number | null;

  @Column({ type: 'float', nullable: true })
  fov_range: number | null;

  @Column({ type: 'uuid' })
  building_id: string;

  @ManyToOne(() => BuildingOrmEntity, (building) => building.cameras)
  @JoinColumn({ name: 'building_id' })
  building: BuildingOrmEntity;

  @OneToMany(() => DetectionOrmEntity, (detection) => detection.camera)
  detections: DetectionOrmEntity[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
