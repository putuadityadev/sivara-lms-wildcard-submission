import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ConsoleGuard } from '../guards/console.guard';
import { TenantManagementService } from '../services/tenant-management.service';
import { ConsoleAuditLogService } from '../services/console-audit-log.service';
import { TenantQueryDto } from '../dto/tenant-query.dto';
import {
  PaginatedTenantResponseDto,
  TenantStatisticsResponseDto,
} from '../dto/tenant-response.dto';

@ApiTags('Console Dashboard')
@ApiBearerAuth()
@Controller('api/console/dashboard')
@UseGuards(ConsoleGuard)
export class ConsoleDashboardController {
  constructor(
    private readonly tenantManagementService: TenantManagementService,
    private readonly auditLogService: ConsoleAuditLogService,
  ) {}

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
  async getStatistics(): Promise<TenantStatisticsResponseDto> {
    const stats = await this.tenantManagementService.getStatistics();
    return new TenantStatisticsResponseDto(stats);
  }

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

  @Get('search')
  @ApiOperation({
    summary: 'Search tenants',
    description: 'Quick search for tenants by name or slug',
  })
  async searchTenants(@Query('q') searchTerm: string) {
    const result = await this.tenantManagementService.findAll({
      search: searchTerm,
      limit: 10,
    });

    return {
      success: true,
      data: result.tenants.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        domain: t.domain,
        status: t.status,
      })),
    };
  }

  @Get('overview')
  @ApiOperation({
    summary: 'Get dashboard overview',
    description:
      'Returns a comprehensive overview including statistics, recent tenants, and recent audit logs',
  })
  async getOverview() {
    const [stats, recentTenants, recentLogs] = await Promise.all([
      this.tenantManagementService.getStatistics(),
      this.tenantManagementService.findAll({
        limit: 5,
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      }),
      this.auditLogService.getRecentLogs(5),
    ]);

    return {
      success: true,
      data: {
        statistics: stats,
        recentTenants: recentTenants.tenants.map((t) => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          domain: t.domain,
          status: t.status,
          createdAt: t.createdAt,
        })),
        recentActivity: recentLogs.map((log) => ({
          id: log.id,
          action: log.action,
          tenantId: log.tenantId,
          adminId: log.adminId,
          details: log.details,
          createdAt: log.createdAt,
        })),
      },
      timestamp: new Date().toISOString(),
    };
  }

  @Get('audit-logs')
  @ApiOperation({
    summary: 'Get audit logs',
    description: 'Retrieves audit logs for super admin actions with pagination',
  })
  async getAuditLogs(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('tenantId') tenantId?: string,
    @Query('action') action?: string,
  ) {
    const result = await this.auditLogService.findAll({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      tenantId,
      action,
    });

    return {
      success: true,
      data: result.logs,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
      timestamp: new Date().toISOString(),
    };
  }

  @Get('health')
  @ApiOperation({
    summary: 'Get platform health summary',
    description:
      'Checks health of all active tenants and returns overall platform health status',
  })
  async getHealth() {
    const stats = await this.tenantManagementService.getStatistics();
    const activeTenants = await this.tenantManagementService.findAll({
      limit: 100,
      status: 'active' as any,
    });

    const healthChecks = await Promise.all(
      activeTenants.tenants.map(async (tenant) => {
        const health = await this.tenantManagementService.checkDatabaseHealth(
          tenant.id,
        );
        return {
          tenantId: tenant.id,
          slug: tenant.slug,
          healthy: health.healthy,
          message: health.message,
        };
      }),
    );

    const healthyCount = healthChecks.filter((h) => h.healthy).length;
    const unhealthyCount = healthChecks.filter((h) => !h.healthy).length;

    return {
      success: true,
      data: {
        overall: unhealthyCount === 0 ? 'healthy' : 'degraded',
        statistics: stats,
        tenantsChecked: healthChecks.length,
        healthyTenants: healthyCount,
        unhealthyTenants: unhealthyCount,
        details: healthChecks,
      },
      timestamp: new Date().toISOString(),
    };
  }
}

// Alias for transition
export const DashboardController = ConsoleDashboardController;

