import type { Floor } from '../entities/floor.entity';

export const FLOOR_REPOSITORY = Symbol('FLOOR_REPOSITORY');

export interface IFloorRepository {
  findAll(buildingId?: string): Promise<Floor[]>;
  findById(id: string): Promise<Floor | null>;
  createAndSave(data: Partial<Floor>): Promise<Floor>;
  save(floor: Floor): Promise<Floor>;
  remove(floor: Floor): Promise<void>;
}
