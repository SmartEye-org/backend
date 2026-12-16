import { Global, Module } from '@nestjs/common';
import { REALTIME_EVENTS_GATEWAY } from '../../application/ports/realtime-events.port';
import { EventsGateway } from '../websocket/events.gateway';

@Global()
@Module({
  providers: [
    EventsGateway,
    {
      provide: REALTIME_EVENTS_GATEWAY,
      useExisting: EventsGateway,
    },
  ],
  exports: [EventsGateway, REALTIME_EVENTS_GATEWAY],
})
export class RealtimeModule {}
