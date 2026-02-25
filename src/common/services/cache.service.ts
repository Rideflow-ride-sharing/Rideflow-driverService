import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  // Cache keys
  private static readonly DRIVER_STATUS_KEY = (driverId: string) => `driver:status:${driverId}`;

  // Driver status caching (TTL: 5 minutes)
  async getDriverStatus(driverId: string): Promise<any> {
    return this.cacheManager.get(CacheService.DRIVER_STATUS_KEY(driverId));
  }

  async setDriverStatus(driverId: string, status: any, ttl: number = 300000): Promise<void> {
    await this.cacheManager.set(CacheService.DRIVER_STATUS_KEY(driverId), status, ttl);
  }

  async invalidateDriverStatus(driverId: string): Promise<void> {
    await this.cacheManager.del(CacheService.DRIVER_STATUS_KEY(driverId));
  }
}

