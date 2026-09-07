import {
  Injectable,
  NestMiddleware,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant, TenantStatus } from '../../extranet/entities/tenant.entity';
import {
  ITenantContext,
  IExtranetContext,
} from '../interfaces/tenant-context.interface';
import { TenantCacheService } from '../services/tenant-cache.service';

/**
 * TenantMiddleware
 * Resolves tenant from request domain and attaches tenant context to request
 *
 * Requirements: 1.1, 1.2, 1.4
 * - Extracts tenant identifier from subdomain
 * - Routes extranet requests to Central_Database
 * - Attaches tenant context to request for downstream processing
 */
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);
  private readonly extranetDomain: string;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantCacheService: TenantCacheService,
  ) {
    this.extranetDomain =
      this.configService.get<string>('EXTRANET_DOMAIN') || 'extranet';
  }

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    // Log incoming request
    this.logger.log(`[${req.method}] ${req.url} - Host: ${req.headers.host}`);

    // TESTING BYPASS: Check for X-Tenant-Context header
    const testingContext = req.headers['x-tenant-context'] as string;
    if (testingContext === 'extranet') {
      const extranetContext: IExtranetContext = { isExtranet: true };
      req.tenantContext = extranetContext;
      this.logger.log(
        `[Tenant: extranet] ${req.method} ${req.url} - Testing bypass via header`,
      );
      return next();
    }

    // TESTING BYPASS: Check for tenant context header
    if (testingContext && testingContext !== 'extranet') {
      // Resolve tenant from header value
      const tenant = await this.resolveTenant(testingContext);

      if (!tenant) {
        this.logger.warn(
          `Tenant not found for header context: ${testingContext}`,
        );
        throw new NotFoundException('Tenant not found');
      }

      // Check tenant status
      if (tenant.status === TenantStatus.INACTIVE) {
        this.logger.warn(
          `[Tenant: ${tenant.slug}] Request rejected - Tenant inactive`,
        );
        throw new ForbiddenException('Tenant is currently inactive');
      }

      if (tenant.status === TenantStatus.SUSPENDED) {
        this.logger.warn(
          `[Tenant: ${tenant.slug}] Request rejected - Tenant suspended`,
        );
        throw new ForbiddenException('Tenant has been suspended');
      }

      if (tenant.status === TenantStatus.PENDING) {
        this.logger.warn(
          `[Tenant: ${tenant.slug}] Request rejected - Tenant pending`,
        );
        throw new ForbiddenException('Tenant is pending activation');
      }

      // Attach tenant context to request
      const tenantContext: ITenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        databaseName: tenant.databaseName,
        databaseHost: tenant.databaseHost,
        databasePort: tenant.databasePort,
        isExtranet: false,
      };

      req.tenantContext = tenantContext;
      this.logger.log(
        `[Tenant: ${tenant.slug}] ${req.method} ${req.url} - Testing bypass via header`,
      );
      return next();
    }

    const host = req.headers.host || '';
    let subdomain = this.extractSubdomain(host);

    this.logger.debug(
      `Processing request for host: ${host}, subdomain: ${subdomain}`,
    );

    // Check if this is an extranet request (subdomain or extranet route)
    if (
      this.isExtranetRequest(subdomain) ||
      req.url.startsWith('/api/extranet') ||
      req.url.startsWith('/extranet')
    ) {
      const extranetContext: IExtranetContext = { isExtranet: true };
      req.tenantContext = extranetContext;
      this.logger.log(`[Tenant: extranet] ${req.method} ${req.url}`);
      return next();
    }

    // Smart fallback in development if no subdomain is present
    if (!subdomain) {
      const defaultTenantSlug =
        this.configService.get<string>('DEFAULT_TENANT_SLUG') || 'spensixkita';
      const nodeEnv =
        this.configService.get<string>('NODE_ENV') || 'development';
      if (
        nodeEnv !== 'production' ||
        this.configService.get<string>('ALLOW_DEFAULT_TENANT') === 'true'
      ) {
        subdomain = defaultTenantSlug;
        this.logger.debug(
          `No subdomain found on host ${host}. Falling back to default tenant '${subdomain}' in ${nodeEnv} mode`,
        );
      }
    }

    // Resolve tenant from subdomain
    const tenant = await this.resolveTenant(subdomain);

    if (!tenant) {
      this.logger.warn(`Tenant not found for subdomain: ${subdomain}`);
      throw new NotFoundException('Tenant not found');
    }

    // Check tenant status - reject inactive/suspended tenants
    if (tenant.status === TenantStatus.INACTIVE) {
      this.logger.warn(
        `[Tenant: ${tenant.slug}] Request rejected - Tenant inactive`,
      );
      throw new ForbiddenException('Tenant is currently inactive');
    }

    if (tenant.status === TenantStatus.SUSPENDED) {
      this.logger.warn(
        `[Tenant: ${tenant.slug}] Request rejected - Tenant suspended`,
      );
      throw new ForbiddenException('Tenant has been suspended');
    }

    if (tenant.status === TenantStatus.PENDING) {
      this.logger.warn(
        `[Tenant: ${tenant.slug}] Request rejected - Tenant pending`,
      );
      throw new ForbiddenException('Tenant is pending activation');
    }

    // Attach tenant context to request
    const tenantContext: ITenantContext = {
      tenantId: tenant.id,
      slug: tenant.slug,
      databaseName: tenant.databaseName,
      databaseHost: tenant.databaseHost,
      databasePort: tenant.databasePort,
      isExtranet: false,
    };

    req.tenantContext = tenantContext;
    this.logger.log(`[Tenant: ${tenant.slug}] ${req.method} ${req.url}`);

    next();
  }

  /**
   * Extracts subdomain from host header
   * Handles formats like: tenant.localhost, tenant.seviraku.cloud, tenant.localhost:3001
   *
   * @param host - The host header value
   * @returns The extracted subdomain or empty string
   */
  extractSubdomain(host: string): string {
    if (!host) {
      return '';
    }

    // Remove port if present
    const hostWithoutPort = host.split(':')[0];

    // Split by dots
    const parts = hostWithoutPort.split('.');

    // For localhost (e.g., tenant.localhost)
    if (parts.length >= 2 && parts[parts.length - 1] === 'localhost') {
      return parts[0];
    }

    // For domain names (e.g., tenant.seviraku.cloud)
    if (parts.length >= 3) {
      return parts[0];
    }

    // No subdomain found (e.g., localhost, seviraku.cloud)
    return '';
  }

  /**
   * Checks if the subdomain indicates an extranet request
   *
   * @param subdomain - The extracted subdomain
   * @returns True if this is an extranet request
   */
  isExtranetRequest(subdomain: string): boolean {
    return subdomain.toLowerCase() === this.extranetDomain.toLowerCase();
  }

  /**
   * Resolves tenant from subdomain using cache-first strategy
   *
   * @param subdomain - The tenant slug/subdomain
   * @returns The tenant entity or null if not found
   */
  async resolveTenant(subdomain: string): Promise<Tenant | null> {
    if (!subdomain) {
      return null;
    }

    // Try to get from cache first
    const cachedTenant = this.tenantCacheService.get(subdomain);
    if (cachedTenant) {
      this.logger.debug(`Tenant resolved from cache: ${subdomain}`);
      return cachedTenant;
    }

    // Query database
    const tenant = await this.tenantRepository.findOne({
      where: { slug: subdomain },
    });

    // Cache the result if found
    if (tenant) {
      this.tenantCacheService.set(subdomain, tenant);
      this.logger.debug(
        `Tenant resolved from database and cached: ${subdomain}`,
      );
    }

    return tenant;
  }
}
