import type { Building } from '../entities/building.entity';

export const BUILDING_REPOSITORY = Symbol('BUILDING_REPOSITORY');

export interface IBuildingRepository {
  findByNameOrCode(name: string, code: string): Promise<Building | null>;
  findAll(buildingId?: string): Promise<Building[]>;
  findById(id: string, withRelations?: boolean): Promise<Building | null>;
  createAndSave(data: Partial<Building>): Promise<Building>;
  save(building: Building): Promise<Building>;
  remove(building: Building): Promise<void>;
}
