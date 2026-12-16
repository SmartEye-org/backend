import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BuildingOrmEntity } from './building.orm-entity';

@Entity('floors')
export class FloorOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  building_id: string;

  @ManyToOne(() => BuildingOrmEntity, (building) => building.floors, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'building_id' })
  building: BuildingOrmEntity;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'int' })
  level: number;

  @Column({ length: 500, nullable: true })
  map_image_url: string;

  @Column({ type: 'float', nullable: true })
  map_width: number;

  @Column({ type: 'float', nullable: true })
  map_height: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
