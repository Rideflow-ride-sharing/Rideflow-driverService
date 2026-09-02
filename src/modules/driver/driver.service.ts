import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LoggerService } from '../../common/logger/logger.service';
import { ErrorMessages, DriverStatus, ValidDriverTransitions } from '../../common/constants';
import { DriverState, DriverStateDocument } from './schemas';
import { GoOnlineDto, GoOfflineDto, AssignTripDto, ReleaseTripDto, GetStatusDto } from './dto';
import { CacheService } from '../../common/services/cache.service';
import { EventPublisherService } from '../../common/services/event-publisher.service';

@Injectable()
export class DriverService {
  constructor(
    @InjectModel(DriverState.name)
    private driverStateModel: Model<DriverStateDocument>,
    private readonly logger: LoggerService,
    private readonly cacheService: CacheService,
    private readonly eventPublisher: EventPublisherService,
  ) {}

  async goOnline(data: GoOnlineDto) {
    this.logger.log(`Driver going online: ${data.driverId}`, 'Driver Service - goOnline');

    let driverState = await this.driverStateModel.findOne({
      driverId: data.driverId,
    });

    if (!driverState) {
      driverState = await this.driverStateModel.create({
        driverId: data.driverId,
        status: DriverStatus.ONLINE,
        vehicleType: data.vehicleType,
        activeTripId: null,
        updatedAt: new Date(),
      });
    } else {
      if (driverState.status === DriverStatus.ONLINE) {
        throw new ConflictException(ErrorMessages.DRIVER_ALREADY_ONLINE);
      }
      // Validate state transition
      const validTransitions = ValidDriverTransitions[driverState.status] || [];
      if (!validTransitions.includes(DriverStatus.ONLINE)) {
        throw new BadRequestException(ErrorMessages.INVALID_STATE_TRANSITION);
      }
      driverState.status = DriverStatus.ONLINE;
      driverState.vehicleType = data.vehicleType;
      driverState.updatedAt = new Date();
      await driverState.save();
    }

    const result = {
      driverId: driverState.driverId.toString(),
      status: driverState.status,
      vehicleType: driverState.vehicleType,
      activeTripId: driverState.activeTripId,
      updatedAt: driverState.updatedAt,
    };

    // Cache driver status
    await this.cacheService.setDriverStatus(driverState.driverId.toString(), result);

    // Publish event
    await this.eventPublisher.publishDriverWentOnline(driverState.driverId.toString(), data.vehicleType);

    return result;
  }

  async goOffline(data: GoOfflineDto) {
    this.logger.log(`Driver going offline: ${data.driverId}`, 'Driver Service - goOffline');

    const driverState = await this.driverStateModel.findOne({
      driverId: data.driverId,
    });

    if (!driverState) {
      throw new NotFoundException(ErrorMessages.DRIVER_NOT_FOUND);
    }

    if (driverState.status === DriverStatus.OFFLINE) {
      throw new ConflictException(ErrorMessages.DRIVER_ALREADY_OFFLINE);
    }

    // Validate state transition
    const validTransitions = ValidDriverTransitions[driverState.status] || [];
    if (!validTransitions.includes(DriverStatus.OFFLINE)) {
      throw new BadRequestException(ErrorMessages.DRIVER_ON_TRIP);
    }

    driverState.status = DriverStatus.OFFLINE;
    driverState.updatedAt = new Date();
    await driverState.save();

    const result = {
      driverId: driverState.driverId.toString(),
      status: driverState.status,
      vehicleType: driverState.vehicleType,
      activeTripId: driverState.activeTripId,
      updatedAt: driverState.updatedAt,
    };

    // Invalidate cache and update
    await this.cacheService.invalidateDriverStatus(driverState.driverId.toString());
    await this.cacheService.setDriverStatus(driverState.driverId.toString(), result);

    // Publish event
    await this.eventPublisher.publishDriverWentOffline(driverState.driverId.toString());

    return result;
  }

  async getStatus(data: GetStatusDto) {
    this.logger.log(`Getting driver status: ${data.driverId}`, 'Driver Service - getStatus');

    // Try cache first
    const cachedStatus = await this.cacheService.getDriverStatus(data.driverId);
    if (cachedStatus) {
      this.logger.log(`Driver status retrieved from cache: ${data.driverId}`, 'Driver Service - getStatus');
      return cachedStatus;
    }

    const driverState = await this.driverStateModel.findOne({
      driverId: data.driverId,
    });

    if (!driverState) {
      throw new NotFoundException(ErrorMessages.DRIVER_NOT_FOUND);
    }

    const result = {
      driverId: driverState.driverId.toString(),
      status: driverState.status,
      vehicleType: driverState.vehicleType,
      activeTripId: driverState.activeTripId,
      updatedAt: driverState.updatedAt,
    };

    // Cache the result
    await this.cacheService.setDriverStatus(data.driverId, result);

    return result;
  }

  async assignTrip(data: AssignTripDto) {
    this.logger.log(
      `Assigning trip ${data.tripId} to driver ${data.driverId}`,
      'Driver Service - assignTrip',
    );

    const driverState = await this.driverStateModel.findOneAndUpdate(
      { 
        driverId: data.driverId, 
        status: DriverStatus.ONLINE,
        activeTripId: null 
      },
      {
        $set: {
          status: DriverStatus.ON_TRIP,
          activeTripId: data.tripId,
          updatedAt: new Date()
        }
      },
      { new: true }
    );

    if (!driverState) {
      const current = await this.driverStateModel.findOne({ driverId: data.driverId });
      if (!current) throw new NotFoundException(ErrorMessages.DRIVER_NOT_FOUND);
      if (current.status !== DriverStatus.ONLINE) throw new BadRequestException(ErrorMessages.DRIVER_NOT_ONLINE);
      if (current.activeTripId) throw new ConflictException(ErrorMessages.TRIP_ALREADY_ASSIGNED);
      throw new BadRequestException(ErrorMessages.INVALID_STATE_TRANSITION);
    }

    const result = {
      driverId: driverState.driverId.toString(),
      status: driverState.status,
      vehicleType: driverState.vehicleType,
      activeTripId: driverState.activeTripId,
      updatedAt: driverState.updatedAt,
    };

    // Invalidate cache and update
    await this.cacheService.invalidateDriverStatus(driverState.driverId.toString());
    await this.cacheService.setDriverStatus(driverState.driverId.toString(), result);

    // Publish event
    await this.eventPublisher.publishTripAssigned(driverState.driverId.toString(), data.tripId);

    return result;
  }

  async releaseTrip(data: ReleaseTripDto) {
    this.logger.log(`Releasing trip from driver ${data.driverId}`, 'Driver Service - releaseTrip');

    const driverState = await this.driverStateModel.findOne({
      driverId: data.driverId,
    });

    if (!driverState) {
      throw new NotFoundException(ErrorMessages.DRIVER_NOT_FOUND);
    }

    if (driverState.status !== DriverStatus.ON_TRIP) {
      throw new BadRequestException(ErrorMessages.DRIVER_NOT_ON_TRIP);
    }

    if (!driverState.activeTripId) {
      throw new BadRequestException(ErrorMessages.NO_ACTIVE_TRIP);
    }

    // Validate that the tripId matches the active trip
    if (data.tripId && driverState.activeTripId !== data.tripId) {
      throw new BadRequestException('Trip ID does not match the active trip assigned to this driver');
    }

    // Validate state transition
    const validTransitions = ValidDriverTransitions[driverState.status] || [];
    if (!validTransitions.includes(DriverStatus.ONLINE)) {
      throw new BadRequestException(ErrorMessages.INVALID_STATE_TRANSITION);
    }

    driverState.status = DriverStatus.ONLINE;
    driverState.activeTripId = null;
    driverState.updatedAt = new Date();
    await driverState.save();

    const result = {
      driverId: driverState.driverId.toString(),
      status: driverState.status,
      vehicleType: driverState.vehicleType,
      activeTripId: driverState.activeTripId,
      updatedAt: driverState.updatedAt,
    };

    // Invalidate cache and update
    await this.cacheService.invalidateDriverStatus(driverState.driverId.toString());
    await this.cacheService.setDriverStatus(driverState.driverId.toString(), result);

    // Publish event
    await this.eventPublisher.publishTripReleased(driverState.driverId.toString(), data.tripId);

    return result;
  }
}

