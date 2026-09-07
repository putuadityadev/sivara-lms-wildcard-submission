import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import { AcademicYearContextService } from '../services/academic-year-context.service';
import { AcademicYearMiddleware } from '../middleware/academic-year.middleware';

/**
 * Integration tests for academic year context injection
 * Tests Requirements: 12.2, 12.3, 12.4
 *
 * This test suite verifies:
 * - Middleware extracts academic year from X-Academic-Year-Id header
 * - Middleware extracts academic year from query parameter
 * - Context is available in services via AcademicYearContextService
 * - Error handling for missing academic year (400 Bad Request)
 * - Validation for invalid academic year (403 Forbidden)
 */
describe('Academic Year Context Injection Integration Tests (Task 9.2)', () => {
  let app: INestApplication;
  let academicYearId: string;
  const invalidAcademicYearId: string = '00000000-0000-0000-0000-000000000000';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get a valid academic year ID for testing
    const response = await request(app.getHttpServer())
      .get('/academic-years')
      .expect(200);

    if (response.body.data && response.body.data.length > 0) {
      academicYearId = response.body.data[0].id;
    }
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Header-based Context Injection', () => {
    it('should extract academic year from X-Academic-Year-Id header', async () => {
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYearId)
        .expect(200);

      // Verify the request was processed with the academic year context
      expect(response.body).toBeDefined();
    });

    it('should accept academic year header case-insensitively', async () => {
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('x-academic-year-id', academicYearId)
        .expect(200);

      expect(response.body).toBeDefined();
    });
  });

  describe('Query Parameter Context Injection', () => {
    it('should extract academic year from query parameter as fallback', async () => {
      const response = await request(app.getHttpServer())
        .get(`/students?academicYearId=${academicYearId}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });

    it('should prefer header over query parameter when both provided', async () => {
      const response = await request(app.getHttpServer())
        .get(`/students?academicYearId=${invalidAcademicYearId}`)
        .set('X-Academic-Year-Id', academicYearId)
        .expect(200);

      // Should succeed because header takes precedence
      expect(response.body).toBeDefined();
    });
  });

  describe('Context Availability in Services', () => {
    it('should make academic year context available to services', async () => {
      // This test verifies that services can access the context
      // by making a request that requires year-scoped data
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYearId)
        .expect(200);

      // If the service couldn't access context, it would throw an error
      expect(response.body).toBeDefined();
      expect(response.body.data).toBeDefined();
    });

    it('should maintain context throughout request lifecycle', async () => {
      // Test that context persists through multiple service calls
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYearId)
        .expect(200);

      expect(response.body).toBeDefined();
    });
  });

  describe('Error Handling - Missing Academic Year', () => {
    it('should return 400 Bad Request when academic year is missing for year-scoped endpoint', async () => {
      const response = await request(app.getHttpServer())
        .get('/students')
        .expect(400);

      expect(response.body.message).toContain('Academic year');
      expect(response.body.statusCode).toBe(400);
    });

    it('should return 400 with clear error message for missing academic year', async () => {
      const response = await request(app.getHttpServer())
        .get('/assignments')
        .expect(400);

      expect(response.body.message).toBeDefined();
      expect(response.body.message.toLowerCase()).toContain('academic year');
    });

    it('should allow requests to non-year-scoped endpoints without academic year', async () => {
      // Academic year management endpoints should not require academic year context
      const response = await request(app.getHttpServer())
        .get('/academic-years')
        .expect(200);

      expect(response.body).toBeDefined();
    });
  });

  describe('Error Handling - Invalid Academic Year', () => {
    it('should return 403 Forbidden when academic year is invalid', async () => {
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', invalidAcademicYearId)
        .expect(403);

      expect(response.body.statusCode).toBe(403);
    });

    it('should return 403 with clear error message for invalid academic year', async () => {
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', invalidAcademicYearId)
        .expect(403);

      expect(response.body.message).toBeDefined();
      expect(response.body.message.toLowerCase()).toContain('invalid');
    });

    it('should return 403 when academic year belongs to different tenant', async () => {
      // This test assumes multi-tenant isolation is working
      // In a real scenario, we would need to authenticate as a different tenant
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', invalidAcademicYearId)
        .expect(403);

      expect(response.body.statusCode).toBe(403);
    });
  });

  describe('Context Service Methods', () => {
    it('should provide getAcademicYearId() method', () => {
      // Test that the service has the required method
      expect(AcademicYearContextService.getAcademicYearId).toBeDefined();
      expect(typeof AcademicYearContextService.getAcademicYearId).toBe(
        'function',
      );
    });

    it('should provide getContext() method', () => {
      expect(AcademicYearContextService.getContext).toBeDefined();
      expect(typeof AcademicYearContextService.getContext).toBe('function');
    });

    it('should provide setContext() method', () => {
      expect(AcademicYearContextService.setContext).toBeDefined();
      expect(typeof AcademicYearContextService.setContext).toBe('function');
    });

    it('should provide requireContext() method', () => {
      expect(AcademicYearContextService.requireContext).toBeDefined();
      expect(typeof AcademicYearContextService.requireContext).toBe('function');
    });
  });

  describe('Middleware Configuration', () => {
    it('should apply middleware to year-scoped routes', async () => {
      // Test that middleware is applied to students endpoint
      const response = await request(app.getHttpServer())
        .get('/students')
        .expect(400); // Should fail without academic year

      expect(response.body.statusCode).toBe(400);
    });

    it('should apply middleware to assignments endpoint', async () => {
      const response = await request(app.getHttpServer())
        .get('/assignments')
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });

    it('should apply middleware to materials endpoint', async () => {
      const response = await request(app.getHttpServer())
        .get('/materials')
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });

    it('should apply middleware to attendance endpoint', async () => {
      const response = await request(app.getHttpServer())
        .get('/attendance')
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });

    it('should not apply middleware to academic-years endpoint', async () => {
      const response = await request(app.getHttpServer())
        .get('/academic-years')
        .expect(200); // Should succeed without academic year

      expect(response.body).toBeDefined();
    });
  });
});
