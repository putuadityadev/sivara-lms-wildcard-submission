import { Module, Logger, OnModuleInit } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '../user/user.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { TenantUserService } from '../user/tenant-user.service';
import { createTenantRepositoryProvider } from '../multi-tenant/providers/tenant-repository.provider';
import { User } from '../user/entities/user.entity';

@Module({
  imports: [
    UserModule,

    PassportModule.register({ defaultStrategy: 'jwt' }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_SECRET') || 'your-secret-key-here',
        signOptions: {
          expiresIn: '15m',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    AuthService,
    JwtStrategy,
    LocalStrategy,
    TenantUserService,
    createTenantRepositoryProvider(User),
  ],
  controllers: [AuthController],
  exports: [AuthService, JwtModule, PassportModule],
})
export class AuthModule implements OnModuleInit {
  private readonly logger = new Logger(AuthModule.name);

  constructor(
    private readonly jwtStrategy: JwtStrategy,
    private readonly localStrategy: LocalStrategy,
  ) {}

  onModuleInit() {
    this.logger.log('AuthModule initialized');
    this.logger.debug(`JwtStrategy instance: ${!!this.jwtStrategy}`);
    this.logger.debug(`LocalStrategy instance: ${!!this.localStrategy}`);
  }
}
