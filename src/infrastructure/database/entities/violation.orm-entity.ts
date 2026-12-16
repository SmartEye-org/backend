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
import {
  ViolationSeverity,
  ViolationType,
} from '../../../domain/entities/violation.entity';
import { UserOrmEntity } from './user.orm-entity';

@Entity('violations')
@Index(['timestamp'])
@Index(['camera_id', 'timestamp'])
export class ViolationOrmEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ length: 100 })
  track_id: string;

  @Column({
    type: 'enum',
    enum: PersonType,
    nullable: true,
  })
  person_type: PersonType;

  @Column({ length: 50, nullable: true })
  person_id: string;

  @Column({
    type: 'enum',
    enum: ViolationType,
  })
  violation_type: ViolationType;

  @Column({
    type: 'enum',
    enum: ViolationSeverity,
  })
  severity: ViolationSeverity;

  @Column({ length: 50 })
  camera_id: string;

  @Column({ length: 255 })
  location: string;

  @Column({ type: 'uuid', nullable: true })
  floor_id: string | null;

  @Column({ type: 'float', nullable: true })
  map_x: number | null;

  @Column({ type: 'float', nullable: true })
  map_y: number | null;

  @Column({ type: 'jsonb', nullable: true })
  ai_metadata: {
    confidence?: number;
    bbox?: [number, number, number, number];
    track_id?: string;
  } | null;

  @Column({ length: 500, nullable: true })
  snapshot_url: string;

  @Column({ length: 500, nullable: true })
  video_url: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: false })
  alert_sent: boolean;

  @Column({ type: 'boolean', default: false })
  acknowledged: boolean;

  @Column({ type: 'uuid', nullable: true })
  acknowledged_by: string;

  @ManyToOne(() => UserOrmEntity, { nullable: true })
  @JoinColumn({ name: 'acknowledged_by' })
  acknowledger: UserOrmEntity;

  @Column({ type: 'timestamptz', nullable: true })
  acknowledged_at: Date;

  @Column({ type: 'text', nullable: true })
  actions_taken: string;

  @Column({ type: 'boolean', default: false })
  resolved: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  resolved_at: Date;

  @Column({ type: 'timestamptz' })
  timestamp: Date;

  @CreateDateColumn()
  created_at: Date;
}
