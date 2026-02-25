import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DriverController } from './driver.controller';
import { DriverService } from './driver.service';
import { DriverState, DriverStateSchema } from './schemas';
import { LoggerService } from '../../common/logger/logger.service';
import { CacheService } from '../../common/services/cache.service';
import { EventPublisherService } from '../../common/services/event-publisher.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DriverState.name, schema: DriverStateSchema },
    ]),
  ],
  controllers: [DriverController],
  providers: [DriverService, LoggerService, CacheService, EventPublisherService],
  exports: [DriverService],
})
export class DriverModule {}

