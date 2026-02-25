// Common constants for the Driver Service microservice

export * from './commands';

export const EnvConstants = {
  appName: process.env.APP_NAME,
  environment: process.env.NODE_ENV,
  rabbitMQUrl: process.env.RABBITMQ_URL,
};

export const Service = {
  status: {
    up: 'up',
    down: 'down',
  },
  DRIVER_SERVICE: 'DRIVER_SERVICE',
};

export const Queue = {
  DRIVER_SERVICE: 'driver_service_queue',
};

export const ErrorMessages = {
  DRIVER_NOT_FOUND: 'Driver not found',
  DRIVER_ALREADY_ONLINE: 'Driver is already online',
  DRIVER_ALREADY_OFFLINE: 'Driver is already offline',
  DRIVER_ON_TRIP: 'Driver is currently on a trip and cannot go offline',
  DRIVER_NOT_ONLINE: 'Driver must be online to assign trip',
  DRIVER_NOT_ON_TRIP: 'Driver is not currently on a trip',
  INVALID_STATE_TRANSITION: 'Invalid state transition',
  INVALID_DRIVER_DATA: 'Invalid driver data',
  INTERNAL_DRIVER_STATE_UPDATE: 'Internal server error occurred while updating driver state',
  INTERNAL_DRIVER_STATE_FETCH: 'Internal server error occurred while fetching driver state',
  UNAUTHORIZED: 'Unauthorized access - Only drivers can perform this action',
  TRIP_ALREADY_ASSIGNED: 'Driver already has an active trip',
  NO_ACTIVE_TRIP: 'Driver does not have an active trip',
};

export const SuccessMessages = {
  DRIVER_WENT_ONLINE: 'Driver went online successfully',
  DRIVER_WENT_OFFLINE: 'Driver went offline successfully',
  DRIVER_STATUS_FETCHED: 'Driver status fetched successfully',
  TRIP_ASSIGNED: 'Trip assigned to driver successfully',
  TRIP_RELEASED: 'Trip released from driver successfully',
};

export const DriverStatus = {
  OFFLINE: 'OFFLINE',
  ONLINE: 'ONLINE',
  ON_TRIP: 'ON_TRIP',
} as const;

export type DriverStatusType = typeof DriverStatus[keyof typeof DriverStatus];

// Valid state transitions for driver status
export const ValidDriverTransitions: Record<string, string[]> = {
  OFFLINE: ['ONLINE'],
  ONLINE: ['OFFLINE', 'ON_TRIP'],
  ON_TRIP: ['ONLINE'],
};

