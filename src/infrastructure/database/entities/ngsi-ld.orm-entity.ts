import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('ngsi_ld_entities')
@Index(['type'])
export class NgsiLdOrmEntity {
  @PrimaryColumn({ length: 255 })
  id: string;

  @Column({ length: 100 })
  type: string;

  @Column({ type: 'jsonb' })
  data: Record<string, unknown>;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
