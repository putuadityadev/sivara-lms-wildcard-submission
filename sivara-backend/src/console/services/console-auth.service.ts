import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SuperAdmin } from '../entities/super-admin.entity';
import { ConsoleLoginDto } from '../dto/console-login.dto';
import {
  ConsoleAuthResponseDto,
  SuperAdminResponseDto,
} from '../dto/console-auth-response.dto';
import { ConsoleRefreshTokenResponseDto } from '../dto/refresh-token.dto';

/**
 * JWT payload interface for console tokens
 */
export interface ConsoleJwtPayload {
  sub: string;
  email: string;
  role: 'SUPER_ADMIN';
  isConsole: true;
  isExtranet?: true;
  iat?: number;
  exp?: number;
}

// Alias for backward compatibility
export type ExtranetJwtPayload = ConsoleJwtPayload;

/**
 * ConsoleAuthService handles authentication for super admins against the central database
 */
@Injectable()
export class ConsoleAuthService {
  constructor(
    @InjectRepository(SuperAdmin, 'central')
    private readonly superAdminRepository: Repository<SuperAdmin>,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Validates super admin credentials against the central database
   */
  async validateSuperAdmin(
    email: string,
    password: string,
  ): Promise<Omit<SuperAdmin, 'password'> | null> {
    const superAdmin = await this.superAdminRepository.findOne({
      where: { email },
    });

    if (!superAdmin) {
      return null;
    }

    if (!superAdmin.isActive) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, superAdmin.password);

    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...adminWithoutPassword } = superAdmin;
    return adminWithoutPassword;
  }

  /**
   * Authenticates super admin and generates JWT tokens with console-specific claims
   */
  async login(loginDto: ConsoleLoginDto): Promise<ConsoleAuthResponseDto> {
    const { email, password } = loginDto;

    const superAdmin = await this.validateSuperAdmin(email, password);
    if (!superAdmin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: ConsoleJwtPayload = {
      sub: superAdmin.id,
      email: superAdmin.email,
      role: 'SUPER_ADMIN',
      isConsole: true,
      isExtranet: true,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    const expiresIn = 15 * 60;

    const userResponse = new SuperAdminResponseDto({
      id: superAdmin.id,
      fullName: superAdmin.fullName,
      email: superAdmin.email,
      isActive: superAdmin.isActive,
      createdAt: superAdmin.createdAt,
      updatedAt: superAdmin.updatedAt,
    });

    return new ConsoleAuthResponseDto(
      accessToken,
      refreshToken,
      userResponse,
      expiresIn,
    );
  }

  /**
   * Refreshes access token using a valid refresh token
   */
  async refreshToken(
    refreshToken: string,
  ): Promise<ConsoleRefreshTokenResponseDto> {
    try {
      const payload = this.jwtService.verify<ConsoleJwtPayload>(refreshToken);

      if ((!payload.isConsole && !payload.isExtranet) || payload.role !== 'SUPER_ADMIN') {
        throw new UnauthorizedException('Invalid console token');
      }

      const superAdmin = await this.superAdminRepository.findOne({
        where: { email: payload.email },
      });

      if (!superAdmin || !superAdmin.isActive) {
        throw new UnauthorizedException('Super admin not found or inactive');
      }

      const newPayload: ConsoleJwtPayload = {
        sub: superAdmin.id,
        email: superAdmin.email,
        role: 'SUPER_ADMIN',
        isConsole: true,
        isExtranet: true,
      };

      const accessToken = this.jwtService.sign(newPayload, {
        expiresIn: '15m',
      });

      return new ConsoleRefreshTokenResponseDto(accessToken, 15 * 60);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Validates a console token and returns the super admin
   */
  async validateToken(
    token: string,
  ): Promise<Omit<SuperAdmin, 'password'> | null> {
    try {
      const payload = this.jwtService.verify<ConsoleJwtPayload>(token);

      if ((!payload.isConsole && !payload.isExtranet) || payload.role !== 'SUPER_ADMIN') {
        return null;
      }

      const superAdmin = await this.superAdminRepository.findOne({
        where: { email: payload.email },
      });

      if (!superAdmin || !superAdmin.isActive) {
        return null;
      }

      const { password: _, ...adminWithoutPassword } = superAdmin;
      return adminWithoutPassword;
    } catch {
      return null;
    }
  }
}

// Alias for transition
export const ExtranetAuthService = ConsoleAuthService;

