import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { BuildingStatus } from '../src/domain/entities/building.entity';
import { UserRole } from '../src/domain/entities/user.entity';
import { BuildingOrmEntity } from '../src/infrastructure/database/entities/building.orm-entity';
import { UserOrmEntity } from '../src/infrastructure/database/entities/user.orm-entity';
import { getRepositoryToken } from '@nestjs/typeorm';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const buildingRepo = app.get<Repository<BuildingOrmEntity>>(
    getRepositoryToken(BuildingOrmEntity),
  );
  const userRepo = app.get<Repository<UserOrmEntity>>(
    getRepositoryToken(UserOrmEntity),
  );

  const building = await buildingRepo.save({
    name: 'Vinhomes Central Park',
    code: 'VCP',
    address: '208 Nguyễn Hữu Cảnh, Bình Thạnh, TP.HCM',
    city: 'Ho Chi Minh City',
    location: { lat: 10.7879, lng: 106.7218 },
    status: BuildingStatus.ACTIVE,
  });

  const hashedPassword = await bcrypt.hash('admin123', 10);

  await userRepo.save({
    email: 'admin@smarteye.vn',
    password: hashedPassword,
    full_name: 'Nguyễn Văn A',
    role: UserRole.ADMIN,
    building_id: building.id,
    phone: '+84901234567',
  });

  console.log('Seed thành công!');
  await app.close();
}

void seed();
