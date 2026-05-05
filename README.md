# RideFlow — Driver Service

## Overview
The Driver Service manages the state and availability of drivers in the RideFlow ride-hailing platform. It tracks whether drivers are online, offline, or currently on a trip, and handles trip assignments to drivers.

## Role in the System
The Driver Service is responsible for **driver state management**, ensuring that:
- Drivers can go online when they're available to accept rides
- Drivers can go offline when they're not available
- Only available drivers can be assigned to trips
- Drivers can only have one active trip at a time
- Driver status is accurately maintained throughout the trip lifecycle

## Key Responsibilities
### Driver State Management
- **Online/Offline Status**: Tracks whether a driver is available to accept rides
- **Trip Assignment**: Assigns trips to drivers and marks them as "on trip"
- **Trip Release**: Releases drivers from trips when trips end or are cancelled
- **Status Queries**: Provides real-time driver status information

### State Transitions
The service enforces valid state transitions:
- `OFFLINE` → `ONLINE` (driver becomes available)
- `ONLINE` → `OFFLINE` (driver goes offline)
- `ONLINE` → `ON_TRIP` (driver accepts a trip)
- `ON_TRIP` → `ONLINE` (trip ends, driver becomes available again)

### Event Publishing
The service publishes events when driver state changes:
- Driver goes online → Notifies Geo Service for availability updates
- Driver goes offline → Notifies Geo Service to remove from available pool
- Trip assigned → Notifies other services about trip assignment
- Trip released → Notifies other services about trip completion

## Service Interactions
- **Receives Commands From**: API Gateway, Trip Service, Matching Service
- **Publishes Events To**: Geo Service, Matching Service (via RabbitMQ events)
- **Provides**: Driver status, trip assignment/release operations

## Use Cases
1. **Driver Goes Online**: When a driver opens the app and wants to accept rides
2. **Driver Goes Offline**: When a driver closes the app or stops accepting rides
3. **Trip Assignment**: When a trip is assigned to a driver (driver becomes unavailable)
4. **Trip Release**: When a trip ends or is cancelled (driver becomes available again)
5. **Status Check**: When other services need to verify driver availability

## Data Stored
- Driver ID
- Current status (OFFLINE, ONLINE, ON_TRIP)
- Active trip ID (if on a trip)
- Vehicle type
- Last updated timestamp

## Environment Variables
- `HTTP_PORT`: HTTP server port for health checks (default: 3001)
- `RABBITMQ_URL`: RabbitMQ connection URL
- `MONGODB_URI`: MongoDB connection string
- `REDIS_URL`: Redis connection URL for caching

## Health Check
- `GET /health` - Basic health status
- `GET /health/ready` - Readiness check (database connection)
- `GET /health/live` - Liveness check
