import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import {
  type Resident,
  ResidentStatus,
} from '../../../domain/entities/resident.entity';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';
import { ResidentOrmEntity } from '../entities/resident.orm-entity';
import { ResidentMapper } from '../mappers/resident.mapper';

@Injectable()
export class TypeOrmResidentRepository implements IResidentRepository {
  constructor(
    @InjectRepository(ResidentOrmEntity)
    private readonly repo: Repository<ResidentOrmEntity>,
  ) {}

  async findAll(buildingId?: string): Promise<Resident[]> {
    const where: FindOptionsWhere<ResidentOrmEntity> = buildingId
      ? { building_id: buildingId }
      : {};
    const rows = await this.repo.find({
      where,
      order: { registered_at: 'DESC' },
    });
    return rows.map((row) => ResidentMapper.toDomain(row, false));
  }

  async findById(id: string, withBuilding = false): Promise<Resident | null> {
    const orm = await this.repo.findOne({
      where: { id },
      relations: withBuilding ? ['building'] : [],
    });
    return orm ? ResidentMapper.toDomain(orm, withBuilding) : null;
  }

  async findWithFaceEmbeddings(
    buildingId?: string,
    activeOnly = false,
  ): Promise<Resident[]> {
    const where: FindOptionsWhere<ResidentOrmEntity> = {
      ...(activeOnly ? { status: ResidentStatus.ACTIVE } : {}),
      ...(buildingId ? { building_id: buildingId } : {}),
    };
    const rows = await this.repo.find({
      where,
      select: ['id', 'name', 'apartment', 'face_encoding', 'building_id'],
    });
    return rows.map((row) => ResidentMapper.toDomain(row, false));
  }

  async createAndSave(data: Partial<Resident>): Promise<Resident> {
    const entity = this.repo.create(ResidentMapper.toPersistence(data));
    const saved = await this.repo.save(entity);
    return ResidentMapper.toDomain(saved, false);
  }

  async save(resident: Resident): Promise<Resident> {
    const saved = await this.repo.save(ResidentMapper.toPersistence(resident));
    return ResidentMapper.toDomain(saved, false);
  }

  async remove(resident: Resident): Promise<void> {
    await this.repo.delete(resident.id);
  }
}
