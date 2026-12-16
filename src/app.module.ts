import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GetHealthUseCase } from './application/use-cases/health/get-health.use-case';
import configuration from './infrastructure/config/configuration';
import { AuthModule } from './infrastructure/di/auth.module';
import { BuildingsModule } from './infrastructure/di/buildings.module';
import { CamerasModule } from './infrastructure/di/cameras.module';
import { DetectionsModule } from './infrastructure/di/detections.module';
import { FloorsModule } from './infrastructure/di/floors.module';
import { NgsiLdsModule } from './infrastructure/di/ngsi-lds.module';
import { PersistenceModule } from './infrastructure/di/persistence.module';
import { RealtimeModule } from './infrastructure/di/realtime.module';
import { ResidentsModule } from './infrastructure/di/residents.module';
import { StatisticsModule } from './infrastructure/di/statistics.module';
import { TrackingRoutesModule } from './infrastructure/di/tracking-routes.module';
import { UsersModule } from './infrastructure/di/users.module';
import { ViolationsModule } from './infrastructure/di/violations.module';
import { HealthController } from './presentation/http/controllers/health.controller';
import { JwtAuthGuard } from './presentation/http/guards/jwt-auth.guard';
import { RolesGuard } from './presentation/http/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        entities: [
          __dirname + '/infrastructure/database/entities/*.orm-entity{.ts,.js}',
        ],
        synchronize: configService.get('database.synchronize'),
        logging: configService.get('database.logging'),
      }),
    }),

    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        timeout: configService.get('aiService.timeout'),
        maxRedirects: 5,
      }),
    }),

    PersistenceModule,
    RealtimeModule,
    UsersModule,
    AuthModule,
    BuildingsModule,
    FloorsModule,
    ResidentsModule,
    ViolationsModule,
    DetectionsModule,
    CamerasModule,
    StatisticsModule,
    NgsiLdsModule,
    TrackingRoutesModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: GetHealthUseCase,
      useFactory: () => new GetHealthUseCase(),
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
