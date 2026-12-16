import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Violation } from '../../../domain/entities/violation.entity';
import type {
  IViolationRepository,
  ViolationFilter,
} from '../../../domain/repositories/violation.repository';
import { CameraOrmEntity } from '../entities/camera.orm-entity';
import { ViolationOrmEntity } from '../entities/violation.orm-entity';
import { ViolationMapper } from '../mappers/violation.mapper';

@Injectable()
export class TypeOrmViolationRepository implements IViolationRepository {
  constructor(
    @InjectRepository(ViolationOrmEntity)
    private readonly repo: Repository<ViolationOrmEntity>,
  ) {}

  async createAndSave(data: Partial<Violation>): Promise<Violation> {
    const entity = this.repo.create(ViolationMapper.toPersistence(data));
    const saved = await this.repo.save(entity);
    return ViolationMapper.toDomain(saved, false);
  }

  async findAll(filter: ViolationFilter = {}): Promise<[Violation[], number]> {
    const {
      building_id,
      camera_id,
      floor_id,
      violation_type,
      severity,
      resolved,
      acknowledged,
      limit = 50,
      offset = 0,
    } = filter;

    const qb = this.repo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.acknowledger', 'acknowledger')
      .orderBy('v.timestamp', 'DESC')
      .take(limit)
      .skip(offset);

    if (building_id) {
      qb.innerJoin(CameraOrmEntity, 'c', 'c.id = v.camera_id').andWhere(
        'c.building_id = :building_id',
        { building_id },
      );
    }
    if (camera_id) qb.andWhere('v.camera_id = :camera_id', { camera_id });
    if (floor_id) qb.andWhere('v.floor_id = :floor_id', { floor_id });
    if (violation_type) {
      qb.andWhere('v.violation_type = :violation_type', { violation_type });
    }
    if (severity) qb.andWhere('v.severity = :severity', { severity });
    if (resolved !== undefined) {
      qb.andWhere('v.resolved = :resolved', { resolved });
    }
    if (acknowledged !== undefined) {
      qb.andWhere('v.acknowledged = :acknowledged', { acknowledged });
    }

    const [rows, total] = await qb.getManyAndCount();
    return [rows.map((row) => ViolationMapper.toDomain(row, true)), total];
  }

  async findById(id: string, buildingId?: string): Promise<Violation | null> {
    const qb = this.repo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.acknowledger', 'acknowledger')
      .where('v.id = :id', { id });

    if (buildingId) {
      qb.innerJoin(CameraOrmEntity, 'c', 'c.id = v.camera_id').andWhere(
        'c.building_id = :buildingId',
        { buildingId },
      );
    }

    const orm = await qb.getOne();
    return orm ? ViolationMapper.toDomain(orm, true) : null;
  }

  async findForStats(
    cameraIds?: string[],
    buildingId?: string,
  ): Promise<Violation[]> {
    const qb = this.repo.createQueryBuilder('v');
    if (buildingId) {
      qb.innerJoin(CameraOrmEntity, 'c', 'c.id = v.camera_id').andWhere(
        'c.building_id = :buildingId',
        { buildingId },
      );
    }
    if (cameraIds?.length) {
      qb.andWhere('v.camera_id IN (:...cameraIds)', { cameraIds });
    }
    const rows = await qb.getMany();
    return rows.map((row) => ViolationMapper.toDomain(row, false));
  }

  async save(violation: Violation): Promise<Violation> {
    const saved = await this.repo.save(
      ViolationMapper.toPersistence(violation),
    );
    return ViolationMapper.toDomain(saved, false);
  }

  async remove(violation: Violation): Promise<void> {
    await this.repo.delete(violation.id);
  }
}
