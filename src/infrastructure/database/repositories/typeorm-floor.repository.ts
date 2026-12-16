import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Floor } from '../../../domain/entities/floor.entity';
import type { IFloorRepository } from '../../../domain/repositories/floor.repository';
import { FloorOrmEntity } from '../entities/floor.orm-entity';
import { FloorMapper } from '../mappers/floor.mapper';

@Injectable()
export class TypeOrmFloorRepository implements IFloorRepository {
  constructor(
    @InjectRepository(FloorOrmEntity)
    private readonly repo: Repository<FloorOrmEntity>,
  ) {}

  async findAll(buildingId?: string): Promise<Floor[]> {
    const rows = await this.repo.find({
      where: buildingId ? { building_id: buildingId } : {},
      order: { level: 'ASC' },
    });
    return rows.map((row) => FloorMapper.toDomain(row, false));
  }

  async findById(id: string): Promise<Floor | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? FloorMapper.toDomain(orm, false) : null;
  }

  async createAndSave(data: Partial<Floor>): Promise<Floor> {
    const entity = this.repo.create(FloorMapper.toPersistence(data));
    const saved = await this.repo.save(entity);
    return FloorMapper.toDomain(saved, false);
  }

  async save(floor: Floor): Promise<Floor> {
    const saved = await this.repo.save(FloorMapper.toPersistence(floor));
    return FloorMapper.toDomain(saved, false);
  }

  async remove(floor: Floor): Promise<void> {
    await this.repo.delete(floor.id);
  }
}
