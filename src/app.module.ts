import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DriverModule } from './modules/driver/driver.module';
import { LoggerService } from './common/logger/logger.service';
import { DatabaseModule } from './core/database/database.module';
import { HealthController } from './modules/health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
        const store = await redisStore({
          url: redisUrl,
        });
        return {
          store: store as any, // Type compatibility workaround for cache-manager v5
          ttl: 3600, // Default TTL: 1 hour
        };
      },
      inject: [ConfigService],
    }),
    DatabaseModule,
    DriverModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService, LoggerService],
})
export class AppModule {}

