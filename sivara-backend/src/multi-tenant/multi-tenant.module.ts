import { Module, Global, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tenant } from '../extranet/entities/tenant.entity';
import { TenantMiddleware } from './middleware/tenant.middleware';
import { TenantCacheService } from './services/tenant-cache.service';
import { TenantDatabaseService } from './services/tenant-database.service';
import { TenantConnectionManagerService } from './services/tenant-connection-manager.service';
import { TenantGuard } from './guards/tenant.guard';

/**
 * Multi-tenant module
 * Provides core multi-tenant infrastructure for the application
 *
 * This module handles:
 * - Tenant resolution from request domain
 * - Tenant context caching
 * - Tenant status validation
 * - Dynamic database connection management
 * - Connection lifecycle management for tenant status changes
 */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Tenant], 'central')],
  providers: [
    TenantCacheService,
    TenantDatabaseService,
    TenantConnectionManagerService,
    TenantGuard,
    TenantMiddleware,
  ],
  exports: [
    TenantCacheService,
    TenantDatabaseService,
    TenantConnectionManagerService,
    TenantGuard,
    TenantMiddleware,
    TypeOrmModule,
  ],
})
export class MultiTenantModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply tenant middleware to all routes except admin dashboard
    consumer
      .apply(TenantMiddleware)
      .exclude('admin/(.*)')
      .forRoutes('*');
  }
}
