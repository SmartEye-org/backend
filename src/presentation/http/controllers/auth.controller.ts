import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GetProfileUseCase } from '../../../application/use-cases/auth/get-profile.use-case';
import { LoginUseCase } from '../../../application/use-cases/auth/login.use-case';
import { RegisterUseCase } from '../../../application/use-cases/auth/register.use-case';
import { type User, UserRole } from '../../../domain/entities/user.entity';
import { assertSameBuilding } from '../../../domain/utils/tenant.util';
import { CurrentUser, Public, Roles } from '../decorators';
import { LoginDto } from '../dto/auth/login.dto';
import { RegisterDto } from '../dto/auth/register.dto';
import { LoginResponseDto } from '../dto/auth/responses/login-response.dto';
import { LogoutResponseDto } from '../dto/auth/responses/logout-response.dto';
import { ProfileResponseDto } from '../dto/auth/responses/profile-response.dto';
import { RegisterResponseDto } from '../dto/auth/responses/register-response.dto';
import { ApiResponseDto } from '../dto/common/api-response.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registerUseCase: RegisterUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: LoginResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() loginDto: LoginDto,
  ): Promise<ApiResponseDto<LoginResponseDto>> {
    this.logger.log(`Login attempt: ${loginDto.email}`);
    const result = await this.loginUseCase.execute(loginDto);
    return new ApiResponseDto(result, 'Login successful', HttpStatus.OK);
  }

  @Post('register')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Register new user (admin only)' })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: RegisterResponseDto,
  })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(
    @Body() registerDto: RegisterDto,
    @CurrentUser() user: User,
  ): Promise<ApiResponseDto<RegisterResponseDto>> {
    if (
      user.role !== UserRole.SUPER_ADMIN &&
      registerDto.role === UserRole.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Only SUPER_ADMIN can create a SUPER_ADMIN account',
      );
    }
    assertSameBuilding(user, registerDto.building_id);

    const result = await this.registerUseCase.execute(registerDto);
    return new ApiResponseDto(
      {
        ...result,
        building_id: result.building_id ?? null,
      },
      'User registered successfully',
      HttpStatus.CREATED,
    );
  }

  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile retrieved successfully',
    type: ProfileResponseDto,
  })
  async getProfile(
    @CurrentUser() user: User,
  ): Promise<ApiResponseDto<ProfileResponseDto>> {
    const profile = await this.getProfileUseCase.execute(user.id);
    return new ApiResponseDto(
      {
        ...profile,
        building_id: profile.building_id ?? null,
      },
      'Profile retrieved successfully',
      HttpStatus.OK,
    );
  }

  @Post('logout')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout (invalidate token on client)' })
  @ApiResponse({
    status: 200,
    description: 'Logout successful',
    type: LogoutResponseDto,
  })
  logout(): ApiResponseDto<LogoutResponseDto> {
    const data: LogoutResponseDto = {
      message: 'Logout successful',
      timestamp: new Date().toISOString(),
    };
    return new ApiResponseDto(data, 'Logout successful', HttpStatus.OK);
  }
}
