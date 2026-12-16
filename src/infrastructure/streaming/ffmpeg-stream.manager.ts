import { HttpService } from '@nestjs/axios';
import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ChildProcess, spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import {
  type FrameDetectionItem,
  type IRealtimeEventsGateway,
  REALTIME_EVENTS_GATEWAY,
} from '../../application/ports/realtime-events.port';
import type {
  IStreamManager,
  StreamInstanceInfo,
} from '../../application/ports/stream-manager.port';
import { ProcessImageDetectionUseCase } from '../../application/use-cases/detections/process-image-detection.use-case';
import {
  type Camera,
  CameraStatus,
  StreamType,
} from '../../domain/entities/camera.entity';
import { NotFoundError } from '../../domain/errors/domain.error';
import {
  CAMERA_REPOSITORY,
  type ICameraRepository,
} from '../../domain/repositories/camera.repository';

interface StreamInstance extends StreamInstanceInfo {
  interval: NodeJS.Timeout;
  ffmpegProcess?: ChildProcess;
  lastDetections?: FrameDetectionItem[];
}

@Injectable()
export class FfmpegStreamManager implements IStreamManager, OnModuleDestroy {
  private readonly logger = new Logger(FfmpegStreamManager.name);
  private readonly streams = new Map<string, StreamInstance>();
  private readonly tempDir = path.join(process.cwd(), 'temp', 'frames');

  constructor(
    @Inject(CAMERA_REPOSITORY)
    private readonly cameraRepo: ICameraRepository,
    private readonly processImageDetection: ProcessImageDetectionUseCase,
    @Inject(REALTIME_EVENTS_GATEWAY)
    private readonly realtimeEvents: IRealtimeEventsGateway,
    private readonly httpService: HttpService,
  ) {
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
      this.logger.log(`Created temp directory: ${this.tempDir}`);
    }
  }

  async startStream(cameraId: string, fps = 30): Promise<Camera> {
    const camera = await this.cameraRepo.findById(cameraId);
    if (!camera) {
      throw new NotFoundError(`Camera ${cameraId} not found`);
    }

    if (this.streams.has(cameraId)) {
      this.logger.warn(`Camera ${cameraId} is already streaming`);
      return camera;
    }

    camera.is_streaming = true;
    camera.status = CameraStatus.ONLINE;
    camera.stream_config = {
      ...camera.stream_config,
      fps,
    };
    await this.cameraRepo.save(camera);

    const instance = this.createStreamInstance(camera, fps);
    this.streams.set(cameraId, instance);
    this.logger.log(`Started streaming for camera ${cameraId} at ${fps} FPS`);

    return camera;
  }

  async stopStream(cameraId: string): Promise<Camera> {
    const camera = await this.cameraRepo.findById(cameraId);
    if (!camera) {
      throw new NotFoundError(`Camera ${cameraId} not found`);
    }

    const instance = this.streams.get(cameraId);
    if (instance) {
      clearInterval(instance.interval);
      if (instance.ffmpegProcess) {
        instance.ffmpegProcess.kill('SIGKILL');
        this.logger.log(`Killed FFmpeg process for camera ${cameraId}`);
      }
      instance.isActive = false;
      this.streams.delete(cameraId);
      this.logger.log(`Stopped streaming for camera ${cameraId}`);
    }

    camera.is_streaming = false;
    camera.status = CameraStatus.OFFLINE;
    await this.cameraRepo.save(camera);

    this.realtimeEvents.broadcastStreamStatus({
      camera_id: cameraId,
      camera_name: camera.name,
      is_streaming: false,
      status: CameraStatus.OFFLINE,
    });

    return camera;
  }

  getActiveStreams(): StreamInstanceInfo[] {
    return Array.from(this.streams.values()).map((s) => ({
      cameraId: s.cameraId,
      frameCount: s.frameCount,
      startedAt: s.startedAt,
      isActive: s.isActive,
    }));
  }

  getStreamStatus(cameraId: string): StreamInstanceInfo | null {
    const s = this.streams.get(cameraId);
    if (!s) return null;
    return {
      cameraId: s.cameraId,
      frameCount: s.frameCount,
      startedAt: s.startedAt,
      isActive: s.isActive,
    };
  }

  isStreaming(cameraId: string): boolean {
    return this.streams.has(cameraId);
  }

  async stopAllStreams(): Promise<void> {
    for (const cameraId of Array.from(this.streams.keys())) {
      await this.stopStream(cameraId);
    }
    this.logger.log('Stopped all streams');
  }

  async onModuleDestroy(): Promise<void> {
    await this.stopAllStreams();
  }

  private createStreamInstance(camera: Camera, fps: number): StreamInstance {
    const intervalMs = 1000 / fps;

    const instance: StreamInstance = {
      cameraId: camera.id,
      frameCount: 0,
      startedAt: new Date(),
      isActive: true,
      lastDetections: [],
      interval: setInterval(() => {
        this.processFrame(camera, instance).catch((error) => {
          this.logger.error(
            `Error processing frame for camera ${camera.id}:`,
            error,
          );
        });
      }, intervalMs),
    };

    if (camera.stream_type === StreamType.RTSP) {
      instance.ffmpegProcess = this.startRtspCapture(camera, fps);
    }

    return instance;
  }

  private async processFrame(
    camera: Camera,
    instance: StreamInstance,
  ): Promise<void> {
    try {
      const frameBuffer = await this.extractFrame(camera);
      if (!frameBuffer) return;

      const detectionInterval = Math.max(
        1,
        Math.floor((camera.stream_config?.fps ?? 30) / 10) || 3,
      );
      const shouldDetect = camera.frame_count % detectionInterval === 0;

      let detectionsForFrame: FrameDetectionItem[] | null = null;
      let totalPersons: number | null = null;

      if (shouldDetect) {
        const result = await this.processImageDetection.execute({
          imageBuffer: frameBuffer,
          fileName: `frame_${Date.now()}.jpg`,
          cameraId: camera.id,
          location: camera.location,
        });

        detectionsForFrame = result.detections.map((d) => ({
          id: d.id,
          track_id: d.track_id,
          bbox: d.bbox,
          confidence: d.confidence,
          action: d.action ?? undefined,
          person_type: d.person_type,
          person_name: d.person_name,
          face_confidence: d.face_confidence,
          violation_detected: d.violation_detected,
          timestamp: d.timestamp,
        }));
        totalPersons = result.total_persons;
        instance.lastDetections = detectionsForFrame;
      }

      camera.frame_count += 1;
      camera.last_frame_at = new Date();

      if (camera.frame_count % 10 === 0) {
        await this.cameraRepo.save(camera);
      }

      this.realtimeEvents.broadcastFrame({
        camera_id: camera.id,
        camera_name: camera.name,
        frame_number: camera.frame_count,
        frame_data: `data:image/jpeg;base64,${frameBuffer.toString('base64')}`,
        detections: detectionsForFrame ?? instance.lastDetections ?? [],
        total_persons: totalPersons ?? instance.lastDetections?.length ?? 0,
        timestamp: new Date().toISOString(),
      });

      instance.frameCount += 1;
    } catch (error) {
      this.logger.error(
        `Error processing frame for camera ${camera.id}:`,
        error,
      );

      if (camera.status !== CameraStatus.ERROR) {
        camera.status = CameraStatus.ERROR;
        await this.cameraRepo.save(camera);
      }
    }
  }

  private async extractFrame(camera: Camera): Promise<Buffer | null> {
    switch (camera.stream_type) {
      case StreamType.FILE:
        return camera.stream_url
          ? this.extractFrameFromFile(camera.stream_url)
          : null;
      case StreamType.HTTP:
        return camera.stream_url
          ? this.extractFrameFromHttp(camera.stream_url)
          : null;
      case StreamType.RTSP:
        return this.extractFrameFromRtsp(camera);
      case StreamType.WEBCAM:
        this.logger.warn('Webcam streaming not yet implemented');
        return null;
      default:
        return null;
    }
  }

  private extractFrameFromFile(filePath: string): Buffer | null {
    try {
      if (!fs.existsSync(filePath)) {
        this.logger.error(`File not found: ${filePath}`);
        return null;
      }
      return fs.readFileSync(filePath);
    } catch (error) {
      this.logger.error(`Error reading file ${filePath}:`, error);
      return null;
    }
  }

  private async extractFrameFromHttp(url: string): Promise<Buffer | null> {
    try {
      const response = await this.httpService.axiosRef.get<ArrayBuffer>(url, {
        responseType: 'arraybuffer',
        timeout: 5000,
      });
      return Buffer.from(response.data);
    } catch (error) {
      this.logger.error(`Error fetching frame from ${url}:`, error);
      return null;
    }
  }

  private extractFrameFromRtsp(camera: Camera): Buffer | null {
    const latestFramePath = path.join(this.tempDir, `${camera.id}_latest.jpg`);
    try {
      if (fs.existsSync(latestFramePath)) {
        const stats = fs.statSync(latestFramePath);
        const age = Date.now() - stats.mtimeMs;
        if (age < 2000) {
          return fs.readFileSync(latestFramePath);
        }
        this.logger.warn(
          `Frame for camera ${camera.id} is stale (${age}ms old)`,
        );
      }
      return null;
    } catch (error) {
      this.logger.error('Error reading RTSP frame:', error);
      return null;
    }
  }

  private startRtspCapture(camera: Camera, fps = 30): ChildProcess {
    const outputPath = path.join(this.tempDir, `${camera.id}_latest.jpg`);
    const streamUrl = camera.stream_url || camera.rtsp_url || '';

    const ffmpegArgs = [
      '-rtsp_transport',
      'tcp',
      '-i',
      streamUrl,
      '-vf',
      `fps=${Math.min(fps, 30)}`,
      '-q:v',
      '2',
      '-update',
      '1',
      '-y',
      outputPath,
    ];

    this.logger.log(`Starting FFmpeg for camera ${camera.id} at ${fps} FPS`);
    const ffmpegProcess = spawn('ffmpeg', ffmpegArgs);

    ffmpegProcess.stderr.on('data', (data: Buffer | string) => {
      const message = data.toString();
      if (message.includes('error') || message.includes('Error')) {
        this.logger.error(`FFmpeg error [${camera.id}]: ${message}`);
      }
    });

    ffmpegProcess.on('error', (error) => {
      this.logger.error(`FFmpeg process error [${camera.id}]:`, error);
    });

    ffmpegProcess.on('exit', (code, signal) => {
      this.logger.warn(
        `FFmpeg process exited [${camera.id}] - Code: ${code}, Signal: ${signal}`,
      );
    });

    return ffmpegProcess;
  }
}
