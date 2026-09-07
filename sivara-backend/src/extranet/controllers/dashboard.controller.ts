import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ExtranetGuard } from '../guards/extranet.guard';
import { TenantManagementService } from '../services/tenant-management.service';
import { AuditLogService } from '../services/audit-log.service';
import { TenantQueryDto } from '../dto/tenant-query.dto';
import {
  PaginatedTenantResponseDto,
  TenantStatisticsResponseDto,
} from '../dto/tenant-response.dto';

/**
 * DashboardController provides endpoints for the extranet dashboard
 *
 * Requirements: 8.1, 8.2, 8.4
 * - Display tenant list with pagination
 * - Show tenant statistics
 * - Provide search and filter functionality
 */
@ApiTags('Extranet Dashboard')
@ApiBearerAuth()
@Controller('extranet/dashboard')
@UseGuards(ExtranetGuard)
export class DashboardController {
  constructor(
    private readonly tenantManagementService: TenantManagementService,
    private readonly auditLogService: AuditLogService,
  ) {}

  /**
   * Get tenant statistics
   * Requirements: 8.2 - Show tenant count statistics
   */
  @Get('statistics')
  @ApiOperation({
    summary: 'Get tenant statistics',
    description:
      'Returns statistics about all tenants: total, active, inactive, pending, suspended',
  })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
    type: TenantStatisticsResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  async getStatistics(): Promise<TenantStatisticsResponseDto> {
    const stats = await this.tenantManagementService.getStatistics();
    return new TenantStatisticsResponseDto(stats);
  }

  /**
   * Get tenant list with pagination and filtering
   * Requirements: 8.1, 8.4 - Display tenant list with search and filter
   */
  @Get('tenants')
  @ApiOperation({
    summary: 'Get tenant list for dashboard',
    description:
      'Retrieves a paginated list of tenants with optional search and filter for dashboard display',
  })
  @ApiResponse({
    status: 200,
    description: 'Tenants retrieved successfully',
    type: PaginatedTenantResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  async getTenants(
    @Query() query: TenantQueryDto,
  ): Promise<PaginatedTenantResponseDto> {
    const result = await this.tenantManagementService.findAll(query);

    return new PaginatedTenantResponseDto(
      result.tenants,
      result.total,
      result.page,
      result.limit,
      result.totalPages,
    );
  }

  /**
   * Search tenants
   * Requirements: 8.4 - Search functionality for tenants
   */
  @Get('search')
  @ApiOperation({
    summary: 'Search tenants',
    description: 'Search tenants by name, slug, or domain',
  })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
    type: PaginatedTenantResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  async searchTenants(
    @Query() query: TenantQueryDto,
  ): Promise<PaginatedTenantResponseDto> {
    const result = await this.tenantManagementService.findAll(query);

    return new PaginatedTenantResponseDto(
      result.tenants,
      result.total,
      result.page,
      result.limit,
      result.totalPages,
    );
  }

  /**
   * Get dashboard overview
   * Requirements: 8.1, 8.2 - Dashboard overview with statistics and recent tenants
   */
  @Get('overview')
  @ApiOperation({
    summary: 'Get dashboard overview',
    description:
      'Returns a comprehensive overview including statistics, recent tenants, and audit log summary',
  })
  @ApiResponse({
    status: 200,
    description: 'Overview retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  async getOverview(): Promise<{
    success: boolean;
    statistics: {
      total: number;
      active: number;
      inactive: number;
      pending: number;
      suspended: number;
    };
    recentTenants: any[];
    auditLogSummary: {
      total: number;
      last24Hours: number;
      last7Days: number;
    };
    timestamp: string;
  }> {
    const [statistics, recentTenantsResult, auditStats] = await Promise.all([
      this.tenantManagementService.getStatistics(),
      this.tenantManagementService.findAll({
        page: 1,
        limit: 5,
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      }),
      this.auditLogService.getStatistics(),
    ]);

    return {
      success: true,
      statistics,
      recentTenants: recentTenantsResult.tenants,
      auditLogSummary: {
        total: auditStats.total,
        last24Hours: auditStats.last24Hours,
        last7Days: auditStats.last7Days,
      },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get recent audit logs
   * Requirements: 2.4 - Audit log access for dashboard
   */
  @Get('audit-logs')
  @ApiOperation({
    summary: 'Get recent audit logs',
    description: 'Returns recent audit logs for the dashboard',
  })
  @ApiResponse({
    status: 200,
    description: 'Audit logs retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  async getRecentAuditLogs(): Promise<{
    success: boolean;
    logs: any[];
    timestamp: string;
  }> {
    const logs = await this.auditLogService.findRecent(20);

    return {
      success: true,
      logs,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get health status for all active tenants
   * Requirements: 8.3, 8.5 - Display real-time tenant database health status
   */
  @Get('health')
  @ApiOperation({
    summary: 'Get health status for all tenants',
    description:
      'Returns database connection health status for all active tenants',
  })
  @ApiResponse({
    status: 200,
    description: 'Health status retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  async getAllTenantsHealth(): Promise<{
    success: boolean;
    healthStatus: Array<{
      tenantId: string;
      slug: string;
      status: string;
      healthy: boolean;
      message: string;
    }>;
    summary: {
      total: number;
      healthy: number;
      unhealthy: number;
    };
    timestamp: string;
  }> {
    // Get all tenants (not just active ones, to show status for all)
    const tenantsResult = await this.tenantManagementService.findAll({
      page: 1,
      limit: 1000, // Get all tenants
      sortBy: 'name',
      sortOrder: 'ASC',
    });

    // Check health for each tenant
    const healthChecks = await Promise.all(
      tenantsResult.tenants.map(async (tenant) => {
        const health = await this.tenantManagementService.checkDatabaseHealth(
          tenant.id,
        );
        return {
          tenantId: tenant.id,
          slug: tenant.slug,
          status: tenant.status,
          healthy: health.healthy,
          message: health.message,
        };
      }),
    );

    const healthyCount = healthChecks.filter((h) => h.healthy).length;

    return {
      success: true,
      healthStatus: healthChecks,
      summary: {
        total: healthChecks.length,
        healthy: healthyCount,
        unhealthy: healthChecks.length - healthyCount,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
