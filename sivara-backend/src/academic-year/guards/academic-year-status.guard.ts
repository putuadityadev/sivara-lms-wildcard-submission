import {
  Injectable,
  CanActivate,
  ExecutionContext,
  SetMetadata,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AcademicYearStatus } from '../entities/academic-year.entity';
import { AcademicYearContextService } from '../services/academic-year-context.service';

export const ACADEMIC_YEAR_STATUS_KEY = 'academic_year_statuses';

/**
 * Decorator to enforce required academic year lifecycle status for an endpoint.
 *
 * Examples:
 *   @RequireAcademicYearStatus(AcademicYearStatus.ACTIVE)
 *   @RequireAcademicYearStatus(AcademicYearStatus.ACTIVE, AcademicYearStatus.GRADING_LOCKED)
 */
export const RequireAcademicYearStatus = (...statuses: AcademicYearStatus[]) =>
  SetMetadata(ACADEMIC_YEAR_STATUS_KEY, statuses);

/**
 * AcademicYearStatusGuard
 *
 * Validates that the active/target academic year matches the lifecycle status
 * required by the route (PLANNED, ACTIVE, GRADING_LOCKED, ARCHIVED).
 *
 * For example:
 * - Submitting assignments or recording attendance is only allowed when status is ACTIVE.
 * - Finalizing grades is allowed when ACTIVE or GRADING_LOCKED.
 * - Archived academic years are strictly read-only for daily KBM mutations.
 */
@Injectable()
export class AcademicYearStatusGuard implements CanActivate {
  private readonly logger = new Logger(AcademicYearStatusGuard.name);

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredStatuses = this.reflector.getAllAndOverride<AcademicYearStatus[]>(
      ACADEMIC_YEAR_STATUS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no status requirement specified, allow request to proceed
    if (!requiredStatuses || requiredStatuses.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    // 1. Resolve status from request or context service
    const status: AcademicYearStatus | undefined =
      request.academicYear?.status || AcademicYearContextService.getStatus();

    if (!status) {
      this.logger.warn(
        `[AcademicYearStatusGuard] No academic year status found in context for path ${request.path}`,
      );
      // If no academic year status found at all, reject
      throw new ForbiddenException(
        'Status tahun ajaran tidak terdeteksi. Pastikan tahun ajaran aktif telah diset.',
      );
    }

    const isAllowed = requiredStatuses.includes(status);

    if (!isAllowed) {
      this.logger.warn(
        `[AcademicYearStatusGuard] Blocked mutation: current status '${status}', required [${requiredStatuses.join(
          ', ',
        )}] at ${request.path}`,
      );
      throw new ForbiddenException(
        `Operasi tidak dapat dilakukan. Periode akademik saat ini berstatus '${status}'. Aksi ini memerlukan status: ${requiredStatuses.join(
          ' atau ',
        )}.`,
      );
    }

    return true;
  }
}
