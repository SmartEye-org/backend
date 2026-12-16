import type { Resident } from '../entities/resident.entity';

export const RESIDENT_REPOSITORY = Symbol('RESIDENT_REPOSITORY');

export interface IResidentRepository {
  findAll(buildingId?: string): Promise<Resident[]>;
  findById(id: string, withBuilding?: boolean): Promise<Resident | null>;
  findWithFaceEmbeddings(
    buildingId?: string,
    activeOnly?: boolean,
  ): Promise<Resident[]>;
  createAndSave(data: Partial<Resident>): Promise<Resident>;
  save(resident: Resident): Promise<Resident>;
  remove(resident: Resident): Promise<void>;
}
