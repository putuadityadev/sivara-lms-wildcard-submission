import {
  Controller,
  Get,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { UserRole } from '../user/entities/user.entity';

@ApiTags('Dashboard')
@ApiBearerAuth('access-token')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('teacher')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get unified dashboard data for teacher' })
  @ApiResponse({ status: 200, description: 'Teacher dashboard data retrieved successfully' })
  async getTeacherDashboard(@Req() req: any) {
    return this.dashboardService.getTeacherDashboard(req.user.id);
  }

  @Get('student')
  @Roles(UserRole.STUDENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get unified dashboard data for student' })
  @ApiResponse({ status: 200, description: 'Student dashboard data retrieved successfully' })
  async getStudentDashboard(@Req() req: any) {
    return this.dashboardService.getStudentDashboard(req.user.id);
  }

  @Get('principal')
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get unified dashboard data for principal' })
  @ApiResponse({ status: 200, description: 'Principal dashboard data retrieved successfully' })
  async getPrincipalDashboard() {
    return this.dashboardService.getPrincipalDashboard();
  }

  @Get('admin')
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Get unified dashboard data for admin' })
  @ApiResponse({ status: 200, description: 'Admin dashboard data retrieved successfully' })
  async getAdminDashboard(@Req() req: any) {
    return this.dashboardService.getAdminDashboard(req.user.id);
  }
}
