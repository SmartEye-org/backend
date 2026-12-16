import type {
  Violation,
  ViolationSeverity,
  ViolationType,
} from '../entities/violation.entity';

export const VIOLATION_REPOSITORY = Symbol('VIOLATION_REPOSITORY');

export interface ViolationFilter {
  building_id?: string;
  camera_id?: string;
  floor_id?: string;
  violation_type?: ViolationType;
  severity?: ViolationSeverity;
  resolved?: boolean;
  acknowledged?: boolean;
  limit?: number;
  offset?: number;
}

export interface IViolationRepository {
  createAndSave(data: Partial<Violation>): Promise<Violation>;
  findAll(filter?: ViolationFilter): Promise<[Violation[], number]>;
  findById(id: string, buildingId?: string): Promise<Violation | null>;
  findForStats(cameraIds?: string[], buildingId?: string): Promise<Violation[]>;
  save(violation: Violation): Promise<Violation>;
  remove(violation: Violation): Promise<void>;
}
