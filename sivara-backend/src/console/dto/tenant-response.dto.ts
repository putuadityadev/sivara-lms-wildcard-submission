import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Tenant, TenantStatus } from '../entities/tenant.entity';

/**
 * DTO for tenant response
 */
export class TenantResponseDto {
  @ApiProperty({ example: 'uuid-string' })
  id: string;

  @ApiProperty({ example: 'SMA Negeri 1 Jakarta' })
  name: string;

  @ApiProperty({ example: 'sman1-jakarta' })
  slug: string;

  @ApiProperty({ example: 'sman1-jakarta.localhost' })
  domain: string;

  @ApiProperty({ example: 'sivara_tenant_sman1-jakarta' })
  databaseName: string;

  @ApiProperty({ example: 'localhost' })
  databaseHost: string;

  @ApiProperty({ example: 5432 })
  databasePort: number;

  @ApiProperty({ enum: TenantStatus, example: TenantStatus.ACTIVE })
  status: TenantStatus;

  @ApiProperty({ example: 'admin@sman1jakarta.sch.id' })
  adminEmail: string;

  @ApiProperty({ example: 'Dr. Budi Santoso' })
  adminName: string;

  @ApiProperty({ example: '2026-01-16T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-01-16T00:00:00.000Z' })
  updatedAt: Date;

  constructor(tenant: Tenant) {
    this.id = tenant.id;
    this.name = tenant.name;
    this.slug = tenant.slug;
    this.domain = tenant.domain;
    this.databaseName = tenant.databaseName;
    this.databaseHost = tenant.databaseHost;
    this.databasePort = tenant.databasePort;
    this.status = tenant.status;
    this.adminEmail = tenant.adminEmail;
    this.adminName = tenant.adminName;
    this.createdAt = tenant.createdAt;
    this.updatedAt = tenant.updatedAt;
  }
}

/**
 * DTO for tenant creation response with admin credentials
 */
export class TenantCreationResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Tenant created successfully' })
  message: string;

  @ApiProperty({ type: TenantResponseDto })
  tenant: TenantResponseDto;

  @ApiProperty({
    description: 'Admin credentials for the new tenant',
    example: { email: 'admin@school.com', temporaryPassword: 'TempP@ss123' },
  })
  adminCredentials: {
    email: string;
    temporaryPassword: string;
  };

  @ApiProperty({ example: '2026-01-16T00:00:00.000Z' })
  timestamp: string;

  constructor(
    tenant: Tenant,
    adminCredentials: { email: string; temporaryPassword: string },
  ) {
    this.success = true;
    this.message = 'Tenant created successfully';
    this.tenant = new TenantResponseDto(tenant);
    this.adminCredentials = adminCredentials;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * DTO for paginated tenant list response
 */
export class PaginatedTenantResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ type: [TenantResponseDto] })
  tenants: TenantResponseDto[];

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 10 })
  totalPages: number;

  @ApiProperty({ example: '2026-01-16T00:00:00.000Z' })
  timestamp: string;

  constructor(
    tenants: Tenant[],
    total: number,
    page: number,
    limit: number,
    totalPages: number,
  ) {
    this.success = true;
    this.tenants = tenants.map((t) => new TenantResponseDto(t));
    this.total = total;
    this.page = page;
    this.limit = limit;
    this.totalPages = totalPages;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * DTO for tenant statistics response
 */
export class TenantStatisticsResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 85 })
  active: number;

  @ApiProperty({ example: 10 })
  inactive: number;

  @ApiProperty({ example: 3 })
  pending: number;

  @ApiProperty({ example: 2 })
  suspended: number;

  @ApiProperty({ example: '2026-01-16T00:00:00.000Z' })
  timestamp: string;

  constructor(stats: {
    total: number;
    active: number;
    inactive: number;
    pending: number;
    suspended: number;
  }) {
    this.success = true;
    this.total = stats.total;
    this.active = stats.active;
    this.inactive = stats.inactive;
    this.pending = stats.pending;
    this.suspended = stats.suspended;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * DTO for tenant health check response
 */
export class TenantHealthResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'uuid-string' })
  tenantId: string;

  @ApiProperty({ example: 'sman1-jakarta' })
  slug: string;

  @ApiProperty({ example: true })
  healthy: boolean;

  @ApiProperty({ example: 'Database connection is active' })
  message: string;

  @ApiProperty({ enum: TenantStatus, example: TenantStatus.ACTIVE })
  status: TenantStatus;

  @ApiProperty({ example: '2026-01-16T00:00:00.000Z' })
  timestamp: string;

  constructor(
    tenantId: string,
    slug: string,
    healthy: boolean,
    message: string,
    status: TenantStatus,
  ) {
    this.success = true;
    this.tenantId = tenantId;
    this.slug = slug;
    this.healthy = healthy;
    this.message = message;
    this.status = status;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * DTO for simple tenant operation response
 */
export class TenantOperationResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Tenant activated successfully' })
  message: string;

  @ApiProperty({ type: TenantResponseDto })
  tenant: TenantResponseDto;

  @ApiProperty({ example: '2026-01-16T00:00:00.000Z' })
  timestamp: string;

  constructor(message: string, tenant: Tenant) {
    this.success = true;
    this.message = message;
    this.tenant = new TenantResponseDto(tenant);
    this.timestamp = new Date().toISOString();
  }
}

