import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Tenant } from '../../extranet/entities/tenant.entity';

/**
 * Cache entry with expiration tracking
 */
interface CacheEntry {
  tenant: Tenant;
  expiresAt: number;
}

/**
 * TenantCacheService
 * Provides in-memory caching for tenant resolution results
 *
 * Requirements: 1.5
 * - Caches tenant resolution results to minimize database lookups
 * - Implements TTL-based expiration
 */
@Injectable()
export class TenantCacheService {
  private readonly logger = new Logger(TenantCacheService.name);
  private readonly cache: Map<string, CacheEntry> = new Map();
  private readonly ttlMs: number;
  private readonly cleanupIntervalMs: number;
  private cleanupTimer: NodeJS.Timeout | null = null;

  constructor(private readonly configService: ConfigService) {
    // Default TTL: 5 minutes (300000ms)
    // Ensure we parse as integer since env vars are strings
    this.ttlMs = parseInt(
      this.configService.get<string>('TENANT_CACHE_TTL_MS') || '300000',
      10,
    );
    // Cleanup interval: 1 minute (60000ms)
    this.cleanupIntervalMs = parseInt(
      this.configService.get<string>('TENANT_CACHE_CLEANUP_INTERVAL_MS') ||
        '60000',
      10,
    );

    this.logger.log(`TenantCacheService initialized with TTL: ${this.ttlMs}ms`);
    this.startCleanupTimer();
  }

  /**
   * Gets a tenant from cache by slug
   *
   * @param slug - The tenant slug/subdomain
   * @returns The cached tenant or null if not found/expired
   */
  get(slug: string): Tenant | null {
    const entry = this.cache.get(slug);

    if (!entry) {
      return null;
    }

    // Check if entry has expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(slug);
      this.logger.debug(`Cache entry expired for tenant: ${slug}`);
      return null;
    }

    return entry.tenant;
  }

  /**
   * Sets a tenant in cache with TTL
   *
   * @param slug - The tenant slug/subdomain
   * @param tenant - The tenant entity to cache
   */
  set(slug: string, tenant: Tenant): void {
    const expiresAt = Date.now() + this.ttlMs;

    const entry: CacheEntry = {
      tenant,
      expiresAt,
    };

    this.cache.set(slug, entry);
    this.logger.debug(`Cached tenant: ${slug}, TTL: ${this.ttlMs}ms`);
  }

  /**
   * Invalidates a specific tenant cache entry
   *
   * @param slug - The tenant slug to invalidate
   */
  invalidate(slug: string): void {
    const deleted = this.cache.delete(slug);
    if (deleted) {
      this.logger.debug(`Cache invalidated for tenant: ${slug}`);
    }
  }

  /**
   * Clears all cached entries
   */
  clear(): void {
    const size = this.cache.size;
    this.cache.clear();
    this.logger.debug(`Cache cleared, removed ${size} entries`);
  }

  /**
   * Gets the current cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Checks if a tenant is cached (and not expired)
   *
   * @param slug - The tenant slug to check
   */
  has(slug: string): boolean {
    return this.get(slug) !== null;
  }

  /**
   * Starts the periodic cleanup timer to remove expired entries
   */
  private startCleanupTimer(): void {
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpiredEntries();
    }, this.cleanupIntervalMs);

    // Ensure timer doesn't prevent process exit
    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  /**
   * Removes all expired entries from cache
   */
  private cleanupExpiredEntries(): void {
    const now = Date.now();
    let removedCount = 0;

    for (const [slug, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(slug);
        removedCount++;
      }
    }

    if (removedCount > 0) {
      this.logger.debug(
        `Cleanup removed ${removedCount} expired cache entries`,
      );
    }
  }

  /**
   * Stops the cleanup timer (for graceful shutdown)
   */
  onModuleDestroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
      this.logger.debug('Cleanup timer stopped');
    }
  }
}
