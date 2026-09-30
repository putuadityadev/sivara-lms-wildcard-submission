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
import { Tenant, TenantStatus } from '../../console/entities/tenant.entity';
import {
  ITenantContext,
  IConsoleContext,
} from '../interfaces/tenant-context.interface';
import { TenantCacheService } from '../services/tenant-cache.service';

/**
 * TenantMiddleware
 * Resolves tenant from request domain and attaches tenant context to request
 */
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);
  private readonly consoleDomain: string;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantCacheService: TenantCacheService,
  ) {
    this.consoleDomain =
      this.configService.get<string>('CONSOLE_DOMAIN') ||
      this.configService.get<string>('EXTRANET_DOMAIN') ||
      'console';
  }

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    // Log incoming request
    this.logger.log(`[${req.method}] ${req.url} - Host: ${req.headers.host}`);

    // Clean path for accurate routing checks regardless of Express mounting
    const fullPath = req.originalUrl || req.url || '';
    const cleanPath = fullPath.split('?')[0];

    // 0. Health checks and root probe bypass
    if (
      cleanPath === '/' ||
      cleanPath === '/health' ||
      cleanPath.startsWith('/api/health') ||
      cleanPath.startsWith('/health/')
    ) {
      return next();
    }

    // Check for X-Tenant-Context header bypass
    const testingContext = req.headers['x-tenant-context'] as string;
    if (testingContext === 'console' || testingContext === 'extranet') {
      const consoleContext: IConsoleContext = { isConsole: true, isExtranet: true };
      req.tenantContext = consoleContext;
      this.logger.log(
        `[Tenant: console] ${req.method} ${req.url} - Testing bypass via header`,
      );
      return next();
    }

    if (testingContext && testingContext !== 'console' && testingContext !== 'extranet') {
      const tenant = await this.resolveTenant(testingContext);

      if (!tenant) {
        this.logger.warn(
          `Tenant not found for header context: ${testingContext}`,
        );
        throw new NotFoundException('Tenant not found');
      }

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

      const tenantContext: ITenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        databaseName: tenant.databaseName,
        databaseHost: tenant.databaseHost,
        databasePort: tenant.databasePort,
        isConsole: false,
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

    // Treat 'api' gateway subdomain as no tenant subdomain
    if (subdomain === 'api') {
      subdomain = '';
    }

    this.logger.debug(
      `Processing request for host: ${host}, subdomain: ${subdomain}`,
    );

    // Check if this is a console request (subdomain or console/extranet route)
    if (
      this.isConsoleRequest(subdomain) ||
      cleanPath.startsWith('/api/console') ||
      cleanPath.startsWith('/console') ||
      cleanPath.startsWith('/api/extranet') ||
      cleanPath.startsWith('/extranet')
    ) {
      const consoleContext: IConsoleContext = { isConsole: true, isExtranet: true };
      req.tenantContext = consoleContext;
      this.logger.log(`[Tenant: console] ${req.method} ${req.url}`);
      return next();
    }

    // Fallback if no subdomain is present (e.g. api.sivara.id or direct API access)
    if (!subdomain) {
      const defaultTenantSlug =
        this.configService.get<string>('DEFAULT_TENANT_SLUG') || 'spensixkita';
      subdomain = defaultTenantSlug;
      this.logger.debug(
        `No subdomain found on host ${host}. Falling back to default tenant '${subdomain}'`,
      );
    }

    const tenant = await this.resolveTenant(subdomain);

    if (!tenant) {
      this.logger.warn(`Tenant not found for subdomain: ${subdomain}`);
      throw new NotFoundException('Tenant not found');
    }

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

    const tenantContext: ITenantContext = {
      tenantId: tenant.id,
      slug: tenant.slug,
      databaseName: tenant.databaseName,
      databaseHost: tenant.databaseHost,
      databasePort: tenant.databasePort,
      isConsole: false,
      isExtranet: false,
    };

    req.tenantContext = tenantContext;
    this.logger.log(`[Tenant: ${tenant.slug}] ${req.method} ${req.url}`);

    next();
  }

  extractSubdomain(host: string): string {
    if (!host) {
      return '';
    }

    const hostWithoutPort = host.split(':')[0];
    const parts = hostWithoutPort.split('.');

    // For localhost (e.g., console.localhost)
    if (parts.length >= 2 && parts[parts.length - 1] === 'localhost') {
      return parts[0];
    }

    // For domain names (e.g., console.sivara.id)
    if (parts.length >= 3) {
      return parts[0];
    }

    return '';
  }

  isConsoleRequest(subdomain: string): boolean {
    const s = subdomain.toLowerCase();
    return s === 'console' || s === 'extranet' || s === this.consoleDomain.toLowerCase();
  }

  // Alias for backward compatibility
  isExtranetRequest(subdomain: string): boolean {
    return this.isConsoleRequest(subdomain);
  }

  async resolveTenant(subdomain: string): Promise<Tenant | null> {
    if (!subdomain) {
      return null;
    }

    const cachedTenant = this.tenantCacheService.get(subdomain);
    if (cachedTenant) {
      this.logger.debug(`Tenant resolved from cache: ${subdomain}`);
      return cachedTenant;
    }

    const tenant = await this.tenantRepository.findOne({
      where: { slug: subdomain },
    });

    if (tenant) {
      this.tenantCacheService.set(subdomain, tenant);
      this.logger.debug(
        `Tenant resolved from database and cached: ${subdomain}`,
      );
    }

    return tenant;
  }
}
