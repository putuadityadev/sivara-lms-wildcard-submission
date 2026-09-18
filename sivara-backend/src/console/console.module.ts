import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SuperAdmin } from './entities/super-admin.entity';
import { Tenant } from './entities/tenant.entity';
import { AuditLog } from './entities/audit-log.entity';
import { ConsoleAuthService } from './services/console-auth.service';
import { TenantProvisioningService } from './services/tenant-provisioning.service';
import { TenantManagementService } from './services/tenant-management.service';
import { ConsoleAuditLogService } from './services/console-audit-log.service';
import { ConsoleAuthController } from './controllers/console-auth.controller';
import { TenantManagementController } from './controllers/tenant-management.controller';
import { ConsoleDashboardController } from './controllers/console-dashboard.controller';
import { ConsoleGuard } from './guards/console.guard';
import { MultiTenantModule } from '../multi-tenant/multi-tenant.module';

/**
 * ConsoleModule provides authentication, dashboard, and tenant management
 * for the Sivara Console control plane used by the SaaS Owner
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Tenant, SuperAdmin, AuditLog], 'central'),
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
    forwardRef(() => MultiTenantModule),
  ],
  controllers: [
    ConsoleAuthController,
    TenantManagementController,
    ConsoleDashboardController,
  ],
  providers: [
    ConsoleAuthService,
    TenantProvisioningService,
    TenantManagementService,
    ConsoleAuditLogService,
    ConsoleGuard,
  ],
  exports: [
    ConsoleAuthService,
    TenantProvisioningService,
    TenantManagementService,
    ConsoleAuditLogService,
    ConsoleGuard,
    JwtModule,
  ],
})
export class ConsoleModule {}

// Alias for transition
export const ExtranetModule = ConsoleModule;

