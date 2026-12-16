import {
  Camera,
  CameraStatus,
  StreamType,
} from '../../../domain/entities/camera.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { ICameraRepository } from '../../../domain/repositories/camera.repository';
import type { IStreamManager } from '../../ports/stream-manager.port';
import { CreateCameraUseCase } from './create-camera.use-case';
import { GetCameraUseCase } from './get-camera.use-case';
import { ListActiveStreamsUseCase } from './list-active-streams.use-case';
import { ListCamerasUseCase } from './list-cameras.use-case';

describe('Cameras Use Cases', () => {
  const repo: jest.Mocked<ICameraRepository> = {
    createAndSave: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByBuilding: jest.fn(),
    findOnline: jest.fn(),
    findStreaming: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const streamManager: jest.Mocked<IStreamManager> = {
    startStream: jest.fn(),
    stopStream: jest.fn(),
    getStreamStatus: jest.fn(),
    getActiveStreams: jest.fn(),
    isStreaming: jest.fn(),
    stopAllStreams: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it('creates and lists cameras scoped by buildingId', async () => {
    const cam = new Camera({
      id: 'cam-1',
      name: 'Lobby',
      location: '1F',
      status: CameraStatus.OFFLINE,
      fps: 25,
      resolution: '1920x1080',
      stream_type: StreamType.RTSP,
      is_streaming: false,
      frame_count: 0,
      building_id: 'b-1',
      created_at: new Date(),
      updated_at: new Date(),
    });
    repo.createAndSave.mockResolvedValue(cam);
    repo.findAll.mockResolvedValue([cam]);

    const created = await new CreateCameraUseCase(repo).execute({
      id: 'cam-1',
      name: 'Lobby',
      location: '1F',
      building_id: 'b-1',
    });
    expect(created.id).toBe('cam-1');

    const listed = await new ListCamerasUseCase(repo).execute('b-1');
    expect(listed).toHaveLength(1);
    expect(repo.findAll).toHaveBeenCalledWith('b-1');
  });

  it('throws NotFoundError for unknown camera', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(new GetCameraUseCase(repo).execute('missing')).rejects.toThrow(
      NotFoundError,
    );
  });

  it('filters active streams by buildingId', async () => {
    streamManager.getActiveStreams.mockReturnValue([
      {
        cameraId: 'cam-1',
        frameCount: 10,
        startedAt: new Date(),
        isActive: true,
      },
      {
        cameraId: 'cam-2',
        frameCount: 5,
        startedAt: new Date(),
        isActive: true,
      },
    ]);
    repo.findById.mockImplementation((id) =>
      Promise.resolve({
        id,
        name: id,
        location: 'loc',
        building_id: id === 'cam-1' ? 'b-1' : 'b-2',
      } as Camera),
    );

    const active = await new ListActiveStreamsUseCase(
      repo,
      streamManager,
    ).execute('b-1');
    expect(active).toHaveLength(1);
    expect(active[0].camera_id).toBe('cam-1');
  });
});
