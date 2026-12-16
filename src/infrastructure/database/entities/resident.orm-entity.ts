import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ResidentStatus } from '../../../domain/entities/resident.entity';
import { BuildingOrmEntity } from './building.orm-entity';

@Entity('residents')
export class ResidentOrmEntity {
  @PrimaryColumn({ length: 50 })
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ length: 50, nullable: true })
  apartment: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 255, nullable: true })
  email: string;

  @Column({ type: 'float8', array: true, nullable: true })
  face_encoding: number[];

  @Column({ length: 500, nullable: true })
  photo_url: string;

  @Column({
    type: 'enum',
    enum: ResidentStatus,
    default: ResidentStatus.ACTIVE,
  })
  status: ResidentStatus;

  @Column({ type: 'uuid' })
  building_id: string;

  @ManyToOne(() => BuildingOrmEntity)
  @JoinColumn({ name: 'building_id' })
  building: BuildingOrmEntity;

  @CreateDateColumn()
  registered_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
