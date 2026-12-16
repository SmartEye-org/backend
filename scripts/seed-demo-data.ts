import {
  CameraStatus,
  CameraZoneType,
  StreamType,
} from '../src/domain/entities/camera.entity';
import { ResidentStatus } from '../src/domain/entities/resident.entity';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { Repository } from 'typeorm';
import { BuildingOrmEntity } from '../src/infrastructure/database/entities/building.orm-entity';
import { CameraOrmEntity } from '../src/infrastructure/database/entities/camera.orm-entity';
import { ResidentOrmEntity } from '../src/infrastructure/database/entities/resident.orm-entity';
import { getRepositoryToken } from '@nestjs/typeorm';

async function seedDemoData() {
  const app = await NestFactory.createApplicationContext(AppModule);

  // Get repositories
  const buildingRepo = app.get<Repository<BuildingOrmEntity>>(
    getRepositoryToken(BuildingOrmEntity),
  );
  const cameraRepo = app.get<Repository<CameraOrmEntity>>(
    getRepositoryToken(CameraOrmEntity),
  );
  const residentRepo = app.get<Repository<ResidentOrmEntity>>(
    getRepositoryToken(ResidentOrmEntity),
  );

  // Get demo building
  const building = await buildingRepo.findOne({
    where: { code: 'VCP' },
  });

  if (!building) {
    console.error('❌ No building found. Run seed-users.ts first!');
    return;
  }

  // Seed Cameras
  const cameras = [
    {
      id: 'camera-01',
      name: 'Cổng chính',
      location: 'Tầng 1 - Lối vào chính',
      zone_type: CameraZoneType.ENTRANCE,
      building_id: building.id,
      status: CameraStatus.OFFLINE,
      rtsp_url: 'rtsp://localhost:8554/camera1',
      stream_url: 'rtsp://localhost:8554/camera1',
      stream_type: StreamType.RTSP,
      fps: 25,
    },
    {
      id: 'camera-02',
      name: 'Sảnh chính',
      location: 'Tầng 1 - Sảnh',
      zone_type: CameraZoneType.LOBBY,
      building_id: building.id,
      status: CameraStatus.OFFLINE,
      rtsp_url: 'rtsp://localhost:8554/camera1',
      stream_url: 'rtsp://localhost:8554/camera1',
      stream_type: StreamType.RTSP,
      fps: 25,
    },
    {
      id: 'camera-03',
      name: 'Thang máy A',
      location: 'Tầng 1-10',
      zone_type: CameraZoneType.ELEVATOR,
      building_id: building.id,
      status: CameraStatus.OFFLINE,
      rtsp_url: 'rtsp://localhost:8554/camera2',
      stream_url: 'rtsp://localhost:8554/camera2',
      stream_type: StreamType.RTSP,
      fps: 30,
    },
    {
      id: 'camera-04',
      name: 'Hành lang tầng 5',
      location: 'Tầng 5',
      zone_type: CameraZoneType.FLOOR,
      building_id: building.id,
      status: CameraStatus.OFFLINE,
      rtsp_url: 'rtsp://localhost:8554/camera2',
      stream_url: 'rtsp://localhost:8554/camera2',
      stream_type: StreamType.RTSP,
      fps: 25,
    },
    {
      id: 'camera-05',
      name: 'Bãi đỗ xe B1',
      location: 'Tầng hầm B1',
      zone_type: CameraZoneType.RESTRICTED,
      building_id: building.id,
      status: CameraStatus.OFFLINE,
      rtsp_url: 'rtsp://localhost:8554/camera3',
      stream_url: 'rtsp://localhost:8554/camera3',
      stream_type: StreamType.RTSP,
      fps: 25,
    },
  ];

  await cameraRepo.save(cameras);
  console.log('✅ Seeded', cameras.length, 'cameras');

  // Seed Residents
  const residents = [
    {
      id: 'resident-001',
      name: 'Nguyễn Văn A',
      apartment: '501',
      phone: '+84901234567',
      email: 'nguyenvana@gmail.com',
      building_id: building.id,
      status: ResidentStatus.ACTIVE,
    },
    {
      id: 'resident-002',
      name: 'Trần Thị B',
      apartment: '502',
      phone: '+84902345678',
      email: 'tranthib@gmail.com',
      building_id: building.id,
      status: ResidentStatus.ACTIVE,
    },
    {
      id: 'resident-003',
      name: 'Lê Văn C',
      apartment: '503',
      phone: '+84903456789',
      building_id: building.id,
      status: ResidentStatus.ACTIVE,
    },
  ];

  await residentRepo.save(residents);
  console.log('✅ Seeded', residents.length, 'residents');

  console.log('\n✅ Demo data seeded successfully!');
  console.log('📊 Database ready for testing');

  await app.close();
}

void seedDemoData();
