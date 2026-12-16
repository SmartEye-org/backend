import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import {
  type IPasswordHasher,
  PASSWORD_HASHER,
} from '../../application/ports/password-hasher.port';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../application/ports/token-service.port';
import { GetProfileUseCase } from '../../application/use-cases/auth/get-profile.use-case';
import { LoginUseCase } from '../../application/use-cases/auth/login.use-case';
import { RegisterUseCase } from '../../application/use-cases/auth/register.use-case';
import { ValidateUserUseCase } from '../../application/use-cases/auth/validate-user.use-case';
import {
  BUILDING_REPOSITORY,
  type IBuildingRepository,
} from '../../domain/repositories/building.repository';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository';
import { AuthController } from '../../presentation/http/controllers/auth.controller';
import { BcryptPasswordHasherAdapter } from '../security/bcrypt-password-hasher.adapter';
import { JwtStrategy } from '../security/jwt.strategy';
import { JwtTokenAdapter } from '../security/jwt-token.adapter';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret:
          configService.get<string>('jwt.secret') || 'fallback-secret-key',
        signOptions: {
          expiresIn: '24h',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasherAdapter },
    { provide: TOKEN_SERVICE, useClass: JwtTokenAdapter },
    {
      provide: LoginUseCase,
      useFactory: (
        userRepo: IUserRepository,
        hasher: IPasswordHasher,
        tokenService: ITokenService,
      ) => new LoginUseCase(userRepo, hasher, tokenService),
      inject: [USER_REPOSITORY, PASSWORD_HASHER, TOKEN_SERVICE],
    },
    {
      provide: RegisterUseCase,
      useFactory: (
        userRepo: IUserRepository,
        buildingRepo: IBuildingRepository,
        hasher: IPasswordHasher,
      ) => new RegisterUseCase(userRepo, buildingRepo, hasher),
      inject: [USER_REPOSITORY, BUILDING_REPOSITORY, PASSWORD_HASHER],
    },
    {
      provide: GetProfileUseCase,
      useFactory: (userRepo: IUserRepository) =>
        new GetProfileUseCase(userRepo),
      inject: [USER_REPOSITORY],
    },
    {
      provide: ValidateUserUseCase,
      useFactory: (userRepo: IUserRepository) =>
        new ValidateUserUseCase(userRepo),
      inject: [USER_REPOSITORY],
    },
    JwtStrategy,
  ],
  exports: [JwtStrategy, PassportModule],
})
export class AuthModule {}
