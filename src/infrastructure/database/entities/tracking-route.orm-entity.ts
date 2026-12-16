import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PersonType } from '../../../domain/entities/detection.entity';
import { RouteStatus } from '../../../domain/entities/tracking-route.entity';

@Entity('tracking_routes')
@Index(['track_id'])
export class TrackingRouteOrmEntity {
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

  @Column({ type: 'jsonb' })
  route: Array<{
    camera_id: string;
    timestamp: string;
    action: string;
  }>;

  @Column({ length: 50, nullable: true })
  start_camera: string;

  @Column({ length: 50, nullable: true })
  end_camera: string;

  @Column({ type: 'timestamptz' })
  start_time: Date;

  @Column({ type: 'timestamptz', nullable: true })
  end_time: Date;

  @Column({ type: 'int', nullable: true })
  duration_seconds: number;

  @Column({
    type: 'enum',
    enum: RouteStatus,
    default: RouteStatus.ACTIVE,
  })
  status: RouteStatus;

  @Column({ type: 'boolean', default: false })
  violation_detected: boolean;

  @CreateDateColumn()
  created_at: Date;
}
