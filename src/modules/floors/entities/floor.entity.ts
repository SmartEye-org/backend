import { Building } from 'src/modules/buildings/entities/building.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

@Entity('floors')
export class Floor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  building_id: string;

  @ManyToOne(() => Building, (building) => building.floors, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'building_id' })
  building: Building;

  @Column({ length: 100 })
  name: string; // "Tầng 1", "Tầng hầm B1"

  @Column({ type: 'int' })
  level: number; // -1 = B1, 0 = ground, 1 = floor 1, etc.

  @Column({ length: 500, nullable: true })
  map_image_url: string; // URL or path to floorplan PNG/SVG

  @Column({ type: 'float', nullable: true })
  map_width: number; // reference width in pixels

  @Column({ type: 'float', nullable: true })
  map_height: number; // reference height in pixels

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
