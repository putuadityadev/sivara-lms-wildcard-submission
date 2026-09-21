import { AcademicYearStatus } from '../entities/academic-year.entity';

/**
 * Academic Year Context Interface
 *
 * This interface defines the structure of the academic year context
 * that is stored in AsyncLocalStorage for each request.
 *
 * Requirements: 4.1, 4.2, 12.2, 12.3
 * - Stores academic year context for request scope
 * - Integrates with tenant context for multi-tenant isolation
 */
export interface IAcademicYearContext {
  /**
   * The ID of the academic year for this request
   */
  academicYearId: string;

  /**
   * The tenant ID (for validation and multi-tenant isolation)
   */
  tenantId: string;

  /**
   * The user ID making the request
   */
  userId: string;

  /**
   * The lifecycle status of the academic year (PLANNED, ACTIVE, GRADING_LOCKED, ARCHIVED)
   */
  status?: AcademicYearStatus;
}
