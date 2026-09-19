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
      'sivara_tenant_';
    this.bcryptSaltRounds =
      this.configService.get<number>('BCRYPT_SALT_ROUNDS') || 12;
  }

  /**
   * Provisions a new tenant with complete database setup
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
      if (tenantDataSource?.isInitialized) {
        await tenantDataSource.destroy();
      }
      await queryRunner.release();
    }
  }

  private validateSlug(slug: string): void {
    if (slug.length < 3) {
      throw new ConflictException(
        'Tenant slug must be at least 3 characters long',
      );
    }

    if (slug.length > 50) {
      throw new ConflictException('Tenant slug must not exceed 50 characters');
    }

    const urlSafePattern = /^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/;
    if (!urlSafePattern.test(slug)) {
      throw new ConflictException(
        'Tenant slug must be URL-safe: lowercase letters, numbers, and hyphens only. ' +
          'Must start and end with a letter or number.',
      );
    }

    const reservedSlugs = [
      'console',
      'extranet',
      'admin',
      'api',
      'www',
      'app',
      'mail',
      'ftp',
      'localhost',
    ];
    if (reservedSlugs.includes(slug.toLowerCase())) {
      throw new ConflictException(
        `Tenant slug '${slug}' is reserved and cannot be used`,
      );
    }
  }

  private async checkSlugUniqueness(slug: string): Promise<void> {
    const existingTenant = await this.tenantRepository.findOne({
      where: { slug },
    });

    if (existingTenant) {
      throw new ConflictException(`Tenant with slug '${slug}' already exists`);
    }
  }

  private async createDatabase(databaseName: string): Promise<void> {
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

      if (result.length > 0) {
        this.logger.warn(
          `Database ${databaseName} already exists, skipping creation`,
        );
        return;
      }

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

  private async runMigrations(
    databaseName: string,
    databaseHost: string,
    databasePort: number,
  ): Promise<DataSource> {
    const migrationsPath = path.join(__dirname, '../../database/migrations');

    let migrationFiles: string[] = [];
    try {
      if (fs.existsSync(migrationsPath)) {
        migrationFiles = fs
          .readdirSync(migrationsPath)
          .filter(
            (file) =>
              !file.endsWith('.d.ts') &&
              !file.endsWith('.map') &&
              (file.endsWith('.ts') || file.endsWith('.js')),
          )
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
      migrationsTransactionMode: 'each',
      synchronize: false,
      logging: this.configService.get<string>('NODE_ENV') !== 'production',
    };

    const tenantDataSource = new DataSource(dataSourceOptions);

    try {
      await tenantDataSource.initialize();
      this.logger.log(`Connected to tenant database: ${databaseName}`);

      const migrations = await tenantDataSource.runMigrations({
        transaction: 'each',
      });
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

  private async createDefaultAdminUser(
    dataSource: DataSource,
    email: string,
    fullName: string,
    password: string,
  ): Promise<void> {
    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '12',
    );
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const idNumber = `ADMIN-${Date.now()}`;

    // Schema-aware table selection (users vs legacy user)
    const tableCheck = await dataSource.query(
      `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users'`,
    );
    const tableName = tableCheck.length > 0 ? 'users' : 'user';
    const nameCol = tableCheck.length > 0 ? 'full_name' : 'fullName';
    const idNumCol = tableCheck.length > 0 ? 'id_number' : 'IDNumber';
    const createdCol = tableCheck.length > 0 ? 'created_at' : 'createdAt';
    const updatedCol = tableCheck.length > 0 ? 'updated_at' : 'updatedAt';

    await dataSource.query(
      `INSERT INTO "${tableName}" ("${nameCol}", "email", "password", "role", "${idNumCol}", "${createdCol}", "${updatedCol}")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [fullName, email, hashedPassword, 'ADMIN', idNumber],
    );

    this.logger.log(`Created default admin user: ${email} in table ${tableName}`);
  }

  private generateTemporaryPassword(): string {
    const chars =
      'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  private async cleanupFailedProvisioning(
    databaseName: string,
    tenantDataSource: DataSource | null,
  ): Promise<void> {
    this.logger.log(
      `Cleaning up failed provisioning for database: ${databaseName}`,
    );

    if (tenantDataSource?.isInitialized) {
      try {
        await tenantDataSource.destroy();
      } catch (error) {
        this.logger.warn(`Failed to close tenant data source: ${error}`);
      }
    }

    await this.dropDatabase(databaseName);
  }

  async dropDatabase(databaseName: string): Promise<void> {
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

      await adminDataSource.query(
        `SELECT pg_terminate_backend(pg_stat_activity.pid)
         FROM pg_stat_activity
         WHERE pg_stat_activity.datname = $1
         AND pid <> pg_backend_pid()`,
        [databaseName],
      );

      await adminDataSource.query(`DROP DATABASE IF EXISTS "${databaseName}"`);
      this.logger.log(`Dropped database: ${databaseName}`);
    } catch (error) {
      this.logger.error(`Failed to drop database ${databaseName}:`, error);
      throw new InternalServerErrorException(
        `Failed to drop database: ${(error as Error).message}`,
      );
    } finally {
      if (adminDataSource.isInitialized) {
        await adminDataSource.destroy();
      }
    }
  }

  async deleteTenant(id: string, archiveDatabase: boolean = true): Promise<void> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });
    if (!tenant) return;

    if (archiveDatabase) {
      await this.archiveDatabase(tenant.databaseName);
    } else {
      await this.dropDatabase(tenant.databaseName);
    }

    await this.tenantRepository.delete(id);
    this.logger.log(`Tenant ${tenant.slug} deleted from central database`);
  }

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

      await adminDataSource.query(
        `SELECT pg_terminate_backend(pg_stat_activity.pid)
         FROM pg_stat_activity
         WHERE pg_stat_activity.datname = $1
         AND pid <> pg_backend_pid()`,
        [databaseName],
      );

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

