import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { Tenant, TenantStatus } from '../entities/tenant.entity';
import { TenantDatabaseService } from '../../multi-tenant/services/tenant-database.service';

/**
 * Input data for updating a tenant
 */
export interface UpdateTenantInput {
  name?: string;
  adminEmail?: string;
  adminName?: string;
}

/**
 * Query parameters for tenant list
 */
export interface TenantListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: TenantStatus;
  sortBy?: 'name' | 'slug' | 'createdAt' | 'status';
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * Paginated tenant list response
 */
export interface PaginatedTenantList {
  tenants: Tenant[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Tenant statistics
 */
export interface TenantStatistics {
  total: number;
  active: number;
  inactive: number;
  pending: number;
  suspended: number;
}

/**
 * TenantManagementService handles CRUD operations and status management for tenants
 *
 * Requirements: 4.3, 4.4
 * - Provides tenant CRUD operations
 * - Implements status toggle (activate/deactivate)
 */
@Injectable()
export class TenantManagementService {
  private readonly logger = new Logger(TenantManagementService.name);

  constructor(
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantDatabaseService: TenantDatabaseService,
  ) {}

  /**
   * Retrieves a tenant by ID
   *
   * @param id - Tenant ID
   * @returns The tenant entity
   * @throws NotFoundException if tenant not found
   */
  async findById(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID '${id}' not found`);
    }

    return tenant;
  }

  /**
   * Retrieves a tenant by slug
   *
   * @param slug - Tenant slug
   * @returns The tenant entity
   * @throws NotFoundException if tenant not found
   */
  async findBySlug(slug: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { slug },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with slug '${slug}' not found`);
    }

    return tenant;
  }

  /**
   * Retrieves all tenants with pagination and filtering
   *
   * @param query - Query parameters for filtering and pagination
   * @returns Paginated list of tenants
   */
  async findAll(query: TenantListQuery = {}): Promise<PaginatedTenantList> {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const skip = (page - 1) * limit;

    // Build where conditions
    const where: FindOptionsWhere<Tenant>[] = [];

    if (search) {
      // Search in name, slug, and domain
      where.push(
        { name: Like(`%${search}%`) },
        { slug: Like(`%${search}%`) },
        { domain: Like(`%${search}%`) },
      );
    }

    // If status filter is provided, add it to each condition
    if (status) {
      if (where.length > 0) {
        where.forEach((condition) => {
          condition.status = status;
        });
      } else {
        where.push({ status });
      }
    }

    const [tenants, total] = await this.tenantRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      order: { [sortBy]: sortOrder },
      skip,
      take: limit,
    });

    return {
      tenants,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Updates a tenant's information
   *
   * @param id - Tenant ID
   * @param dto - Update data
   * @returns Updated tenant
   * @throws NotFoundException if tenant not found
   */
  async update(id: string, dto: UpdateTenantInput): Promise<Tenant> {
    const tenant = await this.findById(id);

    // Update fields if provided
    if (dto.name !== undefined) {
      tenant.name = dto.name;
    }
    if (dto.adminEmail !== undefined) {
      tenant.adminEmail = dto.adminEmail;
    }
    if (dto.adminName !== undefined) {
      tenant.adminName = dto.adminName;
    }

    const updatedTenant = await this.tenantRepository.save(tenant);
    this.logger.log(`Updated tenant: ${tenant.slug}`);

    return updatedTenant;
  }

  /**
   * Activates a tenant
   *
   * Requirements: 4.4 - Reactivate tenant and allow requests
   *
   * @param id - Tenant ID
   * @returns Updated tenant
   * @throws NotFoundException if tenant not found
   * @throws ConflictException if tenant is already active
   */
  async activate(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);

    if (tenant.status === TenantStatus.ACTIVE) {
      throw new ConflictException(`Tenant '${tenant.slug}' is already active`);
    }

    tenant.status = TenantStatus.ACTIVE;
    const updatedTenant = await this.tenantRepository.save(tenant);

    this.logger.log(`Activated tenant: ${tenant.slug}`);
    return updatedTenant;
  }

  /**
   * Deactivates a tenant
   *
   * Requirements: 4.3 - Deactivate tenant and reject all requests
   *
   * @param id - Tenant ID
   * @returns Updated tenant
   * @throws NotFoundException if tenant not found
   * @throws ConflictException if tenant is already inactive
   */
  async deactivate(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);

    if (tenant.status === TenantStatus.INACTIVE) {
      throw new ConflictException(
        `Tenant '${tenant.slug}' is already inactive`,
      );
    }

    tenant.status = TenantStatus.INACTIVE;
    const updatedTenant = await this.tenantRepository.save(tenant);

    // Close database connection for inactive tenant
    await this.tenantDatabaseService.closeConnection(tenant.slug);

    this.logger.log(`Deactivated tenant: ${tenant.slug}`);
    return updatedTenant;
  }

  /**
   * Suspends a tenant
   *
   * @param id - Tenant ID
   * @returns Updated tenant
   * @throws NotFoundException if tenant not found
   * @throws ConflictException if tenant is already suspended
   */
  async suspend(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);

    if (tenant.status === TenantStatus.SUSPENDED) {
      throw new ConflictException(
        `Tenant '${tenant.slug}' is already suspended`,
      );
    }

    tenant.status = TenantStatus.SUSPENDED;
    const updatedTenant = await this.tenantRepository.save(tenant);

    // Close database connection for suspended tenant
    await this.tenantDatabaseService.closeConnection(tenant.slug);

    this.logger.log(`Suspended tenant: ${tenant.slug}`);
    return updatedTenant;
  }

  /**
   * Toggles tenant status between active and inactive
   *
   * Requirements: 4.3, 4.4 - Toggle tenant status
   *
   * @param id - Tenant ID
   * @returns Updated tenant
   * @throws NotFoundException if tenant not found
   */
  async toggleStatus(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);

    if (tenant.status === TenantStatus.ACTIVE) {
      return this.deactivate(id);
    } else if (
      tenant.status === TenantStatus.INACTIVE ||
      tenant.status === TenantStatus.PENDING
    ) {
      return this.activate(id);
    } else {
      // For suspended tenants, activate them
      return this.activate(id);
    }
  }

  /**
   * Gets tenant statistics
   *
   * @returns Statistics about all tenants
   */
  async getStatistics(): Promise<TenantStatistics> {
    const [total, active, inactive, pending, suspended] = await Promise.all([
      this.tenantRepository.count(),
      this.tenantRepository.count({ where: { status: TenantStatus.ACTIVE } }),
      this.tenantRepository.count({ where: { status: TenantStatus.INACTIVE } }),
      this.tenantRepository.count({ where: { status: TenantStatus.PENDING } }),
      this.tenantRepository.count({
        where: { status: TenantStatus.SUSPENDED },
      }),
    ]);

    return {
      total,
      active,
      inactive,
      pending,
      suspended,
    };
  }

  /**
   * Checks database connection health for a tenant
   *
   * @param id - Tenant ID
   * @returns Connection health status
   */
  async checkDatabaseHealth(
    id: string,
  ): Promise<{ healthy: boolean; message: string }> {
    const tenant = await this.findById(id);

    // Check if connection exists in pool
    const hasConnection = this.tenantDatabaseService.hasConnection(tenant.slug);

    if (tenant.status !== TenantStatus.ACTIVE) {
      return {
        healthy: false,
        message: `Tenant is ${tenant.status}`,
      };
    }

    if (hasConnection) {
      return {
        healthy: true,
        message: 'Database connection is active',
      };
    }

    // Try to establish connection
    try {
      const context = {
        tenantId: tenant.id,
        slug: tenant.slug,
        databaseName: tenant.databaseName,
        databaseHost: tenant.databaseHost,
        databasePort: tenant.databasePort,
        isExtranet: false,
      };

      await this.tenantDatabaseService.getDataSource(context);
      return {
        healthy: true,
        message: 'Database connection established successfully',
      };
    } catch (error) {
      return {
        healthy: false,
        message: `Connection failed: ${(error as Error).message}`,
      };
    }
  }

  /**
   * Gets all active tenant slugs
   *
   * @returns Array of active tenant slugs
   */
  async getActiveTenantSlugs(): Promise<string[]> {
    const tenants = await this.tenantRepository.find({
      where: { status: TenantStatus.ACTIVE },
      select: ['slug'],
    });

    return tenants.map((t) => t.slug);
  }

  /**
   * Gets all inactive tenant slugs
   *
   * @returns Array of inactive tenant slugs
   */
  async getInactiveTenantSlugs(): Promise<string[]> {
    const tenants = await this.tenantRepository.find({
      where: [
        { status: TenantStatus.INACTIVE },
        { status: TenantStatus.SUSPENDED },
      ],
      select: ['slug'],
    });

    return tenants.map((t) => t.slug);
  }
}
