import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { ITenantContext } from '../interfaces/tenant-context.interface';
import { TenantEntities } from '../../app.module';
import {
  DatabaseConnectionException,
  DatabaseConnectionTimeoutException,
  DatabaseAuthenticationException,
} from '../filters/database-connection.filter';

/**
 * Connection pool entry with metadata
 */
interface ConnectionPoolEntry {
  dataSource: DataSource;
  lastUsed: number;
  slug: string;
}

/**
 * TenantDatabaseService
 * Manages dynamic database connections for multi-tenant architecture
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5
 * - Retrieves database credentials from Central_Database (via tenant context)
 * - Maintains a connection pool for each active tenant database
 * - Closes and removes connection pools for inactive tenants
 * - Implements connection timeout and retry logic
 * - Returns 503 Service Unavailable for connection failures
 */
@Injectable()
export class TenantDatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(TenantDatabaseService.name);

  /**
   * Connection pool storing DataSource instances per tenant
   * Key: tenant slug
   * Value: ConnectionPoolEntry with DataSource and metadata
   */
  private readonly connectionPool: Map<string, ConnectionPoolEntry> = new Map();

  /**
   * Connection timeout in milliseconds (default: 10 seconds)
   */
  private readonly connectionTimeoutMs: number;

  /**
   * Maximum retry attempts for connection failures
   */
  private readonly maxRetries: number;

  /**
   * Delay between retry attempts in milliseconds
   */
  private readonly retryDelayMs: number;

  /**
   * Idle connection timeout in milliseconds (default: 30 minutes)
   * Connections not used within this time will be closed
   */
  private readonly idleTimeoutMs: number;

  /**
   * Cleanup interval timer
   */
  private cleanupTimer: NodeJS.Timeout | null = null;

  constructor(private readonly configService: ConfigService) {
    this.connectionTimeoutMs =
      this.configService.get<number>('TENANT_DB_CONNECTION_TIMEOUT_MS') ||
      10000;
    this.maxRetries =
      this.configService.get<number>('TENANT_DB_MAX_RETRIES') || 3;
    this.retryDelayMs =
      this.configService.get<number>('TENANT_DB_RETRY_DELAY_MS') || 1000;
    this.idleTimeoutMs =
      this.configService.get<number>('TENANT_DB_IDLE_TIMEOUT_MS') || 1800000; // 30 minutes

    this.logger.log(
      `TenantDatabaseService initialized - timeout: ${this.connectionTimeoutMs}ms, ` +
        `maxRetries: ${this.maxRetries}, retryDelay: ${this.retryDelayMs}ms, ` +
        `idleTimeout: ${this.idleTimeoutMs}ms`,
    );

    // Start periodic cleanup of idle connections
    this.startIdleConnectionCleanup();
  }

  /**
   * Gets or creates a DataSource for the given tenant context
   * Uses connection pooling to reuse existing connections
   *
   * Requirements: 10.1, 10.2, 12.4
   * - Logs connection establishment and reuse
   * - Monitors connection pool usage
   * - Warns on high pool usage
   *
   * @param context - The tenant context from the request
   * @returns Promise<DataSource> - The initialized DataSource for the tenant
   * @throws ServiceUnavailableException if connection fails after retries
   */
  async getDataSource(context: ITenantContext): Promise<DataSource> {
    if (context.isConsole || context.isExtranet) {
      throw new Error(
        'Cannot get tenant DataSource for console context. Use central database connection instead.',
      );
    }

    const slug = context.slug;

    // Check if we have an existing connection in the pool
    const existingEntry = this.connectionPool.get(slug);
    if (existingEntry && existingEntry.dataSource.isInitialized) {
      // Update last used timestamp
      existingEntry.lastUsed = Date.now();
      this.logger.debug(
        `[Connection Pool] Reusing connection for tenant: ${slug} ` +
          `(Pool size: ${this.connectionPool.size})`,
      );
      return existingEntry.dataSource;
    }

    // If there's an uninitialized connection, remove it
    if (existingEntry && !existingEntry.dataSource.isInitialized) {
      this.connectionPool.delete(slug);
      this.logger.debug(`Removed uninitialized connection for tenant: ${slug}`);
    }

    // Create new connection with retry logic
    this.logger.log(
      `[Connection Pool] Establishing new connection for tenant: ${slug} ` +
        `(Current pool size: ${this.connectionPool.size})`,
    );

    const dataSource = await this.createDataSourceWithRetry(context);

    // Store in connection pool
    this.connectionPool.set(slug, {
      dataSource,
      lastUsed: Date.now(),
      slug,
    });

    const newPoolSize = this.connectionPool.size;
    this.logger.log(
      `[Connection Pool] Connection established for tenant: ${slug} ` +
        `(Pool size: ${newPoolSize})`,
    );

    // Warn if pool is getting large
    const maxPoolSize =
      this.configService.get<number>('TENANT_DB_MAX_POOL_SIZE') || 50;
    if (newPoolSize > maxPoolSize * 0.8) {
      this.logger.warn(
        `[Connection Pool] High pool usage detected: ${newPoolSize}/${maxPoolSize} connections ` +
          `(${Math.round((newPoolSize / maxPoolSize) * 100)}% capacity)`,
      );
    }

    return dataSource;
  }

  /**
   * Creates a DataSource for a tenant with retry logic
   *
   * @param context - The tenant context
   * @returns Promise<DataSource> - The initialized DataSource
   * @throws DatabaseConnectionException if all retries fail
   */
  private async createDataSourceWithRetry(
    context: ITenantContext,
  ): Promise<DataSource> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        this.logger.debug(
          `Attempting to connect to tenant database: ${context.slug} (attempt ${attempt}/${this.maxRetries})`,
        );

        const dataSource = await this.createTenantDataSource(context);
        return dataSource;
      } catch (error) {
        lastError = error as Error;
        this.logger.warn(
          `Connection attempt ${attempt}/${this.maxRetries} failed for tenant ${context.slug}: ${lastError.message}`,
        );

        if (attempt < this.maxRetries) {
          await this.delay(this.retryDelayMs);
        }
      }
    }

    this.logger.error(
      `Failed to connect to tenant database after ${this.maxRetries} attempts: ${context.slug}`,
      lastError?.stack,
    );

    // Classify the error and throw appropriate exception
    throw this.classifyConnectionError(context.slug, lastError!);
  }

  /**
   * Classifies a connection error and returns the appropriate exception
   *
   * @param slug - The tenant slug
   * @param error - The original error
   * @returns The classified exception
   */
  private classifyConnectionError(
    slug: string,
    error: Error,
  ): DatabaseConnectionException {
    const errorMessage = error.message.toLowerCase();

    // Check for timeout errors
    if (
      errorMessage.includes('timeout') ||
      errorMessage.includes('timed out')
    ) {
      return new DatabaseConnectionTimeoutException(
        slug,
        this.connectionTimeoutMs,
      );
    }

    // Check for authentication errors
    if (
      errorMessage.includes('authentication') ||
      errorMessage.includes('password') ||
      errorMessage.includes('permission denied') ||
      errorMessage.includes('access denied')
    ) {
      return new DatabaseAuthenticationException(slug, error);
    }

    // Check for connection refused errors
    if (
      errorMessage.includes('econnrefused') ||
      errorMessage.includes('connection refused') ||
      errorMessage.includes('could not connect')
    ) {
      return new DatabaseConnectionException(
        slug,
        error,
        `Database connection refused for tenant: ${slug}`,
      );
    }

    // Default to generic connection exception
    return new DatabaseConnectionException(slug, error);
  }

  /**
   * Creates and initializes a DataSource for a specific tenant
   *
   * @param context - The tenant context with database credentials
   * @returns Promise<DataSource> - The initialized DataSource
   */
  private async createTenantDataSource(
    context: ITenantContext,
  ): Promise<DataSource> {
    const options: DataSourceOptions = {
      type: 'postgres',
      host: context.databaseHost,
      port: context.databasePort,
      database: context.databaseName,
      username: this.configService.get<string>('DB_USERNAME'),
      password: this.configService.get<string>('DB_PASSWORD'),
      entities: TenantEntities,
      synchronize: false,
      logging: this.configService.get<string>('NODE_ENV') !== 'production',
      // Connection pool settings for individual tenant connection
      extra: {
        connectionTimeoutMillis: this.connectionTimeoutMs,
        max: 10, // Maximum connections per tenant
        idleTimeoutMillis: 30000,
      },
    };

    const dataSource = new DataSource(options);

    // Initialize with timeout
    await this.initializeWithTimeout(dataSource, context.slug);

    return dataSource;
  }

  /**
   * Initializes a DataSource with a timeout
   *
   * @param dataSource - The DataSource to initialize
   * @param slug - The tenant slug for logging
   * @throws Error if initialization times out
   */
  private async initializeWithTimeout(
    dataSource: DataSource,
    slug: string,
  ): Promise<void> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Connection timeout for tenant: ${slug}`));
      }, this.connectionTimeoutMs);
    });

    await Promise.race([dataSource.initialize(), timeoutPromise]);
  }

  /**
   * Closes and removes a tenant's database connection from the pool
   * Used when a tenant becomes inactive or for cleanup
   *
   * Requirements: 7.3, 10.1, 10.2, 12.4
   * - Logs connection closure
   * - Updates connection pool metrics
   *
   * @param slug - The tenant slug
   * @returns Promise<boolean> - True if connection was closed, false if not found
   */
  async closeConnection(slug: string): Promise<boolean> {
    const entry = this.connectionPool.get(slug);

    if (!entry) {
      this.logger.debug(`No connection found for tenant: ${slug}`);
      return false;
    }

    try {
      if (entry.dataSource.isInitialized) {
        await entry.dataSource.destroy();
        this.logger.log(
          `[Connection Pool] Connection closed for tenant: ${slug} ` +
            `(Pool size: ${this.connectionPool.size - 1})`,
        );
      }
    } catch (error) {
      this.logger.error(`Error closing connection for tenant ${slug}:`, error);
    }

    this.connectionPool.delete(slug);
    return true;
  }

  /**
   * Closes connections for all inactive tenants
   * Called when tenant status changes to inactive
   *
   * @param inactiveSlugs - Array of tenant slugs that are now inactive
   */
  async closeInactiveConnections(inactiveSlugs: string[]): Promise<void> {
    this.logger.log(
      `Closing connections for ${inactiveSlugs.length} inactive tenants`,
    );

    await Promise.all(inactiveSlugs.map((slug) => this.closeConnection(slug)));
  }

  /**
   * Checks if a connection exists for a tenant
   *
   * @param slug - The tenant slug
   * @returns boolean - True if connection exists and is initialized
   */
  hasConnection(slug: string): boolean {
    const entry = this.connectionPool.get(slug);
    return entry !== undefined && entry.dataSource.isInitialized;
  }

  /**
   * Gets the number of active connections in the pool
   */
  getConnectionCount(): number {
    return this.connectionPool.size;
  }

  /**
   * Gets information about all active connections
   * Useful for monitoring and debugging
   */
  getConnectionInfo(): Array<{
    slug: string;
    lastUsed: Date;
    isInitialized: boolean;
  }> {
    return Array.from(this.connectionPool.entries()).map(([slug, entry]) => ({
      slug,
      lastUsed: new Date(entry.lastUsed),
      isInitialized: entry.dataSource.isInitialized,
    }));
  }

  /**
   * Starts periodic cleanup of idle connections
   */
  private startIdleConnectionCleanup(): void {
    // Run cleanup every 5 minutes
    const cleanupIntervalMs = 300000;

    this.cleanupTimer = setInterval(() => {
      this.cleanupIdleConnections();
    }, cleanupIntervalMs);

    // Ensure timer doesn't prevent process exit
    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  /**
   * Cleans up connections that have been idle for too long
   *
   * Requirements: 10.1, 10.2, 12.4
   * - Logs cleanup operations
   * - Monitors idle connections
   */
  private async cleanupIdleConnections(): Promise<void> {
    const now = Date.now();
    const idleConnections: string[] = [];

    for (const [slug, entry] of this.connectionPool.entries()) {
      if (now - entry.lastUsed > this.idleTimeoutMs) {
        idleConnections.push(slug);
      }
    }

    if (idleConnections.length > 0) {
      this.logger.log(
        `[Connection Pool] Cleaning up ${idleConnections.length} idle connections ` +
          `(Idle timeout: ${this.idleTimeoutMs}ms)`,
      );
      await Promise.all(
        idleConnections.map((slug) => this.closeConnection(slug)),
      );
      this.logger.log(
        `[Connection Pool] Cleanup complete. Current pool size: ${this.connectionPool.size}`,
      );
    }
  }

  /**
   * Helper method to delay execution
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Cleanup on module destroy - close all connections
   */
  async onModuleDestroy(): Promise<void> {
    this.logger.log(
      'Shutting down TenantDatabaseService, closing all connections...',
    );

    // Stop cleanup timer
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }

    // Close all connections
    const closePromises = Array.from(this.connectionPool.keys()).map((slug) =>
      this.closeConnection(slug),
    );

    await Promise.all(closePromises);
    this.logger.log('All tenant database connections closed');
  }
}
