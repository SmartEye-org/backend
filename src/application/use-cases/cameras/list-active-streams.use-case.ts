import type { ICameraRepository } from '../../../domain/repositories/camera.repository';
import type { IStreamManager } from '../../ports/stream-manager.port';

export interface ActiveStreamSummary {
  camera_id: string;
  camera_name: string;
  location: string;
  started_at: Date;
  frames_processed: number;
  is_active: boolean;
  last_frame_at?: Date | null;
}

export class ListActiveStreamsUseCase {
  constructor(
    private readonly cameraRepo: ICameraRepository,
    private readonly streamManager: IStreamManager,
  ) {}

  async execute(buildingId?: string): Promise<ActiveStreamSummary[]> {
    const streams = this.streamManager.getActiveStreams();

    const items = await Promise.all(
      streams.map(async (stream) => {
        const camera = await this.cameraRepo.findById(
          stream.cameraId,
          undefined,
          false,
        );
        if (!camera) return null;
        if (buildingId && camera.building_id !== buildingId) return null;
        return {
          camera_id: camera.id,
          camera_name: camera.name,
          location: camera.location,
          started_at: stream.startedAt,
          frames_processed: stream.frameCount,
          is_active: stream.isActive,
          last_frame_at: camera.last_frame_at,
        };
      }),
    );

    return items.filter(
      (item): item is NonNullable<typeof item> => item !== null,
    );
  }
}
