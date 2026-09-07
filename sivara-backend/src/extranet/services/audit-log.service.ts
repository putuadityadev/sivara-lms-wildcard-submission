import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  Between,
  FindOptionsWhere,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

/**
 * Audit action types for tenant lifecycle events
 */
export enum AuditAction {
  TENANT_CREATED = 'TENANT_CREATED',
  TENANT_ACTIVATED = 'TENANT_ACTIVATED',
  TENANT_DEACTIVATED = 'TENANT_DEACTIVATED',
  TENANT_SUSPENDED = 'TENANT_SUSPENDED',
  TENANT_UPDATED = 'TENANT_UPDATED',
  TENANT_DELETED = 'TENANT_DELETED',
  TENANT_DATABASE_CREATED = 'TENANT_DATABASE_CREATED',
  TENANT_DATABASE_ARCHIVED = 'TENANT_DATABASE_ARCHIVED',
  TENANT_DATABASE_DROPPED = 'TENANT_DATABASE_DROPPED',
  SUPER_ADMIN_LOGIN = 'SUPER_ADMIN_LOGIN',
  SUPER_ADMIN_LOGOUT = 'SUPER_ADMIN_LOGOUT',
  SUPER_ADMIN_CREATED = 'SUPER_ADMIN_CREATED',
  SUPER_ADMIN_UPDATED = 'SUPER_ADMIN_UPDATED',
  SUPER_ADMIN_DEACTIVATED = 'SUPER_ADMIN_DEACTIVATED',
}

/**
 * DTO for creating an audit log entry
 */
export interface CreateAuditLogDto {
  tenantId?: string | null;
  adminId: string;
  action: AuditAction | string;
  details?: Record<string, any> | null;
}

/**
 * DTO for querying audit logs
 */
export interface AuditLogQueryDto {
  page?: number;
  limit?: number;
  tenantId?: string;
  adminId?: string;
  action?: string;
  startDate?: Date;
  endDate?: Date;
}

/**
 * Paginated audit log response
 */
export interface PaginatedAuditLogs {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * AuditLogService handles logging of tenant lifecycle events and admin actions
 *
 * Requirements: 2.4
 * - Maintains audit logs for tenant lifecycle events (creation, activation, deactivation)
 */
@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(
    @InjectRepository(AuditLog, 'central')
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  /**
   * Creates a new audit log entry
   *
   * Requirements: 2.4 - Maintain audit logs for tenant lifecycle events
   *
   * @param dto - Audit log data
   * @returns Created audit log entry
   */
  async log(dto: CreateAuditLogDto): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      tenantId: dto.tenantId || null,
      adminId: dto.adminId,
      action: dto.action,
      details: dto.details || null,
    });

    const savedLog = await this.auditLogRepository.save(auditLog);

    this.logger.debug(
      `Audit log created: ${dto.action} by admin ${dto.adminId}` +
        (dto.tenantId ? ` for tenant ${dto.tenantId}` : ''),
    );

    return savedLog;
  }

  /**
   * Logs tenant creation event
   *
   * @param tenantId - ID of the created tenant
   * @param adminId - ID of the admin who created the tenant
   * @param tenantSlug - Slug of the created tenant
   */
  async logTenantCreated(
    tenantId: string,
    adminId: string,
    tenantSlug: string,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_CREATED,
      details: { slug: tenantSlug },
    });
  }

  /**
   * Logs tenant activation event
   *
   * @param tenantId - ID of the activated tenant
   * @param adminId - ID of the admin who activated the tenant
   * @param previousStatus - Previous status of the tenant
   */
  async logTenantActivated(
    tenantId: string,
    adminId: string,
    previousStatus: string,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_ACTIVATED,
      details: { previousStatus },
    });
  }

  /**
   * Logs tenant deactivation event
   *
   * @param tenantId - ID of the deactivated tenant
   * @param adminId - ID of the admin who deactivated the tenant
   */
  async logTenantDeactivated(
    tenantId: string,
    adminId: string,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_DEACTIVATED,
      details: null,
    });
  }

  /**
   * Logs tenant suspension event
   *
   * @param tenantId - ID of the suspended tenant
   * @param adminId - ID of the admin who suspended the tenant
   * @param reason - Reason for suspension
   */
  async logTenantSuspended(
    tenantId: string,
    adminId: string,
    reason?: string,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_SUSPENDED,
      details: reason ? { reason } : null,
    });
  }

  /**
   * Logs tenant update event
   *
   * @param tenantId - ID of the updated tenant
   * @param adminId - ID of the admin who updated the tenant
   * @param changes - Object containing the changed fields
   */
  async logTenantUpdated(
    tenantId: string,
    adminId: string,
    changes: Record<string, any>,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_UPDATED,
      details: { changes },
    });
  }

  /**
   * Logs tenant deletion event
   *
   * @param tenantId - ID of the deleted tenant
   * @param adminId - ID of the admin who deleted the tenant
   * @param tenantSlug - Slug of the deleted tenant
   * @param archived - Whether the database was archived
   */
  async logTenantDeleted(
    tenantId: string,
    adminId: string,
    tenantSlug: string,
    archived: boolean,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_DELETED,
      details: { slug: tenantSlug, archived },
    });
  }

  /**
   * Logs super admin login event
   *
   * @param adminId - ID of the admin who logged in
   * @param ipAddress - IP address of the login
   */
  async logSuperAdminLogin(
    adminId: string,
    ipAddress?: string,
  ): Promise<AuditLog> {
    return this.log({
      tenantId: null,
      adminId,
      action: AuditAction.SUPER_ADMIN_LOGIN,
      details: ipAddress ? { ipAddress } : null,
    });
  }

  /**
   * Retrieves audit logs with pagination and filtering
   *
   * @param query - Query parameters for filtering and pagination
   * @returns Paginated list of audit logs
   */
  async findAll(query: AuditLogQueryDto = {}): Promise<PaginatedAuditLogs> {
    const {
      page = 1,
      limit = 20,
      tenantId,
      adminId,
      action,
      startDate,
      endDate,
    } = query;

    const skip = (page - 1) * limit;

    // Build where conditions
    const where: FindOptionsWhere<AuditLog> = {};

    if (tenantId) {
      where.tenantId = tenantId;
    }

    if (adminId) {
      where.adminId = adminId;
    }

    if (action) {
      where.action = action;
    }

    // Handle date range filtering
    if (startDate && endDate) {
      where.createdAt = Between(startDate, endDate);
    } else if (startDate) {
      where.createdAt = MoreThanOrEqual(startDate);
    } else if (endDate) {
      where.createdAt = LessThanOrEqual(endDate);
    }

    const [logs, total] = await this.auditLogRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Retrieves audit logs for a specific tenant
   *
   * @param tenantId - Tenant ID
   * @param limit - Maximum number of logs to return
   * @returns Array of audit logs
   */
  async findByTenant(
    tenantId: string,
    limit: number = 50,
  ): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Retrieves audit logs for a specific admin
   *
   * @param adminId - Admin ID
   * @param limit - Maximum number of logs to return
   * @returns Array of audit logs
   */
  async findByAdmin(adminId: string, limit: number = 50): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { adminId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Retrieves recent audit logs
   *
   * @param limit - Maximum number of logs to return
   * @returns Array of recent audit logs
   */
  async findRecent(limit: number = 20): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Retrieves audit logs by action type
   *
   * @param action - Action type to filter by
   * @param limit - Maximum number of logs to return
   * @returns Array of audit logs
   */
  async findByAction(
    action: AuditAction | string,
    limit: number = 50,
  ): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { action },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Gets audit log statistics
   *
   * @returns Statistics about audit logs
   */
  async getStatistics(): Promise<{
    total: number;
    byAction: Record<string, number>;
    last24Hours: number;
    last7Days: number;
  }> {
    const total = await this.auditLogRepository.count();

    // Get counts by action
    const actionCounts = await this.auditLogRepository
      .createQueryBuilder('log')
      .select('log.action', 'action')
      .addSelect('COUNT(*)', 'count')
      .groupBy('log.action')
      .getRawMany();

    const byAction: Record<string, number> = {};
    actionCounts.forEach((row) => {
      byAction[row.action] = parseInt(row.count, 10);
    });

    // Get counts for time periods
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const last24Hours = await this.auditLogRepository.count({
      where: { createdAt: MoreThanOrEqual(oneDayAgo) },
    });

    const last7Days = await this.auditLogRepository.count({
      where: { createdAt: MoreThanOrEqual(sevenDaysAgo) },
    });

    return {
      total,
      byAction,
      last24Hours,
      last7Days,
    };
  }
}
