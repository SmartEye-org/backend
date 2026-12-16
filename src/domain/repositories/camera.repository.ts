import type { Camera } from '../entities/camera.entity';

export const CAMERA_REPOSITORY = Symbol('CAMERA_REPOSITORY');

export interface ICameraRepository {
  createAndSave(data: Partial<Camera>): Promise<Camera>;
  findAll(buildingId?: string): Promise<Camera[]>;
  findById(
    id: string,
    buildingId?: string,
    withBuilding?: boolean,
  ): Promise<Camera | null>;
  findByBuilding(buildingId: string): Promise<Camera[]>;
  findOnline(buildingId?: string): Promise<Camera[]>;
  findStreaming(buildingId?: string): Promise<Camera[]>;
  save(camera: Camera): Promise<Camera>;
  remove(camera: Camera): Promise<void>;
}
