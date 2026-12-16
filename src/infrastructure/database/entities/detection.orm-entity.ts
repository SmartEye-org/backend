import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PersonType } from '../../../domain/entities/detection.entity';
import { CameraOrmEntity } from './camera.orm-entity';
import { ResidentOrmEntity } from './resident.orm-entity';

@Entity('detections')
@Index(['timestamp'])
@Index(['camera_id', 'timestamp'])
@Index(['track_id'])
export class DetectionOrmEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ length: 50 })
  camera_id: string;

  @ManyToOne(() => CameraOrmEntity, (camera) => camera.detections)
  @JoinColumn({ name: 'camera_id' })
  camera: CameraOrmEntity;

  @Column({ length: 100 })
  track_id: string;

  @Column({ type: 'bigint', nullable: true })
  frame_id: number;

  @Column({ type: 'float8', array: true })
  bbox: number[];

  @Column({ type: 'float' })
  confidence: number;

  @Column({ length: 50, nullable: true })
  action: string;

  @Column({
    type: 'enum',
    enum: PersonType,
    default: PersonType.UNKNOWN,
  })
  person_type: PersonType;

  @Column({ length: 50, nullable: true })
  person_id: string;

  @ManyToOne(() => ResidentOrmEntity, { nullable: true })
  @JoinColumn({ name: 'person_id' })
  person: ResidentOrmEntity;

  @Column({ length: 255, nullable: true })
  person_name: string;

  @Column({ type: 'float', nullable: true })
  face_confidence: number;

  @Column({ type: 'boolean', default: false })
  violation_detected: boolean;

  @Column({ type: 'timestamptz' })
  timestamp: Date;

  @CreateDateColumn()
  created_at: Date;
}
