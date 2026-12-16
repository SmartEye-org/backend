import type {
  Camera,
  CameraStatus,
  CameraZoneType,
  StreamConfig,
  StreamType,
} from '../../../domain/entities/camera.entity';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';

export interface CreateCameraInput {
  id: string;
  name: string;
  location: string;
  zone_type?: CameraZoneType;
  coordinates?: string;
  rtsp_url?: string;
  status?: CameraStatus;
  fps?: number;
  resolution?: string;
  stream_url?: string;
  stream_type?: StreamType;
  stream_config?: StreamConfig;
  floor_id?: string | null;
  map_x?: number | null;
  map_y?: number | null;
  fov_angle?: number | null;
  fov_width?: number | null;
  fov_range?: number | null;
  building_id: string;
}

export class CreateCameraUseCase {
  constructor(private readonly cameraRepo: ICameraRepository) {}

  execute(input: CreateCameraInput): Promise<Camera> {
    return this.cameraRepo.createAndSave(input);
  }
}
