import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Floor } from './entities/floor.entity';
import { CreateFloorDto } from './dto/create-floor.dto';
import { UpdateFloorDto } from './dto/update-floor.dto';

@Injectable()
export class FloorsService {
  constructor(
    @InjectRepository(Floor)
    private readonly floorRepo: Repository<Floor>,
  ) {}

  async create(dto: CreateFloorDto): Promise<Floor> {
    const floor = this.floorRepo.create(dto);
    return this.floorRepo.save(floor);
  }

  async findAll(buildingId?: string): Promise<Floor[]> {
    const where = buildingId ? { building_id: buildingId } : {};
    return this.floorRepo.find({
      where,
      order: { level: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Floor> {
    const floor = await this.floorRepo.findOne({ where: { id } });
    if (!floor) throw new NotFoundException(`Floor #${id} not found`);
    return floor;
  }

  async update(id: string, dto: UpdateFloorDto): Promise<Floor> {
    const floor = await this.findOne(id);
    Object.assign(floor, dto);
    return this.floorRepo.save(floor);
  }

  async remove(id: string): Promise<void> {
    const floor = await this.findOne(id);
    await this.floorRepo.remove(floor);
  }
}
