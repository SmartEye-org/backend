import { Test, TestingModule } from '@nestjs/testing';
import { CreateCameraUseCase } from '../../../application/use-cases/cameras/create-camera.use-case';
import { DeleteCameraUseCase } from '../../../application/use-cases/cameras/delete-camera.use-case';
import { GetCameraStreamStatusUseCase } from '../../../application/use-cases/cameras/get-camera-stream-status.use-case';
import { GetCameraUseCase } from '../../../application/use-cases/cameras/get-camera.use-case';
import { ListActiveStreamsUseCase } from '../../../application/use-cases/cameras/list-active-streams.use-case';
import { ListCamerasUseCase } from '../../../application/use-cases/cameras/list-cameras.use-case';
import { StartCameraStreamUseCase } from '../../../application/use-cases/cameras/start-camera-stream.use-case';
import { StopCameraStreamUseCase } from '../../../application/use-cases/cameras/stop-camera-stream.use-case';
import { UpdateCameraUseCase } from '../../../application/use-cases/cameras/update-camera.use-case';
import { CamerasController } from './cameras.controller';

describe('CamerasController', () => {
  let controller: CamerasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CamerasController],
      providers: [
        { provide: CreateCameraUseCase, useValue: { execute: jest.fn() } },
        { provide: ListCamerasUseCase, useValue: { execute: jest.fn() } },
        { provide: GetCameraUseCase, useValue: { execute: jest.fn() } },
        { provide: UpdateCameraUseCase, useValue: { execute: jest.fn() } },
        { provide: DeleteCameraUseCase, useValue: { execute: jest.fn() } },
        {
          provide: StartCameraStreamUseCase,
          useValue: { execute: jest.fn() },
        },
        { provide: StopCameraStreamUseCase, useValue: { execute: jest.fn() } },
        {
          provide: GetCameraStreamStatusUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: ListActiveStreamsUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(CamerasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
