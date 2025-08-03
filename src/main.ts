import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';
import { AppConfigService } from './config/app-config.service';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule);
  const configService = app.get(AppConfigService);

  // Security middleware
  app.use(helmet());

  // Compression middleware
  if (configService.compressionEnabled) {
    app.use(compression());
  }

  // CORS configuration
  app.enableCors({
    origin: configService.corsOrigins,
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: configService.isProduction,
    }),
  );

  // API prefix
  app.setGlobalPrefix(configService.apiPrefix);

  // Swagger documentation
  if (configService.swaggerEnabled && !configService.isProduction) {
    const config = new DocumentBuilder()
      .setTitle('Flow Orchestration Platform - API Gateway')
      .setDescription(
        'API Gateway for the distributed flow orchestration platform',
      )
      .setVersion('2.0.0')
      .addTag('flows', 'Flow management operations')
      .addTag('catalog', 'Node catalog operations')
      .addTag('monitoring', 'System monitoring and metrics')
      .addTag('health', 'Health checks and status')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(configService.swaggerPath, app, document);
  }

  await app.listen(configService.port);

  logger.log(
    `🚀 API Gateway started on http://localhost:${configService.port}`,
  );
  if (configService.swaggerEnabled && !configService.isProduction) {
    logger.log(
      `📚 API Documentation available at http://localhost:${configService.port}/${configService.swaggerPath}`,
    );
  }
  logger.log(`🎯 Environment: ${configService.nodeEnv}`);
  logger.log(`🔧 CORS Origins: ${configService.corsOrigins.join(', ')}`);
}

bootstrap();
