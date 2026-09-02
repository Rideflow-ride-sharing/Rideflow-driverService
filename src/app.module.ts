import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { CacheModule } from "@nestjs/cache-manager";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { DriverModule } from "./modules/driver/driver.module";
import { LoggerService } from "./common/logger/logger.service";
import { DatabaseModule } from "./core/database/database.module";
import { HealthController } from "./modules/health/health.controller";
import { createKeyv } from "@keyv/redis";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV || "development"}`, ".env"],
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const redisUrl =
          configService.get<string>("REDIS_URL") || "redis://localhost:6379";

        return {
          stores: [createKeyv(redisUrl)],
          ttl: 3600000,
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
