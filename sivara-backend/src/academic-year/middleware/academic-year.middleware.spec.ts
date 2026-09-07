import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AcademicYearContextService } from '../services/academic-year-context.service';
import { AcademicYearResponseDto } from '../dto/academic-year-response.dto';

// Mock the AcademicYearService module to avoid loading dependencies
jest.mock('../academic-year.service', () => ({
  AcademicYearService: jest.fn(),
}));

// Import after mocking
import { AcademicYearMiddleware } from './academic-year.middleware';
import { AcademicYearService } from '../academic-year.service';

describe('AcademicYearMiddleware', () => {
  let middleware: AcademicYearMiddleware;
  let academicYearService: jest.Mocked<AcademicYearService>;
  let mockRequest: any;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(async () => {
    // Create a mock instance
    academicYearService = {
      findOne: jest.fn(),
    } as any;

    middleware = new AcademicYearMiddleware(academicYearService as any);

    // Setup mock request, response, and next
    mockRequest = {
      headers: {},
      query: {},
      path: '/students',
      tenantContext: {
        tenantId: 'tenant-123',
        slug: 'test-school',
        databaseName: 'test_db',
        databaseHost: 'localhost',
        databasePort: 5432,
        isExtranet: false,
      },
      user: {
        id: 'user-456',
        email: 'test@example.com',
        role: 'TEACHER',
      },
    };

    mockResponse = {};
    mockNext = jest.fn();

    // Clear any previous context
    jest.clearAllMocks();
  });

  describe('Header and Query Parameter Extraction', () => {
    it('should extract academic year from X-Academic-Year-Id header', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'year-789' };

      const mockAcademicYear = {
        id: 'year-789',
        name: '2023/2024',
      } as AcademicYearResponseDto;

      academicYearService.findOne.mockResolvedValue(mockAcademicYear);

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(academicYearService.findOne).toHaveBeenCalledWith('year-789');
      expect(mockNext).toHaveBeenCalled();
    });

    it('should extract academic year from query parameter as fallback', async () => {
      mockRequest.query = { academicYearId: 'year-999' };

      const mockAcademicYear = {
        id: 'year-999',
        name: '2024/2025',
      } as AcademicYearResponseDto;

      academicYearService.findOne.mockResolvedValue(mockAcademicYear);

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(academicYearService.findOne).toHaveBeenCalledWith('year-999');
      expect(mockNext).toHaveBeenCalled();
    });

    it('should prefer header over query parameter', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'year-header' };
      mockRequest.query = { academicYearId: 'year-query' };

      const mockAcademicYear = {
        id: 'year-header',
        name: '2023/2024',
      } as AcademicYearResponseDto;

      academicYearService.findOne.mockResolvedValue(mockAcademicYear);

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(academicYearService.findOne).toHaveBeenCalledWith('year-header');
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('Year-Scoped Endpoint Validation', () => {
    it('should require academic year for /students endpoint', async () => {
      mockRequest.path = '/students';
      // No academic year provided

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(BadRequestException);

      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should require academic year for /assignments endpoint', async () => {
      mockRequest.path = '/assignments';

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should require academic year for /classes endpoint', async () => {
      mockRequest.path = '/classes';

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should require academic year for /courses endpoint', async () => {
      mockRequest.path = '/courses';

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should require academic year for /class-enrollments endpoint', async () => {
      mockRequest.path = '/class-enrollments';

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should not require academic year for /subjects endpoint', async () => {
      mockRequest.path = '/subjects';

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(mockNext).toHaveBeenCalled();
      expect(academicYearService.findOne).not.toHaveBeenCalled();
    });

    it('should not require academic year for /academic-years endpoint', async () => {
      mockRequest.path = '/academic-years';

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(mockNext).toHaveBeenCalled();
      expect(academicYearService.findOne).not.toHaveBeenCalled();
    });

    it('should not require academic year for /auth endpoint', async () => {
      mockRequest.path = '/auth/login';

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(mockNext).toHaveBeenCalled();
      expect(academicYearService.findOne).not.toHaveBeenCalled();
    });
  });

  describe('Academic Year Validation', () => {
    it('should validate academic year belongs to tenant', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'year-789' };

      const mockAcademicYear = {
        id: 'year-789',
        name: '2023/2024',
      } as AcademicYearResponseDto;

      academicYearService.findOne.mockResolvedValue(mockAcademicYear);

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(academicYearService.findOne).toHaveBeenCalledWith('year-789');
      expect(mockNext).toHaveBeenCalled();
    });

    it('should reject invalid academic year', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'invalid-year' };

      academicYearService.findOne.mockResolvedValue(null as any);

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(ForbiddenException);

      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject academic year from different tenant', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'other-tenant-year' };

      // When using tenant-scoped repository, findOne returns null for other tenant's data
      academicYearService.findOne.mockResolvedValue(null as any);

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('Context Setting', () => {
    it('should set academic year context when valid', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'year-789' };

      const mockAcademicYear = {
        id: 'year-789',
        name: '2023/2024',
      } as AcademicYearResponseDto;

      academicYearService.findOne.mockResolvedValue(mockAcademicYear);

      const setContextSpy = jest.spyOn(
        AcademicYearContextService,
        'setContext',
      );

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(setContextSpy).toHaveBeenCalledWith({
        academicYearId: 'year-789',
        tenantId: 'tenant-123',
        userId: 'user-456',
      });

      expect(mockNext).toHaveBeenCalled();
    });

    it('should set context without academic year for non-scoped endpoints', async () => {
      mockRequest.path = '/subjects';

      const setContextSpy = jest.spyOn(
        AcademicYearContextService,
        'setContext',
      );

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(setContextSpy).toHaveBeenCalledWith({
        academicYearId: '',
        tenantId: 'tenant-123',
        userId: 'user-456',
      });

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('Extranet Requests', () => {
    it('should skip validation for extranet requests', async () => {
      mockRequest.tenantContext = {
        isExtranet: true,
      } as any;

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(academicYearService.findOne).not.toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should throw ForbiddenException when tenant context is missing', async () => {
      mockRequest.tenantContext = undefined;

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ForbiddenException when user context is missing', async () => {
      mockRequest.user = undefined;

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should provide clear error message for missing academic year', async () => {
      mockRequest.path = '/students';

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(
        'Academic year ID is required. Please provide X-Academic-Year-Id header or academicYearId query parameter.',
      );
    });

    it('should provide clear error message for invalid academic year', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'invalid-year' };

      academicYearService.findOne.mockResolvedValue(null as any);

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(
        'Invalid academic year or academic year does not belong to your organization.',
      );
    });

    it('should handle service errors gracefully', async () => {
      mockRequest.headers = { 'x-academic-year-id': 'year-789' };

      academicYearService.findOne.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty string academic year ID', async () => {
      mockRequest.headers = { 'x-academic-year-id': '' };
      mockRequest.path = '/students';

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should handle whitespace-only academic year ID', async () => {
      mockRequest.headers = { 'x-academic-year-id': '   ' };
      mockRequest.path = '/students';

      // Whitespace is truthy, so it will try to validate
      academicYearService.findOne.mockResolvedValue(null as any);

      await expect(
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          mockNext,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should handle paths with query parameters', async () => {
      mockRequest.path = '/students?page=1&limit=10';
      mockRequest.headers = { 'x-academic-year-id': 'year-789' };

      const mockAcademicYear = {
        id: 'year-789',
        name: '2023/2024',
      } as AcademicYearResponseDto;

      academicYearService.findOne.mockResolvedValue(mockAcademicYear);

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle nested paths correctly', async () => {
      mockRequest.path = '/students/123/grades';
      mockRequest.headers = { 'x-academic-year-id': 'year-789' };

      const mockAcademicYear = {
        id: 'year-789',
        name: '2023/2024',
      } as AcademicYearResponseDto;

      academicYearService.findOne.mockResolvedValue(mockAcademicYear);

      await middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        mockNext,
      );

      expect(mockNext).toHaveBeenCalled();
    });
  });
});
