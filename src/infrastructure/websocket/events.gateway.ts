import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import type {
  CameraStatusBroadcastPayload,
  DetectionBroadcastPayload,
  FrameBroadcastPayload,
  IRealtimeEventsGateway,
  StatsUpdatePayload,
  StreamStatusPayload,
  ViolationBroadcastPayload,
} from '../../application/ports/realtime-events.port';

interface CameraSubscription {
  socketId: string;
  cameraId: string;
  subscribedAt: Date;
}

const WS_CORS_ORIGINS = process.env.CORS_ORIGINS?.split(',') ?? [
  'http://localhost:3000',
  'http://localhost:3001',
];

@WebSocketGateway({
  cors: {
    origin: WS_CORS_ORIGINS,
    credentials: true,
  },
})
export class EventsGateway
  implements
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    IRealtimeEventsGateway
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);
  private readonly subscriptions = new Map<string, CameraSubscription[]>();

  afterInit() {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.subscriptions.set(client.id, []);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.subscriptions.delete(client.id);
  }

  @SubscribeMessage('subscribe_camera')
  handleSubscribeCamera(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { camera_id: string },
  ) {
    const subscriptions = this.subscriptions.get(client.id) || [];

    const existing = subscriptions.find((s) => s.cameraId === data.camera_id);
    if (existing) {
      return { success: true, message: 'Already subscribed' };
    }

    subscriptions.push({
      socketId: client.id,
      cameraId: data.camera_id,
      subscribedAt: new Date(),
    });
    this.subscriptions.set(client.id, subscriptions);

    void client.join(`camera:${data.camera_id}`);

    const rooms = this.server.sockets.adapter.rooms.get(
      `camera:${data.camera_id}`,
    );
    this.logger.debug(
      `Client ${client.id} joined room camera:${data.camera_id} (${rooms?.size || 0} members)`,
    );

    return {
      success: true,
      message: `Subscribed to camera ${data.camera_id}`,
    };
  }

  @SubscribeMessage('unsubscribe_camera')
  handleUnsubscribeCamera(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { camera_id: string },
  ) {
    const subscriptions = this.subscriptions.get(client.id) || [];
    const filtered = subscriptions.filter((s) => s.cameraId !== data.camera_id);
    this.subscriptions.set(client.id, filtered);

    void client.leave(`camera:${data.camera_id}`);

    return {
      success: true,
      message: `Unsubscribed from camera ${data.camera_id}`,
    };
  }

  broadcastFrame(data: FrameBroadcastPayload) {
    const room = `camera:${data.camera_id}`;
    const roomSize = this.server.sockets.adapter.rooms.get(room)?.size || 0;

    this.logger.debug(
      `Broadcasting frame #${data.frame_number} to room ${room} (${roomSize} clients)`,
    );

    this.server.to(room).emit('frame_update', data);
  }

  broadcastStreamStatus(data: StreamStatusPayload) {
    this.logger.log(
      `Broadcasting stream status for camera ${data.camera_id}: ${data.status}`,
    );
    this.server.to(`camera:${data.camera_id}`).emit('stream_status', data);
    this.server.emit('camera_status_change', data);
  }

  broadcastDetection(data: DetectionBroadcastPayload) {
    this.server.emit('detection', data);
  }

  broadcastViolation(data: ViolationBroadcastPayload) {
    this.server.emit('violation', data);
  }

  broadcastCameraStatus(data: CameraStatusBroadcastPayload) {
    this.server.emit('camera_status', data);
  }

  broadcastStatsUpdate(data: StatsUpdatePayload) {
    this.server.emit('stats_update', data);
  }

  @SubscribeMessage('ping')
  handlePing(): string {
    return 'pong';
  }
}
