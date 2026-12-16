import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import {
  type IStreamManager,
  STREAM_MANAGER,
} from '../../application/ports/stream-manager.port';
import { CreateCameraUseCase } from '../../application/use-cases/cameras/create-camera.use-case';
import { DeleteCameraUseCase } from '../../application/use-cases/cameras/delete-camera.use-case';
import { GetCameraStreamStatusUseCase } from '../../application/use-cases/cameras/get-camera-stream-status.use-case';
import { GetCameraUseCase } from '../../application/use-cases/cameras/get-camera.use-case';
import { ListActiveStreamsUseCase } from '../../application/use-cases/cameras/list-active-streams.use-case';
import { ListCamerasUseCase } from '../../application/use-cases/cameras/list-cameras.use-case';
import { StartCameraStreamUseCase } from '../../application/use-cases/cameras/start-camera-stream.use-case';
import { StopCameraStreamUseCase } from '../../application/use-cases/cameras/stop-camera-stream.use-case';
import { UpdateCameraUseCase } from '../../application/use-cases/cameras/update-camera.use-case';
import {
  CAMERA_REPOSITORY,
  type ICameraRepository,
} from '../../domain/repositories/camera.repository';
import { CamerasController } from '../../presentation/http/controllers/cameras.controller';
import { FfmpegStreamManager } from '../streaming/ffmpeg-stream.manager';
import { DetectionsModule } from './detections.module';

@Module({
  imports: [HttpModule, DetectionsModule],
  controllers: [CamerasController],
  providers: [
    FfmpegStreamManager,
    { provide: STREAM_MANAGER, useExisting: FfmpegStreamManager },
    {
      provide: CreateCameraUseCase,
      useFactory: (repo: ICameraRepository) => new CreateCameraUseCase(repo),
      inject: [CAMERA_REPOSITORY],
    },
    {
      provide: ListCamerasUseCase,
      useFactory: (repo: ICameraRepository) => new ListCamerasUseCase(repo),
      inject: [CAMERA_REPOSITORY],
    },
    {
      provide: GetCameraUseCase,
      useFactory: (repo: ICameraRepository) => new GetCameraUseCase(repo),
      inject: [CAMERA_REPOSITORY],
    },
    {
      provide: UpdateCameraUseCase,
      useFactory: (repo: ICameraRepository) => new UpdateCameraUseCase(repo),
      inject: [CAMERA_REPOSITORY],
    },
    {
      provide: DeleteCameraUseCase,
      useFactory: (repo: ICameraRepository) => new DeleteCameraUseCase(repo),
      inject: [CAMERA_REPOSITORY],
    },
    {
      provide: StartCameraStreamUseCase,
      useFactory: (streamManager: IStreamManager) =>
        new StartCameraStreamUseCase(streamManager),
      inject: [STREAM_MANAGER],
    },
    {
      provide: StopCameraStreamUseCase,
      useFactory: (streamManager: IStreamManager) =>
        new StopCameraStreamUseCase(streamManager),
      inject: [STREAM_MANAGER],
    },
    {
      provide: GetCameraStreamStatusUseCase,
      useFactory: (repo: ICameraRepository, streamManager: IStreamManager) =>
        new GetCameraStreamStatusUseCase(repo, streamManager),
      inject: [CAMERA_REPOSITORY, STREAM_MANAGER],
    },
    {
      provide: ListActiveStreamsUseCase,
      useFactory: (repo: ICameraRepository, streamManager: IStreamManager) =>
        new ListActiveStreamsUseCase(repo, streamManager),
      inject: [CAMERA_REPOSITORY, STREAM_MANAGER],
    },
  ],
})
export class CamerasModule {}
