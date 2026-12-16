import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Building } from '../../../domain/entities/building.entity';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';
import { BuildingOrmEntity } from '../entities/building.orm-entity';
import { BuildingMapper } from '../mappers/building.mapper';

@Injectable()
export class TypeOrmBuildingRepository implements IBuildingRepository {
  constructor(
    @InjectRepository(BuildingOrmEntity)
    private readonly repo: Repository<BuildingOrmEntity>,
  ) {}

  async findByNameOrCode(name: string, code: string): Promise<Building | null> {
    const orm = await this.repo.findOne({
      where: [{ name }, { code }],
    });
    return orm ? BuildingMapper.toDomain(orm, false) : null;
  }

  async findAll(buildingId?: string): Promise<Building[]> {
    const rows = await this.repo.find({
      where: buildingId ? { id: buildingId } : {},
      order: { created_at: 'DESC' },
    });
    return rows.map((row) => BuildingMapper.toDomain(row, false));
  }

  async findById(id: string, withRelations = false): Promise<Building | null> {
    const orm = await this.repo.findOne({
      where: { id },
      relations: withRelations ? ['cameras', 'residents'] : [],
    });
    return orm ? BuildingMapper.toDomain(orm, withRelations) : null;
  }

  async createAndSave(data: Partial<Building>): Promise<Building> {
    const entity = this.repo.create(BuildingMapper.toPersistence(data));
    const saved = await this.repo.save(entity);
    return BuildingMapper.toDomain(saved, false);
  }

  async save(building: Building): Promise<Building> {
    const saved = await this.repo.save(BuildingMapper.toPersistence(building));
    return BuildingMapper.toDomain(saved, false);
  }

  async remove(building: Building): Promise<void> {
    await this.repo.delete(building.id);
  }
}
