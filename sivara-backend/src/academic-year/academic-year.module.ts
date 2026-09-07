import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicYear } from './entities/academic-year.entity';
import { AcademicYearService } from './academic-year.service';
import { AcademicYearController } from './academic-year.controller';
import { AcademicYearContextService } from './services/academic-year-context.service';
import { AcademicYearMiddleware } from './middleware/academic-year.middleware';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

/**
 * AcademicYearModule - Tenant-aware module with academic year scoping
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 2 (Simple Modules)
 *
 * Requirements: 3.4 - Module provider configuration with tenant repository
 * Requirements: 4.1 - Academic year context service for request-scoped context
 * Requirements: 12.1 - Academic year middleware for context injection
 *
 * This module provides:
 * - Academic year CRUD operations
 * - Academic year context management via AsyncLocalStorage
 * - Automatic academic year scoping middleware for year-scoped routes
 */
@Module({
  imports: [TypeOrmModule.forFeature([AcademicYear])],
  controllers: [AcademicYearController],
  providers: [
    AcademicYearService,
    AcademicYearContextService,
    AcademicYearMiddleware,
    createTenantRepositoryProvider(AcademicYear),
  ],
  exports: [
    AcademicYearService,
    AcademicYearContextService,
    AcademicYearMiddleware,
    TypeOrmModule,
  ],
})
export class AcademicYearModule implements NestModule {
  /**
   * Configure middleware for academic year context injection.
   *
   * The middleware is applied to all routes and:
   * - Extracts academic_year_id from X-Academic-Year-Id header or query parameter
   * - Validates the academic year belongs to the user's tenant
   * - Sets the academic year context for the request
   * - Enforces academic year requirement for year-scoped endpoints
   *
   * Year-scoped endpoints include:
   * - /student* (student records)
   * - /assignments* (assignments)
   * - /materials* (materials)
   * - /attendance* (attendance records)
   * - /classes* (classes)
   * - /courses* (courses)
   * - /class-enrollments* (enrollments)
   * - /supervision* (supervision records)
   *
   * Non-year-scoped endpoints (middleware allows but doesn't require academic year):
   * - /academic-years* (academic year management)
   * - /subjects* (master reference data)
   * - /users* (user management)
   * - /auth* (authentication)
   *
   * Requirements: 12.1, 12.2 - Middleware extracts and stores academic_year_id
   */
  configure(consumer: MiddlewareConsumer) {
    // Apply academic year middleware to all routes
    // The middleware itself determines which routes require academic year
    consumer.apply(AcademicYearMiddleware).forRoutes('*');
  }
}
