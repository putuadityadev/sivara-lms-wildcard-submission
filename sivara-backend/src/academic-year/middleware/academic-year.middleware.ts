import {
  Injectable,
  NestMiddleware,
  BadRequestException,
  ForbiddenException,
  Logger,
  Inject,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { REQUEST } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AcademicYear } from '../entities/academic-year.entity';
import { AcademicYearContextService } from '../services/academic-year-context.service';
import { TenantDatabaseService } from '../../multi-tenant/services/tenant-database.service';

/**
 * AcademicYearMiddleware
 *
 * Extracts academic year from request and validates it belongs to the user's tenant.
 * Sets the academic year context for the request using AcademicYearContextService.
 *
 * This middleware gets the tenant database connection dynamically to avoid
 * dependency injection issues with extranet requests.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 12.1, 12.2
 * - Extracts academic_year_id from X-Academic-Year-Id header
 * - Falls back to academicYearId query parameter
 * - Validates academic year exists and belongs to user's tenant
 * - Sets context using AcademicYearContextService
 * - Enforces academic year requirement for year-scoped endpoints
 *
 * Usage:
 * - Applied to all routes that need academic year scoping
 * - Runs after authentication and tenant middleware
 * - Makes academic year available to all downstream services
 */
@Injectable()
export class AcademicYearMiddleware implements NestMiddleware {
  private readonly logger = new Logger(AcademicYearMiddleware.name);

  constructor(private readonly tenantDatabaseService: TenantDatabaseService) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    this.logger.log(`[Middleware] ===== MIDDLEWARE TRIGGERED =====`);
    this.logger.log(`[Middleware] Method: ${req.method}`);
    this.logger.log(`[Middleware] Path: ${req.path}`);
    this.logger.log(`[Middleware] URL: ${req.url}`);
    this.logger.log(`[Middleware] Original URL: ${req.originalUrl}`);
    this.logger.log(`[Middleware] Headers: ${JSON.stringify(req.headers)}`);

    // CRITICAL: Skip console requests FIRST before any service calls
    // Console uses central database, not tenant repositories
    const tenantContext = req.tenantContext;
    if ((tenantContext as any)?.isConsole || (tenantContext as any)?.isExtranet) {
      this.logger.debug(
        '[Console] Skipping academic year middleware for console request',
      );
      return next();
    }

    // Skip middleware for endpoints that don't need academic year context
    if (this.shouldSkipMiddleware(req.path)) {
      this.logger.debug(
        `[Skip] Skipping academic year middleware for: ${req.path}`,
      );
      return next();
    }

    // Extract academic year from header or query parameter
    // Priority chain: Header -> Query Parameter -> Database Active Year
    let academicYearId =
      (req.headers['x-academic-year-id'] as string) ||
      (req.query.academicYearId as string);

    this.logger.log(
      `[Middleware] Academic Year ID from request: ${academicYearId}`,
    );

    // Extract user from existing context (set by auth guard)
    const user = req.user as any;

    // Validate tenant context exists
    if (!tenantContext || !tenantContext.tenantId) {
      this.logger.debug(
        `[No Tenant] Skipping academic year middleware for: ${req.path}`,
      );
      return next();
    }

    const tenantId = tenantContext.tenantId;
    const userId = user?.id || '';

    // Check if this is a year-scoped endpoint
    const isYearScoped = this.isYearScopedEndpoint(req.path);
    this.logger.log(`[Middleware] Is year-scoped endpoint: ${isYearScoped}`);

    // If no academic year provided, fallback to active academic year in tenant DB
    let activeYearFallback: AcademicYear | null = null;
    if (!academicYearId) {
      try {
        const dataSource =
          await this.tenantDatabaseService.getDataSource(tenantContext);
        const academicYearRepository = dataSource.getRepository(AcademicYear);
        activeYearFallback = await academicYearRepository.findOne({
          where: { is_active: true },
        });

        if (activeYearFallback) {
          academicYearId = activeYearFallback.id;
          this.logger.log(
            `[Tenant: ${tenantContext.slug}] Using active academic year fallback: ${activeYearFallback.name} (${activeYearFallback.id})`,
          );
        }
      } catch (err) {
        this.logger.warn(
          `[Tenant: ${tenantContext.slug}] Failed to lookup active academic year: ${err.message}`,
        );
      }
    }

    // Requirement 5.2: Require academic_year_id for year-scoped endpoints
    // For read (GET) requests, allow proceeding with empty context if no academic year exists yet
    // so new tenants can render empty states and onboarding banners gracefully without 400 Bad Request.
    if (isYearScoped && !academicYearId) {
      if (req.method !== 'GET') {
        this.logger.warn(
          `[Tenant: ${tenantContext.slug}] Academic year ID missing and no active academic year found for mutating endpoint: ${req.path}`,
        );
        throw new BadRequestException(
          'Academic year ID is required. Please provide X-Academic-Year-Id header or configure an active academic year.',
        );
      } else {
        this.logger.debug(
          `[Tenant: ${tenantContext.slug}] No active academic year for read request ${req.path}, proceeding with empty context`,
        );
      }
    }

    // If academic year is resolved, validate it
    if (academicYearId) {
      try {
        // Get tenant database connection dynamically
        const dataSource =
          await this.tenantDatabaseService.getDataSource(tenantContext);
        const academicYearRepository = dataSource.getRepository(AcademicYear);

        // If we already fetched it via activeYearFallback and IDs match, reuse it
        const academicYear =
          activeYearFallback && activeYearFallback.id === academicYearId
            ? activeYearFallback
            : await academicYearRepository.findOne({
                where: { id: academicYearId },
              });

        // The repository is tenant-scoped, so if we get a result,
        // it automatically belongs to the current tenant
        if (!academicYear) {
          this.logger.warn(
            `[Tenant: ${tenantContext.slug}] Invalid academic year ID: ${academicYearId}`,
          );
          throw new ForbiddenException(
            'Invalid academic year or academic year does not belong to your organization.',
          );
        }

        // Set context for the request
        // Requirement 12.2: Store academic_year_id in AsyncLocalStorage
        AcademicYearContextService.setContext({
          academicYearId,
          tenantId,
          userId,
          status: academicYear.status,
        });

        (req as any).academicYearId = academicYearId;
        (req as any).academicYear = academicYear;

        this.logger.debug(
          `[Tenant: ${tenantContext.slug}] Academic year context set: ${academicYear.name} (${academicYearId})`,
        );
      } catch (error) {
        // Re-throw known exceptions
        if (
          error instanceof BadRequestException ||
          error instanceof ForbiddenException
        ) {
          throw error;
        }

        // Log and wrap unexpected errors
        this.logger.error(
          `Error validating academic year: ${error.message}`,
          error.stack,
        );
        throw new BadRequestException('Failed to validate academic year');
      }
    } else {
      // For non-year-scoped endpoints, still set tenant and user context
      // but without academic year
      AcademicYearContextService.setContext({
        academicYearId: '',
        tenantId,
        userId,
      });

      this.logger.debug(
        `[Tenant: ${tenantContext.slug}] Context set without academic year for non-scoped endpoint: ${req.path}`,
      );
    }

    this.logger.debug(`[Middleware] Calling next() for: ${req.path}`);
    next();
  }

  /**
   * Determines if an endpoint should skip middleware entirely.
   *
   * These endpoints either:
   * - Don't have user context yet (auth endpoints)
   * - Don't require academic year scoping (meta-data endpoints)
   *
   * @param path - The request path
   * @returns True if the endpoint should skip middleware
   */
  private shouldSkipMiddleware(path: string): boolean {
    const cleanPath = path.startsWith('/api') ? path.slice(4) : path;
    const skipPaths = ['/auth', '/academic-years', '/console', '/extranet'];

    return skipPaths.some(
      (skipPath) => cleanPath.startsWith(skipPath) || path.includes(skipPath),
    );
  }

  /**
   * Determines if an endpoint requires academic year scoping.
   */
  private isYearScopedEndpoint(path: string): boolean {
    const cleanPath = path.startsWith('/api') ? path.slice(4) : path;
    const yearScopedPaths = [
      '/student',
      '/assignments',
      '/materials',
      '/attendance',
      '/live-course-attendance',
      '/classes',
      '/courses',
      '/class-enrollments',
      '/supervision',
      '/exams',
    ];

    this.logger.debug(`[isYearScopedEndpoint] Checking path: ${path} (clean: ${cleanPath})`);
    const isScoped = yearScopedPaths.some((scopedPath) => {
      const matches =
        cleanPath.startsWith(scopedPath) || path.startsWith(scopedPath);
      this.logger.debug(
        `[isYearScopedEndpoint] ${scopedPath} matches: ${matches}`,
      );
      return matches;
    });
    this.logger.debug(`[isYearScopedEndpoint] Final result: ${isScoped}`);

    return isScoped;
  }
}
