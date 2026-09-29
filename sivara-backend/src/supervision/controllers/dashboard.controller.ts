import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../../auth/guards/roles.guard';
import { TenantGuard } from '../../multi-tenant/guards';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { User, UserRole } from '../../user/entities/user.entity';
import { DashboardService } from '../services/dashboard.service';

/**
 * Dashboard Controller
 *
 * Provides summary and analytics data for principal and teacher dashboards.
 * All operations are tenant-scoped.
 */
@ApiTags('Dashboard')
@ApiBearerAuth('access-token')
@Controller('supervision/dashboard')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * Get principal dashboard summary
   *
   * @param academicYearId - Academic Year ID
   * @returns Dashboard summary data
   */
  @Get('principal')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get principal dashboard summary',
    description:
      'Retrieves summary data for principal dashboard including total teachers, completed supervisions, pending reviews, and average score.',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: true,
    type: String,
    description: 'Academic Year ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dashboard summary retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalActiveTeachers: { type: 'number', example: 25 },
        supervisionsCompletedThisWeek: { type: 'number', example: 10 },
        supervisionsPendingReview: { type: 'number', example: 5 },
        averageScoreThisWeek: { type: 'number', example: 85.5 },
      },
    },
  })
  async getPrincipalSummary(
    @Query('academicYearId') academicYearId: string,
  ): Promise<{
    totalActiveTeachers: number;
    supervisionsCompletedThisWeek: number;
    supervisionsPendingReview: number;
    averageScoreThisWeek: number;
  }> {
    return this.dashboardService.getPrincipalSummary(academicYearId);
  }

  /**
   * Get teacher list with status
   *
   * @param academicYearId - Academic Year ID
   * @param page - Page number
   * @param limit - Items per page
   * @returns Paginated teacher list with status
   */
  @Get('principal/teachers')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get teacher list with status',
    description:
      'Retrieves a paginated list of teachers with their supervision status, RPP status, and pending follow-ups.',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: true,
    type: String,
    description: 'Academic Year ID',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Teacher list retrieved successfully',
  })
  async getTeacherList(
    @Query('academicYearId') academicYearId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ): Promise<{
    data: any[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.dashboardService.getTeacherList(academicYearId, page, limit);
  }

  /**
   * Get insights
   *
   * @param academicYearId - Academic Year ID
   * @returns Insights data
   */
  @Get('principal/insights')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get insights',
    description:
      'Retrieves insights data including teachers without RPP and follow-up status.',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: true,
    type: String,
    description: 'Academic Year ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Insights retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        teachersWithoutRPP: { type: 'number', example: 3 },
        activeFollowUps: { type: 'number', example: 8 },
        overdueFollowUps: { type: 'number', example: 2 },
      },
    },
  })
  async getInsights(@Query('academicYearId') academicYearId: string): Promise<{
    teachersWithoutRPP: number;
    activeFollowUps: number;
    overdueFollowUps: number;
  }> {
    return this.dashboardService.getInsights(academicYearId);
  }

  /**
   * Get teacher status (for teacher dashboard)
   *
   * @param academicYearId - Academic Year ID
   * @param user - Current authenticated user (Teacher)
   * @returns Teacher status data
   */
  @Get('teacher')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get teacher status',
    description:
      'Retrieves status data for teacher dashboard including RPP status, latest supervision, and follow-ups.',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: true,
    type: String,
    description: 'Academic Year ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Teacher status retrieved successfully',
  })
  async getTeacherStatus(
    @Query('academicYearId') academicYearId: string,
    @CurrentUser() user: User,
  ): Promise<{
    hasRPP: boolean;
    latestSupervision: any;
    pendingFollowUps: number;
    completedFollowUps: number;
  }> {
    // Get teacher ID from user
    const teacher = await this.dashboardService['teacherRepository'].findOne({
      where: { user_id: user.id },
    });

    if (!teacher) {
      throw new NotFoundException('Data guru tidak ditemukan');
    }

    return this.dashboardService.getTeacherStatus(teacher.id, academicYearId);
  }

  /**
   * Get supervision history (last 12 weeks)
   *
   * @param academicYearId - Academic Year ID
   * @param user - Current authenticated user (Teacher)
   * @returns Supervision history
   */
  @Get('teacher/history')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get supervision history',
    description: 'Retrieves supervision history for the last 12 weeks.',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: true,
    type: String,
    description: 'Academic Year ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Supervision history retrieved successfully',
  })
  async getSupervisionHistory(
    @Query('academicYearId') academicYearId: string,
    @CurrentUser() user: User,
  ): Promise<any[]> {
    // Get teacher ID from user
    const teacher = await this.dashboardService['teacherRepository'].findOne({
      where: { user_id: user.id },
    });

    if (!teacher) {
      throw new NotFoundException('Data guru tidak ditemukan');
    }

    return this.dashboardService.getSupervisionHistory(
      teacher.id,
      academicYearId,
    );
  }
}
