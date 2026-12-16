import { Test, TestingModule } from '@nestjs/testing';
import { GetRecentDetectionsUseCase } from '../../../application/use-cases/detections/get-recent-detections.use-case';
import { GetRecentEventsUseCase } from '../../../application/use-cases/detections/get-recent-events.use-case';
import { ProcessImageDetectionUseCase } from '../../../application/use-cases/detections/process-image-detection.use-case';
import { DetectionsController } from './detections.controller';

describe('DetectionsController', () => {
  let controller: DetectionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DetectionsController],
      providers: [
        {
          provide: ProcessImageDetectionUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetRecentDetectionsUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetRecentEventsUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(DetectionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
