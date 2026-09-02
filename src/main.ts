import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggerService } from './common/logger/logger.service';
import { EnvConstants, Queue } from './common/constants';

async function bootstrap() {
  // Create hybrid application (HTTP + Microservice)
  const app = await NestFactory.create(AppModule);

  // Connect microservice
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [EnvConstants.rabbitMQUrl || 'amqp://localhost:5672'],
      queue: Queue.DRIVER_SERVICE,
      queueOptions: {
        durable: false,
      },
    },
  });

  // Get logger and configuration service
  const logger = app.get(LoggerService);
  const configService = app.get(ConfigService);
  app.useLogger(logger);

  // Apply validation pipe globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false, // Allow extra properties
      transform: true,
      transformOptions: {
        enableImplicitConversion: true, // Auto-convert string numbers to numbers
      },
    }),
  );

  // Start microservice
  await app.startAllMicroservices();

  // Start HTTP server for health checks
  const config = new DocumentBuilder()
    .setTitle('RideFlow Driver Service')
    .setDescription('RideFlow Driver Service API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, { swaggerOptions: { persistAuthorization: true } });

  const port = process.env.HTTP_PORT || 3001;
  await app.listen(port);

  logger.log(`Driver Service Application running`, 'Driver Service - bootstrap');
  logger.log(`Driver Service HTTP server listening on port ${port}`, 'Driver Service - bootstrap');
  logger.log(
    `Driver Service Environment: ${configService.get<string>('NODE_ENV') || 'development'}`,
    'Driver Service - bootstrap',
  );
}
bootstrap();

