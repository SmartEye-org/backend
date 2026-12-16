import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Detection } from '../../../domain/entities/detection.entity';
import type {
  DetectionEventsFilter,
  IDetectionRepository,
} from '../../../domain/repositories/detection.repository';
import { DetectionOrmEntity } from '../entities/detection.orm-entity';
import { DetectionMapper } from '../mappers/detection.mapper';

@Injectable()
export class TypeOrmDetectionRepository implements IDetectionRepository {
  constructor(
    @InjectRepository(DetectionOrmEntity)
    private readonly repo: Repository<DetectionOrmEntity>,
  ) {}

  async createAndSave(data: Partial<Detection>): Promise<Detection> {
    const entity = this.repo.create(DetectionMapper.toPersistence(data));
    const saved = await this.repo.save(entity);
    return DetectionMapper.toDomain(saved, false);
  }

  async findRecentEvents(
    filter: DetectionEventsFilter = {},
  ): Promise<[Detection[], number]> {
    const {
      building_id,
      limit = 50,
      offset = 0,
      camera_id,
      person_type,
      start_date,
      end_date,
    } = filter;

    const query = this.repo
      .createQueryBuilder('d')
      .leftJoinAndSelect('d.camera', 'c')
      .orderBy('d.timestamp', 'DESC')
      .skip(offset)
      .take(limit);

    if (building_id) {
      query.andWhere('c.building_id = :building_id', { building_id });
    }
    if (camera_id) {
      query.andWhere('d.camera_id = :camera_id', { camera_id });
    }
    if (person_type) {
      query.andWhere('d.person_type = :person_type', { person_type });
    }
    if (start_date) {
      query.andWhere('d.timestamp >= :start_date', { start_date });
    }
    if (end_date) {
      query.andWhere('d.timestamp <= :end_date', { end_date });
    }

    const [rows, total] = await query.getManyAndCount();
    return [rows.map((row) => DetectionMapper.toDomain(row, true)), total];
  }

  async findRecent(limit = 50, buildingId?: string): Promise<Detection[]> {
    const qb = this.repo
      .createQueryBuilder('d')
      .leftJoinAndSelect('d.camera', 'camera')
      .leftJoinAndSelect('d.person', 'person')
      .orderBy('d.timestamp', 'DESC')
      .take(limit);

    if (buildingId) {
      qb.andWhere('camera.building_id = :buildingId', { buildingId });
    }

    const rows = await qb.getMany();
    return rows.map((row) => DetectionMapper.toDomain(row, true));
  }
}
