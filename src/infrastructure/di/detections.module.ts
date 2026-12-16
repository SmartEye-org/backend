import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import {
  AI_INFERENCE_GATEWAY,
  type IAiInferenceGateway,
} from '../../application/ports/ai-inference.port';
import {
  type IRealtimeEventsGateway,
  REALTIME_EVENTS_GATEWAY,
} from '../../application/ports/realtime-events.port';
import { GetRecentDetectionsUseCase } from '../../application/use-cases/detections/get-recent-detections.use-case';
import { GetRecentEventsUseCase } from '../../application/use-cases/detections/get-recent-events.use-case';
import { ProcessImageDetectionUseCase } from '../../application/use-cases/detections/process-image-detection.use-case';
import { MatchResidentFaceUseCase } from '../../application/use-cases/residents/match-resident-face.use-case';
import { CreateViolationUseCase } from '../../application/use-cases/violations/create-violation.use-case';
import {
  CAMERA_REPOSITORY,
  type ICameraRepository,
} from '../../domain/repositories/camera.repository';
import {
  DETECTION_REPOSITORY,
  type IDetectionRepository,
} from '../../domain/repositories/detection.repository';
import { DetectionsController } from '../../presentation/http/controllers/detections.controller';
import { AiInferenceAdapter } from '../ai/ai-inference.adapter';
import { GrpcDetectionClient } from '../ai/grpc-detection.client';
import { ResidentsModule } from './residents.module';
import { ViolationsModule } from './violations.module';

@Module({
  imports: [HttpModule, ResidentsModule, ViolationsModule],
  controllers: [DetectionsController],
  providers: [
    GrpcDetectionClient,
    { provide: AI_INFERENCE_GATEWAY, useClass: AiInferenceAdapter },
    {
      provide: ProcessImageDetectionUseCase,
      useFactory: (
        detectionRepo: IDetectionRepository,
        cameraRepo: ICameraRepository,
        aiInferenceGateway: IAiInferenceGateway,
        realtimeEvents: IRealtimeEventsGateway,
        matchResidentFace: MatchResidentFaceUseCase,
        createViolation: CreateViolationUseCase,
      ) =>
        new ProcessImageDetectionUseCase(
          detectionRepo,
          cameraRepo,
          aiInferenceGateway,
          realtimeEvents,
          matchResidentFace,
          createViolation,
        ),
      inject: [
        DETECTION_REPOSITORY,
        CAMERA_REPOSITORY,
        AI_INFERENCE_GATEWAY,
        REALTIME_EVENTS_GATEWAY,
        MatchResidentFaceUseCase,
        CreateViolationUseCase,
      ],
    },
    {
      provide: GetRecentDetectionsUseCase,
      useFactory: (detectionRepo: IDetectionRepository) =>
        new GetRecentDetectionsUseCase(detectionRepo),
      inject: [DETECTION_REPOSITORY],
    },
    {
      provide: GetRecentEventsUseCase,
      useFactory: (detectionRepo: IDetectionRepository) =>
        new GetRecentEventsUseCase(detectionRepo),
      inject: [DETECTION_REPOSITORY],
    },
  ],
  exports: [ProcessImageDetectionUseCase],
})
export class DetectionsModule {}
