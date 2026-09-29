import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ExamExecutionService } from './exam-execution.service';
import { TokenVerificationDto, SyncDraftDto } from './dto/student-exam.dto';
import { ExamWithStatusResponseDto } from './dto/exam-with-status-response.dto';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { UserRole } from '../user/entities/user.entity';

@Controller('student-exams')
@ApiTags('Student Exams')
@Throttle({
  short: { limit: 30, ttl: 1000 },
  medium: { limit: 120, ttl: 10000 },
  long: { limit: 400, ttl: 60000 },
})
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class ExamExecutionController {
  constructor(private readonly executionService: ExamExecutionService) {}

  @Get('with-status')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Get student exam list with status',
    description:
      'Returns a list of all published exams for the authenticated student with enriched status information including display_status, time_until_start_ms, and time_until_end_ms. Implements Requirements 1.1-1.8, 10.1, 10.2.',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved exam list with status',
    type: [ExamWithStatusResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not a student',
  })
  @ApiResponse({
    status: 404,
    description: 'Student record not found',
  })
  getStudentExamsWithStatus(@Req() req): Promise<ExamWithStatusResponseDto[]> {
    return this.executionService.findStudentExamsWithStatus(req.user.id);
  }

  @Get()
  @Roles(UserRole.STUDENT)
  listExams(@Req() req) {
    return this.executionService.findStudentExams(req.user.id);
  }

  @Post('start-by-token')
  @Roles(UserRole.STUDENT)
  startByToken(@Req() req, @Body() dto: TokenVerificationDto) {
    return this.executionService.startByToken(req.user.id, dto);
  }

  @Post(':id/start')
  @Roles(UserRole.STUDENT)
  startExam(
    @Req() req,
    @Param('id') id: string,
    @Body() dto: TokenVerificationDto,
  ) {
    return this.executionService.verifyTokenAndStart(req.user.id, id, dto);
  }

  @Get(':id/questions')
  @Roles(UserRole.STUDENT)
  getQuestions(@Req() req, @Param('id') id: string) {
    return this.executionService.getQuestions(req.user.id, id);
  }

  @Patch(':id/draft-sync')
  @Roles(UserRole.STUDENT)
  syncDraft(@Req() req, @Param('id') id: string, @Body() dto: SyncDraftDto) {
    return this.executionService.syncDraft(req.user.id, id, dto);
  }

  @Post(':id/submit')
  @Roles(UserRole.STUDENT)
  submitExam(
    @Req() req,
    @Param('id') id: string,
    @Body()
    body?: {
      answers?: Array<{
        question_id: string;
        answer?: string;
        selected_option?: string;
        is_flagged?: boolean;
      }>;
    },
  ) {
    // Requires tenant context in request
    const tenantId = req.tenantContext?.tenantId || req.headers['x-tenant-id'];
    return this.executionService.submitExam(
      req.user.id,
      id,
      tenantId,
      body?.answers,
    );
  }
}
