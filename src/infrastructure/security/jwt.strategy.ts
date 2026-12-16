import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { AuthTokenPayload } from '../../application/ports/token-service.port';
import { ValidateUserUseCase } from '../../application/use-cases/auth/validate-user.use-case';
import type { User } from '../../domain/entities/user.entity';
import { UnauthorizedError } from '../../domain/errors/domain.error';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly validateUserUseCase: ValidateUserUseCase,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('jwt.secret') || 'fallback-secret-key',
    });
  }

  async validate(payload: AuthTokenPayload): Promise<User> {
    try {
      return await this.validateUserUseCase.execute(payload.sub);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
  }
}
