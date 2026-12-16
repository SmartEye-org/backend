import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { BUILDING_REPOSITORY } from '../../domain/repositories/building.repository';
import { CAMERA_REPOSITORY } from '../../domain/repositories/camera.repository';
import { DETECTION_REPOSITORY } from '../../domain/repositories/detection.repository';
import { FLOOR_REPOSITORY } from '../../domain/repositories/floor.repository';
import { RESIDENT_REPOSITORY } from '../../domain/repositories/resident.repository';
import { STATISTICS_REPOSITORY } from '../../domain/repositories/statistics.repository';
import { USER_REPOSITORY } from '../../domain/repositories/user.repository';
import { VIOLATION_REPOSITORY } from '../../domain/repositories/violation.repository';
import { AuthController } from '../../presentation/http/controllers/auth.controller';
import { BuildingsController } from '../../presentation/http/controllers/buildings.controller';
import { CamerasController } from '../../presentation/http/controllers/cameras.controller';
import { DetectionsController } from '../../presentation/http/controllers/detections.controller';
import { FloorsController } from '../../presentation/http/controllers/floors.controller';
import { NgsiLdsController } from '../../presentation/http/controllers/ngsi-lds.controller';
import { ResidentsController } from '../../presentation/http/controllers/residents.controller';
import { StatisticsController } from '../../presentation/http/controllers/statistics.controller';
import { TrackingRoutesController } from '../../presentation/http/controllers/tracking-routes.controller';
import { UsersController } from '../../presentation/http/controllers/users.controller';
import { ViolationsController } from '../../presentation/http/controllers/violations.controller';
import configuration from '../config/configuration';
import { AuthModule } from './auth.module';
import { BuildingsModule } from './buildings.module';
import { CamerasModule } from './cameras.module';
import { DetectionsModule } from './detections.module';
import { FloorsModule } from './floors.module';
import { NgsiLdsModule } from './ngsi-lds.module';
import { RealtimeModule } from './realtime.module';
import { ResidentsModule } from './residents.module';
import { StatisticsModule } from './statistics.module';
import { TrackingRoutesModule } from './tracking-routes.module';
import { UsersModule } from './users.module';
import { ViolationsModule } from './violations.module';

@Global()
@Module({
  providers: [
    { provide: USER_REPOSITORY, useValue: {} },
    { provide: BUILDING_REPOSITORY, useValue: {} },
    { provide: FLOOR_REPOSITORY, useValue: {} },
    { provide: RESIDENT_REPOSITORY, useValue: {} },
    { provide: CAMERA_REPOSITORY, useValue: {} },
    { provide: DETECTION_REPOSITORY, useValue: {} },
    { provide: VIOLATION_REPOSITORY, useValue: {} },
    { provide: STATISTICS_REPOSITORY, useValue: {} },
  ],
  exports: [
    USER_REPOSITORY,
    BUILDING_REPOSITORY,
    FLOOR_REPOSITORY,
    RESIDENT_REPOSITORY,
    CAMERA_REPOSITORY,
    DETECTION_REPOSITORY,
    VIOLATION_REPOSITORY,
    STATISTICS_REPOSITORY,
  ],
})
class MockPersistenceModule {}

describe('Clean Architecture DI Wiring', () => {
  it('resolves all feature modules, use cases, ports, and controllers without missing dependencies', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          load: [configuration],
          ignoreEnvFile: true,
        }),
        MockPersistenceModule,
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
    }).compile();

    expect(moduleRef.get(AuthController)).toBeDefined();
    expect(moduleRef.get(UsersController)).toBeDefined();
    expect(moduleRef.get(BuildingsController)).toBeDefined();
    expect(moduleRef.get(FloorsController)).toBeDefined();
    expect(moduleRef.get(ResidentsController)).toBeDefined();
    expect(moduleRef.get(ViolationsController)).toBeDefined();
    expect(moduleRef.get(DetectionsController)).toBeDefined();
    expect(moduleRef.get(CamerasController)).toBeDefined();
    expect(moduleRef.get(StatisticsController)).toBeDefined();
    expect(moduleRef.get(NgsiLdsController)).toBeDefined();
    expect(moduleRef.get(TrackingRoutesController)).toBeDefined();

    await moduleRef.close();
  });
});
