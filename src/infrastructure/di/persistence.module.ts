import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BUILDING_REPOSITORY } from '../../domain/repositories/building.repository';
import { CAMERA_REPOSITORY } from '../../domain/repositories/camera.repository';
import { DETECTION_REPOSITORY } from '../../domain/repositories/detection.repository';
import { FLOOR_REPOSITORY } from '../../domain/repositories/floor.repository';
import { RESIDENT_REPOSITORY } from '../../domain/repositories/resident.repository';
import { STATISTICS_REPOSITORY } from '../../domain/repositories/statistics.repository';
import { USER_REPOSITORY } from '../../domain/repositories/user.repository';
import { VIOLATION_REPOSITORY } from '../../domain/repositories/violation.repository';
import { BuildingOrmEntity } from '../database/entities/building.orm-entity';
import { CameraOrmEntity } from '../database/entities/camera.orm-entity';
import { DetectionOrmEntity } from '../database/entities/detection.orm-entity';
import { FloorOrmEntity } from '../database/entities/floor.orm-entity';
import { NgsiLdOrmEntity } from '../database/entities/ngsi-ld.orm-entity';
import { ResidentOrmEntity } from '../database/entities/resident.orm-entity';
import { TrackingRouteOrmEntity } from '../database/entities/tracking-route.orm-entity';
import { UserOrmEntity } from '../database/entities/user.orm-entity';
import { ViolationOrmEntity } from '../database/entities/violation.orm-entity';
import { TypeOrmBuildingRepository } from '../database/repositories/typeorm-building.repository';
import { TypeOrmCameraRepository } from '../database/repositories/typeorm-camera.repository';
import { TypeOrmDetectionRepository } from '../database/repositories/typeorm-detection.repository';
import { TypeOrmFloorRepository } from '../database/repositories/typeorm-floor.repository';
import { TypeOrmResidentRepository } from '../database/repositories/typeorm-resident.repository';
import { TypeOrmStatisticsRepository } from '../database/repositories/typeorm-statistics.repository';
import { TypeOrmUserRepository } from '../database/repositories/typeorm-user.repository';
import { TypeOrmViolationRepository } from '../database/repositories/typeorm-violation.repository';

const ORM_ENTITIES = [
  UserOrmEntity,
  BuildingOrmEntity,
  FloorOrmEntity,
  ResidentOrmEntity,
  CameraOrmEntity,
  DetectionOrmEntity,
  ViolationOrmEntity,
  NgsiLdOrmEntity,
  TrackingRouteOrmEntity,
];

const REPOSITORY_PROVIDERS = [
  { provide: USER_REPOSITORY, useClass: TypeOrmUserRepository },
  { provide: BUILDING_REPOSITORY, useClass: TypeOrmBuildingRepository },
  { provide: FLOOR_REPOSITORY, useClass: TypeOrmFloorRepository },
  { provide: RESIDENT_REPOSITORY, useClass: TypeOrmResidentRepository },
  { provide: CAMERA_REPOSITORY, useClass: TypeOrmCameraRepository },
  { provide: DETECTION_REPOSITORY, useClass: TypeOrmDetectionRepository },
  { provide: VIOLATION_REPOSITORY, useClass: TypeOrmViolationRepository },
  { provide: STATISTICS_REPOSITORY, useClass: TypeOrmStatisticsRepository },
];

@Global()
@Module({
  imports: [TypeOrmModule.forFeature(ORM_ENTITIES)],
  providers: REPOSITORY_PROVIDERS,
  exports: [
    TypeOrmModule,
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
export class PersistenceModule {}
