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
import { ConsoleGuard } from '../guards/console.guard';
import { TenantManagementService } from '../services/tenant-management.service';
import { TenantProvisioningService } from '../services/tenant-provisioning.service';
import { ConsoleAuditLogService } from '../services/console-audit-log.service';
import { CreateTenantDto } from '../dto/create-tenant.dto';
import { UpdateTenantDto } from '../dto/update-tenant.dto';
import { TenantQueryDto } from '../dto/tenant-query.dto';
import { ResetTenantAdminPasswordDto } from '../dto/reset-tenant-admin-password.dto';
import {
  TenantResponseDto,
  TenantCreationResponseDto,
  PaginatedTenantResponseDto,
  TenantOperationResponseDto,
  TenantHealthResponseDto,
} from '../dto/tenant-response.dto';
import { CurrentSuperAdmin } from '../decorators/current-super-admin.decorator';

@ApiTags('Tenant Management')
@ApiBearerAuth()
@Controller('api/console/tenants')
@UseGuards(ConsoleGuard)
export class TenantManagementController {
  constructor(
    private readonly tenantManagementService: TenantManagementService,
    private readonly tenantProvisioningService: TenantProvisioningService,
    private readonly auditLogService: ConsoleAuditLogService,
  ) {}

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
  async createTenant(
    @Body() createTenantDto: CreateTenantDto,
    @CurrentSuperAdmin() user: any,
  ): Promise<TenantCreationResponseDto> {
    const result = await this.tenantProvisioningService.provisionTenant(
      createTenantDto,
      user.sub,
    );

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
  async getTenantById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TenantResponseDto> {
    const tenant = await this.tenantManagementService.findById(id);
    return new TenantResponseDto(tenant);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update tenant',
    description: 'Updates tenant information (name, admin email, admin name)',
  })
  @ApiParam({ name: 'id', description: 'Tenant UUID', type: 'string' })
  @ApiBody({ type: UpdateTenantDto })
  async updateTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTenantDto: UpdateTenantDto,
    @CurrentSuperAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const tenant = await this.tenantManagementService.update(
      id,
      updateTenantDto,
    );

    await this.auditLogService.logTenantUpdated(id, user.sub, updateTenantDto);

    return new TenantOperationResponseDto(
      'Tenant updated successfully',
      tenant,
    );
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Activate tenant',
  })
  async activateTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentSuperAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const currentTenant = await this.tenantManagementService.findById(id);
    const previousStatus = currentTenant.status;

    const tenant = await this.tenantManagementService.activate(id);
    await this.auditLogService.logTenantActivated(id, user.sub, previousStatus);

    return new TenantOperationResponseDto(
      'Tenant activated successfully',
      tenant,
    );
  }

  @Post(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate tenant',
  })
  async deactivateTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentSuperAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const tenant = await this.tenantManagementService.deactivate(id);
    await this.auditLogService.logTenantDeactivated(id, user.sub);

    return new TenantOperationResponseDto(
      'Tenant deactivated successfully',
      tenant,
    );
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Suspend tenant',
  })
  async suspendTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentSuperAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const tenant = await this.tenantManagementService.suspend(id);
    await this.auditLogService.logTenantSuspended(id, user.sub);

    return new TenantOperationResponseDto(
      'Tenant suspended successfully',
      tenant,
    );
  }

  @Post(':id/toggle-status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Toggle tenant status',
  })
  async toggleTenantStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentSuperAdmin() user: any,
  ): Promise<TenantOperationResponseDto> {
    const currentTenant = await this.tenantManagementService.findById(id);
    const previousStatus = currentTenant.status;

    const tenant = await this.tenantManagementService.toggleStatus(id);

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

  @Get(':id/health')
  @ApiOperation({
    summary: 'Check tenant health',
    description: 'Checks the database connection health for a specific tenant',
  })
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

  @Get(':id/admins')
  @ApiOperation({
    summary: 'Get tenant admins',
    description: 'Retrieves admin users from the specific tenant database',
  })
  async getTenantAdmins(@Param('id', ParseUUIDPipe) id: string) {
    const admins = await this.tenantManagementService.getTenantAdmins(id);
    return {
      success: true,
      data: admins,
    };
  }

  @Post(':id/reset-admin-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reset tenant admin password',
    description:
      'Resets password for a school admin user directly in the tenant database',
  })
  async resetTenantAdminPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResetTenantAdminPasswordDto,
    @CurrentSuperAdmin() user: any,
  ) {
    const result = await this.tenantManagementService.resetTenantAdminPassword(
      id,
      dto.adminUserId,
      dto.newPassword,
    );

    await this.auditLogService.logTenantAdminPasswordReset(
      id,
      user.sub,
      result.email,
    );

    return {
      success: true,
      message: 'Admin password reset successfully',
      data: result,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete tenant',
    description: 'Deletes a tenant and archives their database',
  })
  async deleteTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentSuperAdmin() user: any,
  ): Promise<{ success: boolean; message: string; timestamp: string }> {
    const tenant = await this.tenantManagementService.findById(id);
    const tenantSlug = tenant.slug;

    await this.tenantProvisioningService.deleteTenant(id, true);
    await this.auditLogService.logTenantDeleted(id, user.sub, tenantSlug, true);

    return {
      success: true,
      message: 'Tenant deleted successfully',
      timestamp: new Date().toISOString(),
    };
  }
}

