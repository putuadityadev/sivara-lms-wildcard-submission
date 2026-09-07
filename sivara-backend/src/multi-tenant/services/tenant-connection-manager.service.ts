import { Injectable, Logger } from '@nestjs/common';
import { TenantDatabaseService } from './tenant-database.service';
import { TenantCacheService } from './tenant-cache.service';
import { TenantStatus } from '../../extranet/entities/tenant.entity';

/**
 * TenantConnectionManagerService
 * Manages the lifecycle of tenant database connections in response to tenant status changes
 *
 * Requirements: 7.3
 * - Closes and removes connection pools when tenants become inactive
 * - Integrates with tenant status changes
 * - Provides centralized connection lifecycle management
 */
@Injectable()
export class TenantConnectionManagerService {
  private readonly logger = new Logger(TenantConnectionManagerService.name);

  constructor(
    private readonly tenantDatabaseService: TenantDatabaseService,
    private readonly tenantCacheService: TenantCacheService,
  ) {}

  /**
   * Handles tenant status change events
   * Closes database connections and invalidates cache for inactive tenants
   *
   * @param slug - The tenant slug
   * @param oldStatus - The previous tenant status
   * @param newStatus - The new tenant status
   */
  async onTenantStatusChange(
    slug: string,
    oldStatus: TenantStatus,
    newStatus: TenantStatus,
  ): Promise<void> {
    this.logger.log(
      `Tenant status changed: ${slug} from ${oldStatus} to ${newStatus}`,
    );

    // If tenant is becoming inactive, suspended, or pending, close connections
    if (this.isInactiveStatus(newStatus)) {
      await this.deactivateTenant(slug);
    }

    // If tenant is becoming active from an inactive state, just invalidate cache
    // The connection will be re-established on the next request
    if (newStatus === TenantStatus.ACTIVE && this.isInactiveStatus(oldStatus)) {
      this.tenantCacheService.invalidate(slug);
      this.logger.log(`Tenant ${slug} reactivated, cache invalidated`);
    }
  }

  /**
   * Deactivates a tenant by closing its database connection and invalidating cache
   *
   * @param slug - The tenant slug
   */
  async deactivateTenant(slug: string): Promise<void> {
    this.logger.log(`Deactivating tenant: ${slug}`);

    // Close database connection
    const connectionClosed =
      await this.tenantDatabaseService.closeConnection(slug);
    if (connectionClosed) {
      this.logger.log(`Database connection closed for tenant: ${slug}`);
    }

    // Invalidate cache
    this.tenantCacheService.invalidate(slug);
    this.logger.log(`Cache invalidated for tenant: ${slug}`);
  }

  /**
   * Deactivates multiple tenants at once
   *
   * @param slugs - Array of tenant slugs to deactivate
   */
  async deactivateTenants(slugs: string[]): Promise<void> {
    this.logger.log(`Deactivating ${slugs.length} tenants`);
    await Promise.all(slugs.map((slug) => this.deactivateTenant(slug)));
  }

  /**
   * Checks if a tenant has an active database connection
   *
   * @param slug - The tenant slug
   * @returns True if connection exists
   */
  hasActiveConnection(slug: string): boolean {
    return this.tenantDatabaseService.hasConnection(slug);
  }

  /**
   * Gets connection statistics for monitoring
   */
  getConnectionStats(): {
    totalConnections: number;
    connections: Array<{
      slug: string;
      lastUsed: Date;
      isInitialized: boolean;
    }>;
  } {
    return {
      totalConnections: this.tenantDatabaseService.getConnectionCount(),
      connections: this.tenantDatabaseService.getConnectionInfo(),
    };
  }

  /**
   * Checks if a status is considered inactive
   *
   * @param status - The tenant status to check
   * @returns True if the status is inactive, suspended, or pending
   */
  private isInactiveStatus(status: TenantStatus): boolean {
    return [
      TenantStatus.INACTIVE,
      TenantStatus.SUSPENDED,
      TenantStatus.PENDING,
    ].includes(status);
  }
}
