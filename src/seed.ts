/**
 * Seed script — creates initial data for development/demo
 * Run: npx ts-node src/seed.ts
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { BuildingStatus } from './domain/entities/building.entity';
import {
  CameraStatus,
  CameraZoneType,
  StreamType,
} from './domain/entities/camera.entity';
import { UserRole, UserStatus } from './domain/entities/user.entity';
import { BuildingOrmEntity } from './infrastructure/database/entities/building.orm-entity';
import { CameraOrmEntity } from './infrastructure/database/entities/camera.orm-entity';
import { FloorOrmEntity } from './infrastructure/database/entities/floor.orm-entity';
import { UserOrmEntity } from './infrastructure/database/entities/user.orm-entity';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '123456',
  database:
    process.env.DB_NAME || process.env.DB_DATABASE || 'smart_residential',
  entities: [
    __dirname + '/infrastructure/database/entities/*.orm-entity{.ts,.js}',
  ],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  console.log('✅ Database connected');

  const buildingRepo = AppDataSource.getRepository(BuildingOrmEntity);
  const userRepo = AppDataSource.getRepository(UserOrmEntity);
  const cameraRepo = AppDataSource.getRepository(CameraOrmEntity);
  const floorRepo = AppDataSource.getRepository(FloorOrmEntity);

  // --- Building ---
  let building = await buildingRepo.findOne({ where: { code: 'DEMO' } });
  if (!building) {
    building = buildingRepo.create({
      name: 'SmartEyes Demo Building',
      code: 'DEMO',
      address: '1 Nguyễn Hữu Thọ, Quận 7, TP.HCM',
      city: 'Hồ Chí Minh',
      location: { lat: 10.7321, lng: 106.6992 },
      contact_email: 'admin@smarteyes-demo.vn',
      contact_phone: '0901234567',
      status: BuildingStatus.ACTIVE,
    });
    building = await buildingRepo.save(building);
    console.log(`✅ Building created: ${building.name} (${building.id})`);
  } else {
    console.log(`ℹ️  Building already exists: ${building.name}`);
  }

  // --- Super Admin ---
  const superAdminEmail = 'superadmin@smarteyes.vn';
  let superAdmin = await userRepo.findOne({
    where: { email: superAdminEmail },
  });
  if (!superAdmin) {
    const hash = await bcrypt.hash('Admin@123456', 10);
    superAdmin = userRepo.create({
      email: superAdminEmail,
      password: hash,
      full_name: 'Super Administrator',
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
    });
    await userRepo.save(superAdmin);
    console.log(`✅ Super Admin: ${superAdminEmail} / Admin@123456`);
  } else {
    console.log(`ℹ️  Super Admin already exists`);
  }

  // --- Admin ---
  const adminEmail = 'admin@smarteyes.vn';
  let admin = await userRepo.findOne({ where: { email: adminEmail } });
  if (!admin) {
    const hash = await bcrypt.hash('Admin@123456', 10);
    admin = userRepo.create({
      email: adminEmail,
      password: hash,
      full_name: 'Building Admin',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      building_id: building.id,
    });
    await userRepo.save(admin);
    console.log(`✅ Admin: ${adminEmail} / Admin@123456`);
  } else {
    console.log(`ℹ️  Admin already exists`);
  }

  // --- Security Guard ---
  const securityEmail = 'security@smarteyes.vn';
  let security = await userRepo.findOne({ where: { email: securityEmail } });
  if (!security) {
    const hash = await bcrypt.hash('Security@123', 10);
    security = userRepo.create({
      email: securityEmail,
      password: hash,
      full_name: 'Security Guard',
      role: UserRole.SECURITY,
      status: UserStatus.ACTIVE,
      building_id: building.id,
    });
    await userRepo.save(security);
    console.log(`✅ Security: ${securityEmail} / Security@123`);
  } else {
    console.log(`ℹ️  Security guard already exists`);
  }

  // --- Floors ---
  const floorSeeds = [
    { name: 'Tầng hầm B1', level: -1 },
    { name: 'Tầng trệt (Ground)', level: 0 },
    { name: 'Tầng 1', level: 1 },
    { name: 'Tầng 5', level: 5 },
  ];

  const floorMap: Record<number, FloorOrmEntity> = {};
  for (const seed of floorSeeds) {
    let floor = await floorRepo.findOne({
      where: { building_id: building.id, level: seed.level },
    });
    if (!floor) {
      floor = floorRepo.create({
        name: seed.name,
        level: seed.level,
        building_id: building.id,
      });
      floor = await floorRepo.save(floor);
      console.log(
        `✅ Floor: ${floor.name} (level=${floor.level}, id=${floor.id})`,
      );
    } else {
      console.log(`ℹ️  Floor already exists: ${floor.name}`);
    }
    floorMap[seed.level] = floor;
  }

  // --- Cameras ---
  interface CameraSeed {
    id: string;
    name: string;
    location: string;
    zone_type: CameraZoneType;
    rtsp_url: string;
    stream_url: string;
    stream_type: StreamType;
    fps: number;
    resolution: string;
    floorLevel: number;
    map_x: number;
    map_y: number;
    fov_angle: number;
  }

  const cameraSeeds: CameraSeed[] = [
    {
      id: 'camera-lobby-01',
      name: 'Lobby Camera 1',
      location: 'Floor 1 - Main Lobby',
      zone_type: CameraZoneType.LOBBY,
      rtsp_url: 'rtsp://localhost:8554/camera1',
      stream_url: 'rtsp://localhost:8554/camera1',
      stream_type: StreamType.RTSP,
      fps: 5,
      resolution: '1920x1080',
      floorLevel: 1,
      map_x: 35,
      map_y: 50,
      fov_angle: 90,
    },
    {
      id: 'camera-entrance-01',
      name: 'Entrance Camera 1',
      location: 'Floor 1 - Main Entrance',
      zone_type: CameraZoneType.ENTRANCE,
      rtsp_url: 'rtsp://localhost:8554/camera1',
      stream_url: 'rtsp://localhost:8554/camera1',
      stream_type: StreamType.RTSP,
      fps: 5,
      resolution: '1920x1080',
      floorLevel: 1,
      map_x: 15,
      map_y: 85,
      fov_angle: 45,
    },
    {
      id: 'camera-elevator-01',
      name: 'Elevator Camera 1',
      location: 'Floor 1 - Elevator Hall',
      zone_type: CameraZoneType.ELEVATOR,
      rtsp_url: 'rtsp://localhost:8554/camera2',
      stream_url: 'rtsp://localhost:8554/camera2',
      stream_type: StreamType.RTSP,
      fps: 5,
      resolution: '1280x720',
      floorLevel: 1,
      map_x: 65,
      map_y: 50,
      fov_angle: 180,
    },
    {
      id: 'camera-hallway-05',
      name: 'Hallway Camera 5F',
      location: 'Floor 5 - Residential Hallway',
      zone_type: CameraZoneType.FLOOR,
      rtsp_url: 'rtsp://localhost:8554/camera2',
      stream_url: 'rtsp://localhost:8554/camera2',
      stream_type: StreamType.RTSP,
      fps: 3,
      resolution: '1280x720',
      floorLevel: 5,
      map_x: 50,
      map_y: 30,
      fov_angle: 270,
    },
    {
      id: 'camera-parking-b1',
      name: 'Parking Camera B1',
      location: 'Basement B1 - Parking',
      zone_type: CameraZoneType.RESTRICTED,
      rtsp_url: 'rtsp://localhost:8554/camera3',
      stream_url: 'rtsp://localhost:8554/camera3',
      stream_type: StreamType.RTSP,
      fps: 5,
      resolution: '1280x720',
      floorLevel: -1,
      map_x: 50,
      map_y: 50,
      fov_angle: 0,
    },
  ];

  for (const seed of cameraSeeds) {
    const { floorLevel, ...cameraData } = seed;
    const floor = floorMap[floorLevel];
    const exists = await cameraRepo.findOne({ where: { id: cameraData.id } });

    // Convert to target camera payload structure compatible with Camera entity
    const payload = {
      ...cameraData,
      status: CameraStatus.OFFLINE,
      building_id: building.id,
      floor_id: floor?.id ?? undefined,
    };

    if (!exists) {
      const camera = cameraRepo.create(payload);
      await cameraRepo.save(camera);
      console.log(
        `✅ Camera: ${payload.name} (${payload.id}) → floor: ${floor?.name ?? 'none'}`,
      );
    } else {
      await cameraRepo.save({ ...exists, ...payload });
      console.log(
        `ℹ️  Camera updated: ${cameraData.id} → floor: ${floor?.name ?? 'none'}`,
      );
    }
  }

  console.log('\n🎉 Seed completed!');
  console.log('\n📋 Demo accounts:');
  console.log('  Super Admin : superadmin@smarteyes.vn / Admin@123456');
  console.log('  Admin       : admin@smarteyes.vn / Admin@123456');
  console.log('  Security    : security@smarteyes.vn / Security@123');
  console.log(
    '\n📷 Demo cameras: camera-lobby-01, camera-entrance-01, camera-elevator-01, camera-hallway-05, camera-parking-b1',
  );

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
