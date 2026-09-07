import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SuperAdmin } from './entities/super-admin.entity';
import { Tenant } from './entities/tenant.entity';
import { AuditLog } from './entities/audit-log.entity';
import { ExtranetAuthService } from './services/extranet-auth.service';
import { TenantProvisioningService } from './services/tenant-provisioning.service';
import { TenantManagementService } from './services/tenant-management.service';
import { AuditLogService } from './services/audit-log.service';
import { ExtranetAuthController } from './controllers/extranet-auth.controller';
import { TenantManagementController } from './controllers/tenant-management.controller';
import { DashboardController } from './controllers/dashboard.controller';
import { ExtranetGuard } from './guards/extranet.guard';
import { MultiTenantModule } from '../multi-tenant/multi-tenant.module';

/**
 * ExtranetModule provides authentication and management functionality
 * for the extranet portal used by super admins to manage tenants
 */
@Module({
  imports: [
    // Register central database entities
    TypeOrmModule.forFeature([Tenant, SuperAdmin, AuditLog], 'central'),
    // JWT configuration for extranet authentication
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
    // Import MultiTenantModule for TenantDatabaseService
    forwardRef(() => MultiTenantModule),
  ],
  controllers: [
    ExtranetAuthController,
    TenantManagementController,
    DashboardController,
  ],
  providers: [
    ExtranetAuthService,
    TenantProvisioningService,
    TenantManagementService,
    AuditLogService,
    ExtranetGuard,
  ],
  exports: [
    ExtranetAuthService,
    TenantProvisioningService,
    TenantManagementService,
    AuditLogService,
    ExtranetGuard,
    JwtModule,
  ],
})
export class ExtranetModule {}
