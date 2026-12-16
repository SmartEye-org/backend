import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './presentation/http/filters/http-exception.filter';
import { ResponseInterceptor } from './presentation/http/interceptors/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api/v1');

  app.enableCors({
    origin: configService.get<string[]>('cors.origin'),
    credentials: configService.get<boolean>('cors.credentials'),
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle(configService.get<string>('app.name') ?? 'Application API')
    .setDescription(
      configService.get<string>('app.description') ?? 'API Documentation',
    )
    .setVersion(configService.get<string>('app.version') ?? '1.0')
    .addTag('health', 'Health check endpoints')
    .addTag('detections', 'Detection management')
    .addTag('cameras', 'Camera management')
    .addTag('violations', 'Violation tracking')
    .addTag('ngsi-ld', 'NGSI-LD entities')
    .addTag('statistics', 'Statistics and reports')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = configService.get<number>('port') || 3001;
  await app.listen(port);

  logger.log(`🚀 Backend running on http://localhost:${port}`);
  logger.log(`📚 API Docs: http://localhost:${port}/api/docs`);
  logger.log(`🌍 Environment: ${configService.get('nodeEnv')}`);
}

void bootstrap();
