import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BuildingStatus } from '../../../domain/entities/building.entity';
import { CameraOrmEntity } from './camera.orm-entity';
import { FloorOrmEntity } from './floor.orm-entity';
import { ResidentOrmEntity } from './resident.orm-entity';
import { UserOrmEntity } from './user.orm-entity';

@Entity('buildings')
export class BuildingOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  code: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ type: 'jsonb', nullable: true })
  location: {
    lat: number;
    lng: number;
  };

  @Column({ nullable: true })
  contact_email: string;

  @Column({ nullable: true })
  contact_phone: string;

  @Column({
    type: 'enum',
    enum: BuildingStatus,
    default: BuildingStatus.TRIAL,
  })
  status: BuildingStatus;

  @Column({ type: 'timestamp', nullable: true })
  subscription_expires_at: Date;

  @OneToMany(() => UserOrmEntity, (user) => user.building)
  users: UserOrmEntity[];

  @OneToMany(() => CameraOrmEntity, (camera) => camera.building)
  cameras: CameraOrmEntity[];

  @OneToMany(() => FloorOrmEntity, (floor) => floor.building)
  floors: FloorOrmEntity[];

  @OneToMany(() => ResidentOrmEntity, (resident) => resident.building)
  residents: ResidentOrmEntity[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
