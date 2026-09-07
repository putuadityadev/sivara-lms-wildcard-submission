import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { ExtranetGuard } from '../guards/extranet.guard';
import { TenantManagementService } from '../services/tenant-management.service';
import { TenantProvisioningService } from '../services/tenant-provisioning.service';
import { AuditLogService } from '../services/audit-log.service';
import { CreateTenantDto } from '../dto/create-tenant.dto';
import { UpdateTenantDto } from '../dto/update-tenant.dto';
import { TenantQueryDto } from '../dto/tenant-query.dto';
import {
  TenantResponseDto,
  TenantCreationResponseDto,
  PaginatedTenantResponseDto,
  TenantOperationResponseDto,
  TenantHealthResponseDto,
} from '../dto/tenant-response.dto';
import { CurrentAdmin } from '../decorators/current-admin.decorator';

/**
 * TenantManagementController handles CRUD operations for tenants
 *
 * Requirements: 4.1, 4.3, 4.4
 * - Create new tenants with database provisioning
 * - Update tenant information
 * - Activate/deactivate tenants
 * - Delete tenants
 */
@ApiTags('Tenant Management')
@ApiBearerAuth()
@Controller('extranet/tenants')
@UseGuards(ExtranetGuard)
export class TenantManagementController {
  constructor(
    private readonly tenantManagementService: TenantManagementService,
    private readonly tenantProvisioningService: TenantProvisioningService,
    private readonly auditLogService: AuditLogService,
  ) {}

  /**
   * Create a new tenant with database provisioning
   * Requirements: 4.1 - Create new tenant with database, migrations, and admin user
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new tenant',
    description:
      'Creates a new tenant with dedicated database, runs migrations, and creates default admin user',
  })
  @ApiBody({ type: CreateTenantDto })
  @ApiResponse({
    status: 201,
    description: 'Tenant created successfully',
    type: TenantCreationResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 409, description: 'Tenant slug already exists' })
  @ApiResponse({
    status: 500,
    description: 'Database creation or migration failed',
  })
  async createTenant(
    @Body() createTenantDto: CreateTenantDto,
    @CurrentAdmin() user: any,
  ): Promise<TenantCreationResponseDto> {
    const result = await this.tenantProvisioningService.provisionTenant(
      createTenantDto,
      user.sub,
    );

    // Log the tenant creation
    await this.auditLogService.logTenantCreated(
      result.tenant.id,
      user.sub,
      result.tenant.slug,
    );

    return new TenantCreationResponseDto(
      result.tenant,
      result.adminCredentials,
    );
  }

  /**
   * Get all tenants with pagination and filtering
   * Requirements: 8.1, 8.4 - Display tenant list with search and filter
   */
  @Get()
  @ApiOperation({
    summary: 'Get all tenants',
    description:
      'Retrieves a paginated list of tenants with optional search and filter',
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
  async getAllTenants(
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
   * Get a tenant by ID
   * Requirements: 8.3 - Show detailed tenant information
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get tenant by ID',
    description: 'Retrieves detailed information about a specific tenant',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Tenant retrieved successfully',
    type: TenantResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async getTenantById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TenantResponseDto> {
    const tenant = await this.tenantManagementService.findById(id);
    return new TenantResponseDto(tenant);
  }

  /**
   * Update a tenant
   * Requirements: 4.3 - Tenant CRUD operations
   */
  @Put(':id')
  @ApiOperation({
    summary: 'Update tenant',
    description: 'Updates tenant information (name, admin email, admin name)',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiBody({ type: UpdateTenantDto })
  @ApiResponse({
    status: 200,
    description: 'Tenant updated successfully',
    type: TenantOperationResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async updateTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTenantDto: UpdateTenantDto,
    @CurrentAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const tenant = await this.tenantManagementService.update(
      id,
      updateTenantDto,
    );

    // Log the update
    await this.auditLogService.logTenantUpdated(id, user.sub, updateTenantDto);

    return new TenantOperationResponseDto(
      'Tenant updated successfully',
      tenant,
    );
  }

  /**
   * Activate a tenant
   * Requirements: 4.4 - Reactivate tenant and allow requests
   */
  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Activate tenant',
    description: 'Activates a tenant, allowing requests to their domain',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Tenant activated successfully',
    type: TenantOperationResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  @ApiResponse({ status: 409, description: 'Tenant is already active' })
  async activateTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    // Get current status before activation
    const currentTenant = await this.tenantManagementService.findById(id);
    const previousStatus = currentTenant.status;

    const tenant = await this.tenantManagementService.activate(id);

    // Log the activation
    await this.auditLogService.logTenantActivated(id, user.sub, previousStatus);

    return new TenantOperationResponseDto(
      'Tenant activated successfully',
      tenant,
    );
  }

  /**
   * Deactivate a tenant
   * Requirements: 4.3 - Deactivate tenant and reject all requests
   */
  @Post(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate tenant',
    description: 'Deactivates a tenant, rejecting all requests to their domain',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Tenant deactivated successfully',
    type: TenantOperationResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  @ApiResponse({ status: 409, description: 'Tenant is already inactive' })
  async deactivateTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const tenant = await this.tenantManagementService.deactivate(id);

    // Log the deactivation
    await this.auditLogService.logTenantDeactivated(id, user.sub);

    return new TenantOperationResponseDto(
      'Tenant deactivated successfully',
      tenant,
    );
  }

  /**
   * Suspend a tenant
   * Requirements: 4.3 - Tenant status management
   */
  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Suspend tenant',
    description: 'Suspends a tenant, rejecting all requests to their domain',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Tenant suspended successfully',
    type: TenantOperationResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  @ApiResponse({ status: 409, description: 'Tenant is already suspended' })
  async suspendTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const tenant = await this.tenantManagementService.suspend(id);

    // Log the suspension
    await this.auditLogService.logTenantSuspended(id, user.sub);

    return new TenantOperationResponseDto(
      'Tenant suspended successfully',
      tenant,
    );
  }

  /**
   * Toggle tenant status
   * Requirements: 4.3, 4.4 - Toggle tenant status between active and inactive
   */
  @Post(':id/toggle-status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Toggle tenant status',
    description: 'Toggles tenant status between active and inactive',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Tenant status toggled successfully',
    type: TenantOperationResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async toggleTenantStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    // Get current status before toggle
    const currentTenant = await this.tenantManagementService.findById(id);
    const previousStatus = currentTenant.status;

    const tenant = await this.tenantManagementService.toggleStatus(id);

    // Log the appropriate action based on new status
    if (tenant.status === 'active') {
      await this.auditLogService.logTenantActivated(
        id,
        user.sub,
        previousStatus,
      );
    } else {
      await this.auditLogService.logTenantDeactivated(id, user.sub);
    }

    return new TenantOperationResponseDto(
      `Tenant ${tenant.status === 'active' ? 'activated' : 'deactivated'} successfully`,
      tenant,
    );
  }

  /**
   * Check tenant database health
   * Requirements: 8.3, 8.5 - Show database connection status
   */
  @Get(':id/health')
  @ApiOperation({
    summary: 'Check tenant health',
    description: 'Checks the database connection health for a specific tenant',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Health check completed',
    type: TenantHealthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async checkTenantHealth(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TenantHealthResponseDto> {
    const tenant = await this.tenantManagementService.findById(id);
    const health = await this.tenantManagementService.checkDatabaseHealth(id);

    return new TenantHealthResponseDto(
      tenant.id,
      tenant.slug,
      health.healthy,
      health.message,
      tenant.status,
    );
  }

  /**
   * Delete a tenant
   * Requirements: 3.5 - Archive tenant database before removal
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete tenant',
    description: 'Deletes a tenant and archives their database',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Tenant deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - SUPER_ADMIN role required',
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async deleteTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin() user: any,
  ): Promise<{ success: boolean; message: string; timestamp: string }> {
    // Get tenant info before deletion for logging
    const tenant = await this.tenantManagementService.findById(id);
    const tenantSlug = tenant.slug;

    await this.tenantProvisioningService.deleteTenant(id, true);

    // Log the deletion
    await this.auditLogService.logTenantDeleted(id, user.sub, tenantSlug, true);

    return {
      success: true,
      message: 'Tenant deleted successfully',
      timestamp: new Date().toISOString(),
    };
  }
}
