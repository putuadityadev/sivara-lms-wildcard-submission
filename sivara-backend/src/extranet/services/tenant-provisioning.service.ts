import {
  Injectable,
  Logger,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as path from 'path';
import * as fs from 'fs';
import { Tenant, TenantStatus } from '../entities/tenant.entity';
import { TenantEntities } from '../../app.module';

/**
 * Input data for creating a new tenant
 */
export interface CreateTenantInput {
  name: string;
  slug: string;
  adminEmail: string;
  adminName: string;
  adminPassword?: string;
  databaseHost?: string;
  databasePort?: number;
}

/**
 * Result of tenant provisioning
 */
export interface ProvisioningResult {
  tenant: Tenant;
  adminCredentials: {
    email: string;
    temporaryPassword: string;
  };
}

/**
 * TenantProvisioningService handles the complete lifecycle of tenant creation
 *
 * Requirements: 3.1, 3.2, 4.1
 * - Creates dedicated PostgreSQL database for each tenant
 * - Runs all migrations on new tenant database
 * - Creates default admin user for the tenant
 * - Validates tenant slug uniqueness and URL-safety
 */
@Injectable()
export class TenantProvisioningService {
  private readonly logger = new Logger(TenantProvisioningService.name);
  private readonly dbPrefix: string;
  private readonly bcryptSaltRounds: number;

  constructor(
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    @InjectDataSource('central')
    private readonly centralDataSource: DataSource,
    private readonly configService: ConfigService,
  ) {
    this.dbPrefix =
      this.configService.get<string>('DEFAULT_TENANT_DB_PREFIX') ||
      'sevira_tenant_';
    this.bcryptSaltRounds =
      this.configService.get<number>('BCRYPT_SALT_ROUNDS') || 12;
  }

  /**
   * Provisions a new tenant with complete database setup
   *
   * Requirements: 4.1
   * - Validates tenant slug is unique and URL-safe
   * - Creates tenant record with status 'pending'
   * - Creates new PostgreSQL database
   * - Runs all migrations
   * - Creates default admin user
   * - Updates status to 'active'
   *
   * @param dto - Tenant creation data
   * @param adminId - ID of the super admin performing the action
   * @returns ProvisioningResult with tenant and admin credentials
   */
  async provisionTenant(
    dto: CreateTenantInput,
    adminId: string,
  ): Promise<ProvisioningResult> {
    this.logger.log(`Starting tenant provisioning for: ${dto.slug}`);

    // Step 1: Validate slug
    this.validateSlug(dto.slug);

    // Step 2: Check for existing tenant
    await this.checkSlugUniqueness(dto.slug);

    // Generate database name and domain
    const databaseName = `${this.dbPrefix}${dto.slug}`;
    const domain = `${dto.slug}.localhost`;
    const databaseHost =
      dto.databaseHost ||
      this.configService.get<string>('DB_HOST') ||
      'localhost';
    const databasePort =
      dto.databasePort || this.configService.get<number>('DB_PORT') || 5432;

    // Generate temporary password if not provided
    const temporaryPassword =
      dto.adminPassword || this.generateTemporaryPassword();

    // Use QueryRunner for transaction support
    const queryRunner = this.centralDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let tenant: Tenant | null = null;
    let tenantDataSource: DataSource | null = null;

    try {
      // Step 3: Create tenant record with status 'pending'
      tenant = this.tenantRepository.create({
        name: dto.name,
        slug: dto.slug,
        domain,
        databaseName,
        databaseHost,
        databasePort,
        status: TenantStatus.PENDING,
        adminEmail: dto.adminEmail,
        adminName: dto.adminName,
      });

      tenant = await queryRunner.manager.save(tenant);
      this.logger.log(`Created tenant record with ID: ${tenant.id}`);

      // Step 4: Create PostgreSQL database
      await this.createDatabase(databaseName);
      this.logger.log(`Created database: ${databaseName}`);

      // Step 5: Run migrations on new database
      tenantDataSource = await this.runMigrations(
        databaseName,
        databaseHost,
        databasePort,
      );
      this.logger.log(`Migrations completed for: ${databaseName}`);

      // Step 6: Create default admin user
      await this.createDefaultAdminUser(
        tenantDataSource,
        dto.adminEmail,
        dto.adminName,
        temporaryPassword,
      );
      this.logger.log(`Created default admin user: ${dto.adminEmail}`);

      // Step 7: Update tenant status to 'active'
      tenant.status = TenantStatus.ACTIVE;
      tenant = await queryRunner.manager.save(tenant);
      this.logger.log(`Tenant ${dto.slug} is now active`);

      // Commit transaction
      await queryRunner.commitTransaction();

      return {
        tenant,
        adminCredentials: {
          email: dto.adminEmail,
          temporaryPassword,
        },
      };
    } catch (error) {
      this.logger.error(`Tenant provisioning failed for ${dto.slug}:`, error);

      // Rollback transaction
      await queryRunner.rollbackTransaction();

      // Clean up partial resources
      await this.cleanupFailedProvisioning(databaseName, tenantDataSource);

      throw error;
    } finally {
      // Close tenant data source if it was created
      if (tenantDataSource?.isInitialized) {
        await tenantDataSource.destroy();
      }

      // Release query runner
      await queryRunner.release();
    }
  }

  /**
   * Validates that the slug is URL-safe and follows naming conventions
   *
   * @param slug - The tenant slug to validate
   * @throws ConflictException if slug is invalid
   */
  private validateSlug(slug: string): void {
    // Check minimum length
    if (slug.length < 3) {
      throw new ConflictException(
        'Tenant slug must be at least 3 characters long',
      );
    }

    // Check maximum length
    if (slug.length > 50) {
      throw new ConflictException('Tenant slug must not exceed 50 characters');
    }

    // Check URL-safe pattern (lowercase letters, numbers, hyphens)
    const urlSafePattern = /^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/;
    if (!urlSafePattern.test(slug)) {
      throw new ConflictException(
        'Tenant slug must be URL-safe: lowercase letters, numbers, and hyphens only. ' +
          'Must start and end with a letter or number.',
      );
    }

    // Check for reserved slugs
    const reservedSlugs = [
      'extranet',
      'admin',
      'api',
      'www',
      'app',
      'mail',
      'ftp',
      'localhost',
    ];
    if (reservedSlugs.includes(slug)) {
      throw new ConflictException(
        `Tenant slug '${slug}' is reserved and cannot be used`,
      );
    }
  }

  /**
   * Checks if a tenant with the given slug already exists
   *
   * @param slug - The tenant slug to check
   * @throws ConflictException if slug already exists
   */
  private async checkSlugUniqueness(slug: string): Promise<void> {
    const existingTenant = await this.tenantRepository.findOne({
      where: { slug },
    });

    if (existingTenant) {
      throw new ConflictException(`Tenant with slug '${slug}' already exists`);
    }
  }

  /**
   * Creates a new PostgreSQL database for the tenant
   *
   * Requirements: 3.1 - Create dedicated PostgreSQL database for each tenant
   *
   * @param databaseName - Name of the database to create
   */
  private async createDatabase(databaseName: string): Promise<void> {
    // Connect to postgres database to create new database
    const adminDataSource = new DataSource({
      type: 'postgres',
      host: this.configService.get<string>('DB_HOST') || 'localhost',
      port: this.configService.get<number>('DB_PORT') || 5432,
      username: this.configService.get<string>('DB_USERNAME') || 'postgres',
      password: this.configService.get<string>('DB_PASSWORD') || 'password',
      database: 'postgres', // Connect to default postgres database
    });

    try {
      await adminDataSource.initialize();

      // Check if database already exists
      const result = await adminDataSource.query(
        `SELECT 1 FROM pg_database WHERE datname = $1`,
        [databaseName],
      );

      if (result.length > 0) {
        this.logger.warn(
          `Database ${databaseName} already exists, skipping creation`,
        );
        return;
      }

      // Create the database
      await adminDataSource.query(`CREATE DATABASE "${databaseName}"`);
      this.logger.log(`Database ${databaseName} created successfully`);
    } catch (error) {
      this.logger.error(`Failed to create database ${databaseName}:`, error);
      throw new InternalServerErrorException(
        `Failed to create tenant database: ${(error as Error).message}`,
      );
    } finally {
      if (adminDataSource.isInitialized) {
        await adminDataSource.destroy();
      }
    }
  }

  /**
   * Runs all tenant migrations on the new database
   *
   * Requirements: 3.2 - Tenant database contains all existing LMS entities
   *
   * @param databaseName - Name of the tenant database
   * @param databaseHost - Database host
   * @param databasePort - Database port
   * @returns DataSource connected to the tenant database
   */
  private async runMigrations(
    databaseName: string,
    databaseHost: string,
    databasePort: number,
  ): Promise<DataSource> {
    const migrationsPath = path.join(__dirname, '../../database/migrations');

    // Get migration files
    let migrationFiles: string[] = [];
    try {
      if (fs.existsSync(migrationsPath)) {
        migrationFiles = fs
          .readdirSync(migrationsPath)
          .filter((file) => file.endsWith('.ts') || file.endsWith('.js'))
          .map((file) => path.join(migrationsPath, file));
      }
    } catch (error) {
      this.logger.warn(`Could not read migrations directory: ${error}`);
    }

    const dataSourceOptions: DataSourceOptions = {
      type: 'postgres',
      host: databaseHost,
      port: databasePort,
      username: this.configService.get<string>('DB_USERNAME') || 'postgres',
      password: this.configService.get<string>('DB_PASSWORD') || 'password',
      database: databaseName,
      entities: TenantEntities,
      migrations: migrationFiles,
      synchronize: false,
      logging: this.configService.get<string>('NODE_ENV') !== 'production',
    };

    const tenantDataSource = new DataSource(dataSourceOptions);

    try {
      await tenantDataSource.initialize();
      this.logger.log(`Connected to tenant database: ${databaseName}`);

      // Run migrations
      const migrations = await tenantDataSource.runMigrations();
      this.logger.log(`Ran ${migrations.length} migrations on ${databaseName}`);

      return tenantDataSource;
    } catch (error) {
      this.logger.error(`Failed to run migrations on ${databaseName}:`, error);

      if (tenantDataSource.isInitialized) {
        await tenantDataSource.destroy();
      }

      throw new InternalServerErrorException(
        `Failed to run migrations: ${(error as Error).message}`,
      );
    }
  }

  /**
   * Creates the default admin user for the tenant
   *
   * Requirements: 4.1 - Create default admin user for the tenant
   *
   * @param dataSource - DataSource connected to tenant database
   * @param email - Admin email
   * @param fullName - Admin full name
   * @param password - Admin password (will be hashed)
   */
  private async createDefaultAdminUser(
    dataSource: DataSource,
    email: string,
    fullName: string,
    password: string,
  ): Promise<void> {
    // Use bcrypt.genSalt() to generate proper salt
    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '12',
    );
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate a unique ID number for the admin
    const idNumber = `ADMIN-${Date.now()}`;

    await dataSource.query(
      `INSERT INTO "user" ("fullName", "email", "password", "role", "IDNumber", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [fullName, email, hashedPassword, 'ADMIN', idNumber],
    );

    this.logger.log(`Created default admin user: ${email}`);
  }

  /**
   * Generates a secure temporary password
   *
   * @returns A random temporary password
   */
  private generateTemporaryPassword(): string {
    const chars =
      'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  /**
   * Cleans up resources after a failed provisioning attempt
   *
   * Requirements: 4.2 - Rollback tenant record if DB creation fails
   *
   * @param databaseName - Name of the database to drop
   * @param tenantDataSource - DataSource to close
   */
  private async cleanupFailedProvisioning(
    databaseName: string,
    tenantDataSource: DataSource | null,
  ): Promise<void> {
    this.logger.log(
      `Cleaning up failed provisioning for database: ${databaseName}`,
    );

    // Close tenant data source if open
    if (tenantDataSource?.isInitialized) {
      try {
        await tenantDataSource.destroy();
      } catch (error) {
        this.logger.warn(`Failed to close tenant data source: ${error}`);
      }
    }

    // Drop the database if it was created
    await this.dropDatabase(databaseName);
  }

  /**
   * Drops a tenant database
   *
   * @param databaseName - Name of the database to drop
   */
  private async dropDatabase(databaseName: string): Promise<void> {
    const adminDataSource = new DataSource({
      type: 'postgres',
      host: this.configService.get<string>('DB_HOST') || 'localhost',
      port: this.configService.get<number>('DB_PORT') || 5432,
      username: this.configService.get<string>('DB_USERNAME') || 'postgres',
      password: this.configService.get<string>('DB_PASSWORD') || 'password',
      database: 'postgres',
    });

    try {
      await adminDataSource.initialize();

      // Terminate existing connections to the database
      await adminDataSource.query(
        `SELECT pg_terminate_backend(pg_stat_activity.pid)
         FROM pg_stat_activity
         WHERE pg_stat_activity.datname = $1
         AND pid <> pg_backend_pid()`,
        [databaseName],
      );

      // Drop the database
      await adminDataSource.query(`DROP DATABASE IF EXISTS "${databaseName}"`);
      this.logger.log(`Dropped database: ${databaseName}`);
    } catch (error) {
      this.logger.error(`Failed to drop database ${databaseName}:`, error);
    } finally {
      if (adminDataSource.isInitialized) {
        await adminDataSource.destroy();
      }
    }
  }

  /**
   * Checks if a database exists
   *
   * @param databaseName - Name of the database to check
   * @returns true if database exists
   */
  async databaseExists(databaseName: string): Promise<boolean> {
    const adminDataSource = new DataSource({
      type: 'postgres',
      host: this.configService.get<string>('DB_HOST') || 'localhost',
      port: this.configService.get<number>('DB_PORT') || 5432,
      username: this.configService.get<string>('DB_USERNAME') || 'postgres',
      password: this.configService.get<string>('DB_PASSWORD') || 'password',
      database: 'postgres',
    });

    try {
      await adminDataSource.initialize();
      const result = await adminDataSource.query(
        `SELECT 1 FROM pg_database WHERE datname = $1`,
        [databaseName],
      );
      return result.length > 0;
    } finally {
      if (adminDataSource.isInitialized) {
        await adminDataSource.destroy();
      }
    }
  }

  /**
   * Deletes a tenant and optionally archives its database
   *
   * Requirements: 3.5 - Archive tenant database before removal
   *
   * @param tenantId - ID of the tenant to delete
   * @param archiveDatabase - Whether to archive the database before deletion
   */
  async deleteTenant(
    tenantId: string,
    archiveDatabase: boolean = true,
  ): Promise<void> {
    const tenant = await this.tenantRepository.findOne({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new ConflictException(`Tenant with ID '${tenantId}' not found`);
    }

    this.logger.log(`Deleting tenant: ${tenant.slug}`);

    if (archiveDatabase) {
      // Archive database by renaming it
      await this.archiveDatabase(tenant.databaseName);
    } else {
      // Drop the database
      await this.dropDatabase(tenant.databaseName);
    }

    // Delete tenant record
    await this.tenantRepository.remove(tenant);
    this.logger.log(`Tenant ${tenant.slug} deleted successfully`);
  }

  /**
   * Archives a tenant database by renaming it
   *
   * @param databaseName - Name of the database to archive
   */
  private async archiveDatabase(databaseName: string): Promise<void> {
    const archiveName = `${databaseName}_archived_${Date.now()}`;

    const adminDataSource = new DataSource({
      type: 'postgres',
      host: this.configService.get<string>('DB_HOST') || 'localhost',
      port: this.configService.get<number>('DB_PORT') || 5432,
      username: this.configService.get<string>('DB_USERNAME') || 'postgres',
      password: this.configService.get<string>('DB_PASSWORD') || 'password',
      database: 'postgres',
    });

    try {
      await adminDataSource.initialize();

      // Terminate existing connections
      await adminDataSource.query(
        `SELECT pg_terminate_backend(pg_stat_activity.pid)
         FROM pg_stat_activity
         WHERE pg_stat_activity.datname = $1
         AND pid <> pg_backend_pid()`,
        [databaseName],
      );

      // Rename database to archive it
      await adminDataSource.query(
        `ALTER DATABASE "${databaseName}" RENAME TO "${archiveName}"`,
      );

      this.logger.log(`Archived database ${databaseName} as ${archiveName}`);
    } catch (error) {
      this.logger.error(`Failed to archive database ${databaseName}:`, error);
      throw new InternalServerErrorException(
        `Failed to archive database: ${(error as Error).message}`,
      );
    } finally {
      if (adminDataSource.isInitialized) {
        await adminDataSource.destroy();
      }
    }
  }
}
