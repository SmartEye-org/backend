import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as FormData from 'form-data';
import { firstValueFrom } from 'rxjs';
import type {
  AiDetectionItem,
  AiInferenceResult,
  IAiInferenceGateway,
} from '../../application/ports/ai-inference.port';
import { GrpcDetectionClient } from './grpc-detection.client';

interface HttpAiDetectionItem {
  track_id?: string;
  frame_id?: number;
  bbox: number[];
  confidence: number;
  action?: string;
  face_detected?: boolean;
  face_encoding?: number[] | null;
  face_confidence?: number | null;
  person_id?: number;
  timestamp: string;
}

interface HttpAiDetectionResponse {
  detections: HttpAiDetectionItem[];
  total_persons: number;
  timestamp: string;
}

@Injectable()
export class AiInferenceAdapter implements IAiInferenceGateway {
  private readonly logger = new Logger(AiInferenceAdapter.name);
  private readonly aiServiceUrl: string;
  private readonly useGrpc: boolean;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly grpcClient: GrpcDetectionClient,
  ) {
    this.aiServiceUrl =
      this.configService.get<string>('aiService.url') ||
      this.configService.get<string>('AI_SERVICE_URL') ||
      'http://localhost:8000';
    const rawUseGrpc = this.configService.get<string | boolean>('USE_GRPC');
    this.useGrpc = rawUseGrpc !== false && rawUseGrpc !== 'false';
  }

  async detectPersons(
    imageBuffer: Buffer,
    fileName: string,
    cameraId: string,
    location?: string,
  ): Promise<AiInferenceResult> {
    if (!this.useGrpc) {
      return this.callHttpDetection(imageBuffer, fileName, cameraId, location);
    }

    try {
      return await this.grpcClient.detectPersons(
        imageBuffer,
        cameraId,
        location,
      );
    } catch (grpcError) {
      this.logger.error('gRPC failed, fallback to HTTP:', grpcError);
      return this.callHttpDetection(imageBuffer, fileName, cameraId, location);
    }
  }

  private async callHttpDetection(
    imageBuffer: Buffer,
    fileName: string,
    cameraId: string,
    location?: string,
  ): Promise<AiInferenceResult> {
    const formData = new FormData();
    formData.append('image', imageBuffer, { filename: fileName });
    formData.append('camera_id', cameraId);
    if (location) {
      formData.append('location', location);
    }

    const response = await firstValueFrom(
      this.httpService.post<HttpAiDetectionResponse>(
        `${this.aiServiceUrl}/detect`,
        formData,
        { headers: formData.getHeaders() },
      ),
    );

    const detections: AiDetectionItem[] = response.data.detections.map(
      (det) => ({
        track_id: det.track_id ?? `track_${Date.now()}`,
        frame_id: det.frame_id ?? 0,
        bbox: det.bbox,
        confidence: det.confidence,
        action: det.action ?? 'unknown',
        face_detected: det.face_detected ?? false,
        face_encoding: det.face_encoding ?? null,
        face_confidence: det.face_confidence ?? null,
        person_id: det.person_id ?? 0,
        timestamp: det.timestamp,
      }),
    );

    return {
      detections,
      violations: [],
      total_persons: response.data.total_persons,
      timestamp: response.data.timestamp,
    };
  }
}
