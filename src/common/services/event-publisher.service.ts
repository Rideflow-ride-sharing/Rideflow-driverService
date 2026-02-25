import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { LoggerService } from '../logger/logger.service';

export const Events = {
  DRIVER_WENT_ONLINE: 'driver.went_online',
  DRIVER_WENT_OFFLINE: 'driver.went_offline',
  TRIP_ASSIGNED: 'trip.assigned',
  TRIP_RELEASED: 'trip.released',
} as const;

/**
 * RabbitMQ Event Publisher Service for Driver Service
 * Publishes events asynchronously (fire-and-forget) via RabbitMQ
 */
@Injectable()
export class EventPublisherService implements OnModuleDestroy {
  private eventClient: ClientProxy;

  constructor(private readonly logger: LoggerService) {
    this.eventClient = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
        queue: '', // Events use exchanges, not queues
        queueOptions: {
          durable: false,
        },
      },
    });
  }

  async publishDriverWentOnline(driverId: string, vehicleType: string): Promise<void> {
    this.logger.log(`Publishing event: ${Events.DRIVER_WENT_ONLINE} for driver ${driverId}`, 'EventPublisher');
    this.eventClient.emit(Events.DRIVER_WENT_ONLINE, {
      driverId,
      vehicleType,
      timestamp: new Date(),
    });
  }

  async publishDriverWentOffline(driverId: string): Promise<void> {
    this.logger.log(`Publishing event: ${Events.DRIVER_WENT_OFFLINE} for driver ${driverId}`, 'EventPublisher');
    this.eventClient.emit(Events.DRIVER_WENT_OFFLINE, {
      driverId,
      timestamp: new Date(),
    });
  }

  async publishTripAssigned(driverId: string, tripId: string): Promise<void> {
    this.logger.log(`Publishing event: ${Events.TRIP_ASSIGNED} - driver ${driverId}, trip ${tripId}`, 'EventPublisher');
    this.eventClient.emit(Events.TRIP_ASSIGNED, {
      driverId,
      tripId,
      timestamp: new Date(),
    });
  }

  async publishTripReleased(driverId: string, tripId: string): Promise<void> {
    this.logger.log(`Publishing event: ${Events.TRIP_RELEASED} - driver ${driverId}, trip ${tripId}`, 'EventPublisher');
    this.eventClient.emit(Events.TRIP_RELEASED, {
      driverId,
      tripId,
      timestamp: new Date(),
    });
  }

  async onModuleDestroy() {
    await this.eventClient.close();
  }
}

