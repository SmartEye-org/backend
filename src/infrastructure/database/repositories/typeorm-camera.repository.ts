import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import {
  type Camera,
  CameraStatus,
} from '../../../domain/entities/camera.entity';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';
import { CameraOrmEntity } from '../entities/camera.orm-entity';
import { CameraMapper } from '../mappers/camera.mapper';

@Injectable()
export class TypeOrmCameraRepository implements ICameraRepository {
  constructor(
    @InjectRepository(CameraOrmEntity)
    private readonly repo: Repository<CameraOrmEntity>,
  ) {}

  async createAndSave(data: Partial<Camera>): Promise<Camera> {
    const entity = this.repo.create(CameraMapper.toPersistence(data));
    const saved = await this.repo.save(entity);
    return CameraMapper.toDomain(saved, false);
  }

  async findAll(buildingId?: string): Promise<Camera[]> {
    const where: FindOptionsWhere<CameraOrmEntity> = buildingId
      ? { building_id: buildingId }
      : {};
    const rows = await this.repo.find({
      where,
      relations: ['building'],
      order: { created_at: 'DESC' },
    });
    return rows.map((row) => CameraMapper.toDomain(row, true));
  }

  async findById(
    id: string,
    buildingId?: string,
    withBuilding = false,
  ): Promise<Camera | null> {
    const where: FindOptionsWhere<CameraOrmEntity> = buildingId
      ? { id, building_id: buildingId }
      : { id };
    const orm = await this.repo.findOne({
      where,
      relations: withBuilding ? ['building'] : [],
    });
    return orm ? CameraMapper.toDomain(orm, withBuilding) : null;
  }

  async findByBuilding(buildingId: string): Promise<Camera[]> {
    const rows = await this.repo.find({
      where: { building_id: buildingId },
      order: { created_at: 'DESC' },
    });
    return rows.map((row) => CameraMapper.toDomain(row, false));
  }

  async findOnline(buildingId?: string): Promise<Camera[]> {
    const where: FindOptionsWhere<CameraOrmEntity> = {
      status: CameraStatus.ONLINE,
      ...(buildingId ? { building_id: buildingId } : {}),
    };
    const rows = await this.repo.find({ where, order: { created_at: 'DESC' } });
    return rows.map((row) => CameraMapper.toDomain(row, false));
  }

  async findStreaming(buildingId?: string): Promise<Camera[]> {
    const where: FindOptionsWhere<CameraOrmEntity> = {
      is_streaming: true,
      ...(buildingId ? { building_id: buildingId } : {}),
    };
    const rows = await this.repo.find({ where, order: { created_at: 'DESC' } });
    return rows.map((row) => CameraMapper.toDomain(row, false));
  }

  async save(camera: Camera): Promise<Camera> {
    const saved = await this.repo.save(CameraMapper.toPersistence(camera));
    return CameraMapper.toDomain(saved, false);
  }

  async remove(camera: Camera): Promise<void> {
    await this.repo.delete(camera.id);
  }
}
