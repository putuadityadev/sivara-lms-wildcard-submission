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
  TENANT_ADMIN_PASSWORD_RESET = 'TENANT_ADMIN_PASSWORD_RESET',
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
 * ConsoleAuditLogService handles logging of tenant lifecycle events and admin actions
 */
@Injectable()
export class ConsoleAuditLogService {
  private readonly logger = new Logger(ConsoleAuditLogService.name);

  constructor(
    @InjectRepository(AuditLog, 'central')
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  /**
   * Creates a new audit log entry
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

  async logTenantDeleted(
    tenantId: string,
    adminId: string,
    tenantSlug: string,
    databaseArchived: boolean = true,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_DELETED,
      details: { slug: tenantSlug, databaseArchived },
    });
  }

  async logTenantAdminPasswordReset(
    tenantId: string,
    adminId: string,
    targetAdminEmail: string,
  ): Promise<AuditLog> {
    return this.log({
      tenantId,
      adminId,
      action: AuditAction.TENANT_ADMIN_PASSWORD_RESET,
      details: { targetAdminEmail },
    });
  }

  async logSuperAdminLogin(
    adminId: string,
    email: string,
    ipAddress?: string,
  ): Promise<AuditLog> {
    return this.log({
      adminId,
      action: AuditAction.SUPER_ADMIN_LOGIN,
      details: { email, ipAddress },
    });
  }

  async findAll(query: AuditLogQueryDto = {}): Promise<PaginatedAuditLogs> {
    const {
      page = 1,
      limit = 10,
      tenantId,
      adminId,
      action,
      startDate,
      endDate,
    } = query;

    const where: FindOptionsWhere<AuditLog> = {};

    if (tenantId) where.tenantId = tenantId;
    if (adminId) where.adminId = adminId;
    if (action) where.action = action;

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
      skip: (page - 1) * limit,
      take: limit,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      logs,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findByTenantId(
    tenantId: string,
    limit: number = 20,
  ): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getRecentLogs(limit: number = 10): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}

// Alias for transition
export const AuditLogService = ConsoleAuditLogService;

