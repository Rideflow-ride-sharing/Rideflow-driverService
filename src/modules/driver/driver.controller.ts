import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { DriverService } from './driver.service';
import { LoggerService } from '../../common/logger/logger.service';
import { commands } from '../../common/constants/commands';
import { ErrorMessages, SuccessMessages } from '../../common/constants';
import { GoOnlineDto, GoOfflineDto, AssignTripDto, ReleaseTripDto, GetStatusDto } from './dto';

@Controller()
export class DriverController {
  constructor(
    private readonly logger: LoggerService,
    private readonly driverService: DriverService,
  ) {}

  @MessagePattern({ cmd: commands.DRIVER_GO_ONLINE })
  async handleGoOnline(@Payload() data: GoOnlineDto) {
    try {
      this.logger.log(
        `Received request to go online: ${JSON.stringify({ driverId: data.driverId, vehicleType: data.vehicleType })}`,
        'Driver Service - handleGoOnline',
      );

      const result = await this.driverService.goOnline(data);

      this.logger.log(
        `Driver went online successfully: ${data.driverId}`,
        'Driver Service - handleGoOnline',
      );

      return {
        data: result,
        message: SuccessMessages.DRIVER_WENT_ONLINE,
      };
    } catch (error) {
      this.logger.error(
        `Error in going online: ${JSON.stringify(error)}`,
        error.stack,
        'Driver Service - handleGoOnline',
      );

      throw new RpcException({
        statusCode: error.status || 500,
        message: error.message || ErrorMessages.INTERNAL_DRIVER_STATE_UPDATE,
      });
    }
  }

  @MessagePattern({ cmd: commands.DRIVER_GO_OFFLINE })
  async handleGoOffline(@Payload() data: GoOfflineDto) {
    try {
      this.logger.log(
        `Received request to go offline: ${JSON.stringify({ driverId: data.driverId })}`,
        'Driver Service - handleGoOffline',
      );

      const result = await this.driverService.goOffline(data);

      this.logger.log(
        `Driver went offline successfully: ${data.driverId}`,
        'Driver Service - handleGoOffline',
      );

      return {
        data: result,
        message: SuccessMessages.DRIVER_WENT_OFFLINE,
      };
    } catch (error) {
      this.logger.error(
        `Error in going offline: ${JSON.stringify(error)}`,
        error.stack,
        'Driver Service - handleGoOffline',
      );

      throw new RpcException({
        statusCode: error.status || 500,
        message: error.message || ErrorMessages.INTERNAL_DRIVER_STATE_UPDATE,
      });
    }
  }

  @MessagePattern({ cmd: commands.DRIVER_GET_STATUS })
  async handleGetStatus(@Payload() data: GetStatusDto) {
    try {
      this.logger.log(
        `Received request to get driver status: ${JSON.stringify({ driverId: data.driverId })}`,
        'Driver Service - handleGetStatus',
      );

      const result = await this.driverService.getStatus(data);

      this.logger.log(
        `Driver status fetched successfully: ${data.driverId}`,
        'Driver Service - handleGetStatus',
      );

      return {
        data: result,
        message: SuccessMessages.DRIVER_STATUS_FETCHED,
      };
    } catch (error) {
      this.logger.error(
        `Error in getting driver status: ${JSON.stringify(error)}`,
        error.stack,
        'Driver Service - handleGetStatus',
      );

      throw new RpcException({
        statusCode: error.status || 500,
        message: error.message || ErrorMessages.INTERNAL_DRIVER_STATE_FETCH,
      });
    }
  }

  @MessagePattern({ cmd: commands.DRIVER_ASSIGN_TRIP })
  async handleAssignTrip(@Payload() data: AssignTripDto) {
    try {
      this.logger.log(
        `Received request to assign trip: ${JSON.stringify({ driverId: data.driverId, tripId: data.tripId })}`,
        'Driver Service - handleAssignTrip',
      );

      const result = await this.driverService.assignTrip(data);

      this.logger.log(
        `Trip assigned successfully: ${data.tripId} to driver ${data.driverId}`,
        'Driver Service - handleAssignTrip',
      );

      return {
        data: result,
        message: SuccessMessages.TRIP_ASSIGNED,
      };
    } catch (error) {
      this.logger.error(
        `Error in assigning trip: ${JSON.stringify(error)}`,
        error.stack,
        'Driver Service - handleAssignTrip',
      );

      throw new RpcException({
        statusCode: error.status || 500,
        message: error.message || ErrorMessages.INTERNAL_DRIVER_STATE_UPDATE,
      });
    }
  }

  @MessagePattern({ cmd: commands.DRIVER_RELEASE_TRIP })
  async handleReleaseTrip(@Payload() data: ReleaseTripDto) {
    try {
      this.logger.log(
        `Received request to release trip: ${JSON.stringify({ driverId: data.driverId })}`,
        'Driver Service - handleReleaseTrip',
      );

      const result = await this.driverService.releaseTrip(data);

      this.logger.log(
        `Trip released successfully from driver ${data.driverId}`,
        'Driver Service - handleReleaseTrip',
      );

      return {
        data: result,
        message: SuccessMessages.TRIP_RELEASED,
      };
    } catch (error) {
      this.logger.error(
        `Error in releasing trip: ${JSON.stringify(error)}`,
        error.stack,
        'Driver Service - handleReleaseTrip',
      );

      throw new RpcException({
        statusCode: error.status || 500,
        message: error.message || ErrorMessages.INTERNAL_DRIVER_STATE_UPDATE,
      });
    }
  }
}


