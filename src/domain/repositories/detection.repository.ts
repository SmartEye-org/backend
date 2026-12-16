import type { Detection } from '../entities/detection.entity';

export const DETECTION_REPOSITORY = Symbol('DETECTION_REPOSITORY');

export interface DetectionEventsFilter {
  building_id?: string;
  limit?: number;
  offset?: number;
  camera_id?: string;
  person_type?: string;
  start_date?: string;
  end_date?: string;
}

export interface IDetectionRepository {
  createAndSave(data: Partial<Detection>): Promise<Detection>;
  findRecentEvents(
    filter?: DetectionEventsFilter,
  ): Promise<[Detection[], number]>;
  findRecent(limit?: number, buildingId?: string): Promise<Detection[]>;
}
