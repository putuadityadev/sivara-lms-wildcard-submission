import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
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
 */
@Injectable()
export class TenantManagementService {
  private readonly logger = new Logger(TenantManagementService.name);

  constructor(
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantDatabaseService: TenantDatabaseService,
  ) {}

  async findById(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID '${id}' not found`);
    }

    return tenant;
  }

  async findBySlug(slug: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { slug },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with slug '${slug}' not found`);
    }

    return tenant;
  }

  async findAll(query: TenantListQuery = {}): Promise<PaginatedTenantList> {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.tenantRepository.createQueryBuilder('tenant');

    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere(
        '(LOWER(tenant.name) LIKE :search OR LOWER(tenant.slug) LIKE :search OR LOWER(tenant.domain) LIKE :search)',
        { search: searchTerm },
      );
    }

    if (status) {
      queryBuilder.andWhere('tenant.status = :status', { status });
    }

    const sortColumn = `tenant.${sortBy}`;
    queryBuilder.orderBy(sortColumn, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [tenants, total] = await queryBuilder.getManyAndCount();
    const totalPages = Math.ceil(total / limit);

    return {
      tenants,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async update(id: string, input: UpdateTenantInput): Promise<Tenant> {
    const tenant = await this.findById(id);

    if (input.name !== undefined) tenant.name = input.name;
    if (input.adminEmail !== undefined) tenant.adminEmail = input.adminEmail;
    if (input.adminName !== undefined) tenant.adminName = input.adminName;

    return this.tenantRepository.save(tenant);
  }

  async activate(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);
    if (tenant.status === TenantStatus.ACTIVE) {
      throw new ConflictException(`Tenant '${tenant.slug}' is already active`);
    }
    tenant.status = TenantStatus.ACTIVE;
    const saved = await this.tenantRepository.save(tenant);
    this.logger.log(`Tenant '${tenant.slug}' activated`);
    return saved;
  }

  async deactivate(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);
    if (tenant.status === TenantStatus.INACTIVE) {
      throw new ConflictException(`Tenant '${tenant.slug}' is already inactive`);
    }
    tenant.status = TenantStatus.INACTIVE;
    const saved = await this.tenantRepository.save(tenant);
    this.logger.log(`Tenant '${tenant.slug}' deactivated`);
    return saved;
  }

  async suspend(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);
    if (tenant.status === TenantStatus.SUSPENDED) {
      throw new ConflictException(`Tenant '${tenant.slug}' is already suspended`);
    }
    tenant.status = TenantStatus.SUSPENDED;
    const saved = await this.tenantRepository.save(tenant);
    this.logger.log(`Tenant '${tenant.slug}' suspended`);
    return saved;
  }

  async toggleStatus(id: string): Promise<Tenant> {
    const tenant = await this.findById(id);
    if (tenant.status === TenantStatus.ACTIVE) {
      return this.deactivate(id);
    } else {
      return this.activate(id);
    }
  }

  async getStatistics(): Promise<TenantStatistics> {
    const [total, active, inactive, pending, suspended] = await Promise.all([
      this.tenantRepository.count(),
      this.tenantRepository.count({ where: { status: TenantStatus.ACTIVE } }),
      this.tenantRepository.count({ where: { status: TenantStatus.INACTIVE } }),
      this.tenantRepository.count({ where: { status: TenantStatus.PENDING } }),
      this.tenantRepository.count({ where: { status: TenantStatus.SUSPENDED } }),
    ]);

    return {
      total,
      active,
      inactive,
      pending,
      suspended,
    };
  }

  async checkDatabaseHealth(
    id: string,
  ): Promise<{ healthy: boolean; message: string }> {
    const tenant = await this.findById(id);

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

    try {
      const context = {
        tenantId: tenant.id,
        slug: tenant.slug,
        databaseName: tenant.databaseName,
        databaseHost: tenant.databaseHost,
        databasePort: tenant.databasePort,
        isConsole: false,
        isExtranet: false,
      };

      await this.tenantDatabaseService.getDataSource(context as any);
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
   * Retrieves all admin users for a specific tenant by connecting to its database
   */
  async getTenantAdmins(tenantId: string): Promise<any[]> {
    const tenant = await this.findById(tenantId);

    const context = {
      tenantId: tenant.id,
      slug: tenant.slug,
      databaseName: tenant.databaseName,
      databaseHost: tenant.databaseHost,
      databasePort: tenant.databasePort,
      isConsole: false,
      isExtranet: false,
    };

    try {
      const dataSource = await this.tenantDatabaseService.getDataSource(context as any);

      // Schema-aware column selection for users table
      const tableCheck = await dataSource.query(
        `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users'`,
      );
      const columnNames: string[] = tableCheck.map((c: any) => c.column_name);

      const nameCol = columnNames.includes('full_name')
        ? 'full_name'
        : columnNames.includes('fullName')
        ? '"fullName"'
        : 'name';
      const activeCol = columnNames.includes('is_active')
        ? 'is_active'
        : columnNames.includes('isActive')
        ? '"isActive"'
        : 'is_active';
      const createdCol = columnNames.includes('created_at')
        ? 'created_at'
        : columnNames.includes('createdAt')
        ? '"createdAt"'
        : 'created_at';

      const admins = await dataSource.query(
        `SELECT id, ${nameCol} as name, ${nameCol} as "fullName", email, role, ${activeCol} as "isActive", ${createdCol} as "createdAt"
         FROM users
         WHERE role = 'ADMIN'
         ORDER BY ${createdCol} ASC`,
      );
      return admins;
    } catch (error) {
      this.logger.error(`Failed to fetch admins for tenant ${tenant.slug}: ${(error as Error).message}`);
      throw new BadRequestException(`Unable to query tenant database: ${(error as Error).message}`);
    }
  }

  /**
   * Resets password for a tenant admin user
   */
  async resetTenantAdminPassword(
    tenantId: string,
    adminUserId: string,
    newPassword?: string,
  ): Promise<{ success: boolean; email: string; temporaryPassword: string }> {
    const tenant = await this.findById(tenantId);

    const generatedPassword = newPassword || this.generateTemporaryPassword();
    const hashedPassword = await bcrypt.hash(generatedPassword, 12);

    const context = {
      tenantId: tenant.id,
      slug: tenant.slug,
      databaseName: tenant.databaseName,
      databaseHost: tenant.databaseHost,
      databasePort: tenant.databasePort,
      isConsole: false,
      isExtranet: false,
    };

    try {
      const dataSource = await this.tenantDatabaseService.getDataSource(context as any);

      // Schema-aware column selection
      const tableCheck = await dataSource.query(
        `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users'`,
      );
      const columnNames: string[] = tableCheck.map((c: any) => c.column_name);

      const nameCol = columnNames.includes('full_name')
        ? 'full_name'
        : columnNames.includes('fullName')
        ? '"fullName"'
        : 'name';
      const updatedCol = columnNames.includes('updated_at')
        ? 'updated_at'
        : columnNames.includes('updatedAt')
        ? '"updatedAt"'
        : 'updated_at';

      // Verify user exists and is ADMIN
      const existingUser = await dataSource.query(
        `SELECT id, email, ${nameCol} as name, ${nameCol} as "fullName", role FROM users WHERE id = $1`,
        [adminUserId],
      );

      if (!existingUser || existingUser.length === 0) {
        throw new NotFoundException(`Admin user with ID '${adminUserId}' not found in tenant database`);
      }

      await dataSource.query(
        `UPDATE users SET password = $1, ${updatedCol} = NOW() WHERE id = $2`,
        [hashedPassword, adminUserId],
      );

      this.logger.log(`Password reset for admin ${existingUser[0].email} in tenant ${tenant.slug}`);

      return {
        success: true,
        email: existingUser[0].email,
        temporaryPassword: generatedPassword,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to reset password for tenant ${tenant.slug}: ${(error as Error).message}`);
      throw new BadRequestException(`Unable to update password in tenant database: ${(error as Error).message}`);
    }
  }

  private generateTemporaryPassword(): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%&*';

    let password = '';
    password += uppercase[crypto.randomInt(0, uppercase.length)];
    password += lowercase[crypto.randomInt(0, lowercase.length)];
    password += numbers[crypto.randomInt(0, numbers.length)];
    password += special[crypto.randomInt(0, special.length)];

    const allChars = uppercase + lowercase + numbers + special;
    for (let i = 4; i < 12; i++) {
      password += allChars[crypto.randomInt(0, allChars.length)];
    }

    return password
      .split('')
      .sort(() => Math.random() - 0.5)
      .join('');
  }
}

