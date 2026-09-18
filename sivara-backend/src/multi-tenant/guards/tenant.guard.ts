import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { Request } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant, TenantStatus } from '../../console/entities/tenant.entity';
import { ITenantContext } from '../interfaces/tenant-context.interface';
import { TenantCacheService } from '../services/tenant-cache.service';
import { TenantConnectionManagerService } from '../services/tenant-connection-manager.service';

/**
 * TenantGuard - Comprehensive tenant context and status validation
 *
 * Migration Status: ✅ COMPLETED - Phase 1 (Security Lockdown)
 * Migration Date: 2024-01-17
 *
 * This guard ensures:
 * 1. Tenant context exists for tenant-scoped requests
 * 2. Tenant status is active
 * 3. Extranet requests are allowed to pass
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4 - Tenant guard enforcement and error handling
 */
@Injectable()
export class TenantGuard implements CanActivate {
  private readonly logger = new Logger(TenantGuard.name);

  constructor(
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantCacheService: TenantCacheService,
    private readonly tenantConnectionManager: TenantConnectionManagerService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const tenantContext = request.tenantContext;

    // Allow console requests to pass without tenant context
    if ((tenantContext as any)?.isConsole || (tenantContext as any)?.isExtranet) {
      this.logger.debug('[Console] Request allowed without tenant context');
      return true;
    }

    // Requirement 7.2: Check for tenant context in request
    // Requirement 7.4: Reject requests without tenant context with clear error
    if (!tenantContext) {
      this.logger.warn(
        `[Security] Request rejected - missing tenant context. ` +
          `Path: ${request.path}, Method: ${request.method}, Host: ${request.hostname}`,
      );
      throw new BadRequestException(
        'Tenant context is required for this endpoint. ' +
          'Please ensure you are accessing the application through a valid tenant domain.',
      );
    }

    // Additional validation: ensure tenant context has required fields
    const ctx = tenantContext;
    if (!ctx.tenantId || !ctx.slug) {
      this.logger.error(
        `[Security] Invalid tenant context - missing required fields. ` +
          `TenantId: ${ctx.tenantId}, Slug: ${ctx.slug}, Path: ${request.path}`,
      );
      throw new BadRequestException(
        'Invalid tenant context. Please contact support if this issue persists.',
      );
    }

    // Validate tenant status (existing logic)
    const tenant = await this.getTenantWithFreshStatus(ctx.slug);

    if (!tenant) {
      this.logger.warn(
        `[Security] Tenant not found during guard check: ${ctx.slug}, Path: ${request.path}`,
      );
      throw new ForbiddenException(
        `Tenant not found: ${ctx.slug}. Please verify your tenant domain.`,
      );
    }

    // Check tenant status
    switch (tenant.status) {
      case TenantStatus.ACTIVE:
        this.logger.debug(`[Tenant: ${ctx.slug}] Request authorized`);
        return true;

      case TenantStatus.INACTIVE:
        this.logger.warn(
          `[Security] Request blocked for inactive tenant: ${ctx.slug}, Path: ${request.path}`,
        );
        throw new ForbiddenException(
          `Tenant ${ctx.slug} is currently inactive. Please contact your administrator.`,
        );

      case TenantStatus.SUSPENDED:
        this.logger.warn(
          `[Security] Request blocked for suspended tenant: ${ctx.slug}, Path: ${request.path}`,
        );
        throw new ForbiddenException(
          `Tenant ${ctx.slug} has been suspended. Please contact support for assistance.`,
        );

      case TenantStatus.PENDING:
        this.logger.warn(
          `[Security] Request blocked for pending tenant: ${ctx.slug}, Path: ${request.path}`,
        );
        throw new ForbiddenException(
          `Tenant ${ctx.slug} is pending activation. Please wait for administrator approval.`,
        );

      default:
        this.logger.error(
          `[Security] Unknown tenant status: ${tenant.status} for tenant: ${ctx.slug}`,
        );
        throw new ForbiddenException(
          `Invalid tenant status for ${ctx.slug}. Please contact support.`,
        );
    }
  }

  /**
   * Gets tenant with fresh status from cache or database
   * Uses cache but validates status is still current
   * Triggers connection cleanup when status changes to inactive
   *
   * @param slug - The tenant slug
   * @returns The tenant entity or null
   */
  private async getTenantWithFreshStatus(slug: string): Promise<Tenant | null> {
    // Try cache first
    const cachedTenant = this.tenantCacheService.get(slug);

    if (cachedTenant) {
      // For active tenants, trust the cache
      if (cachedTenant.status === TenantStatus.ACTIVE) {
        return cachedTenant;
      }

      // For non-active tenants, always verify from database
      // (in case they were reactivated)
      const freshTenant = await this.tenantRepository.findOne({
        where: { slug },
        select: [
          'id',
          'slug',
          'status',
          'databaseName',
          'databaseHost',
          'databasePort',
        ],
      });

      if (freshTenant && freshTenant.status !== cachedTenant.status) {
        // Status changed, handle the transition
        await this.tenantConnectionManager.onTenantStatusChange(
          slug,
          cachedTenant.status,
          freshTenant.status,
        );
        this.logger.debug(
          `Tenant status changed for ${slug}: ${cachedTenant.status} -> ${freshTenant.status}`,
        );
      }

      return freshTenant;
    }

    // No cache, query database
    return this.tenantRepository.findOne({
      where: { slug },
    });
  }
}
