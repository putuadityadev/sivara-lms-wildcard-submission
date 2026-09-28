import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../multi-tenant/guards/tenant.guard';
import { CourseSessionService } from './course-session.service';
import { CreateCourseSessionDto } from './dto/create-course-session.dto';
import { UpdateCourseSessionDto } from './dto/update-course-session.dto';
import { GenerateSessionsDto } from './dto/generate-sessions.dto';
import { CourseSessionResponseDto } from './dto/course-session-response.dto';
import { SuccessResponseDto } from '../common/dto/base-response.dto';

@ApiTags('Course Sessions')
@Controller('courses/:courseId/sessions')
@UseGuards(TenantGuard, JwtAuthGuard)
@ApiBearerAuth('access-token')
export class CourseSessionController {
  constructor(private readonly sessionService: CourseSessionService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all sessions for course timeline',
    description:
      'Returns all meetings/sessions in sequence with topics, journal status, and attached materials.',
  })
  @ApiOkResponse({ type: [CourseSessionResponseDto] })
  async getSessions(
    @Param('courseId') courseId: string,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto[]>> {
    const data = await this.sessionService.findByCourse(courseId);
    return new SuccessResponseDto('Sessions retrieved successfully', data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single session detail' })
  @ApiOkResponse({ type: CourseSessionResponseDto })
  async getSession(
    @Param('id') id: string,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto>> {
    const data = await this.sessionService.findOne(id);
    return new SuccessResponseDto('Session detail retrieved successfully', data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Manually create a single course session' })
  @ApiCreatedResponse({ type: CourseSessionResponseDto })
  async createSession(
    @Param('courseId') courseId: string,
    @Body() dto: CreateCourseSessionDto,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto>> {
    const data = await this.sessionService.create(courseId, dto);
    return new SuccessResponseDto('Session created successfully', data);
  }

  @Post('generate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Auto-generate semester sessions from weekly schedules',
    description:
      'Generates N sessions (default 14) matching the course schedules starting from startDate, skipping holidays.',
  })
  @ApiCreatedResponse({ type: [CourseSessionResponseDto] })
  async generateSessions(
    @Param('courseId') courseId: string,
    @Body() dto: GenerateSessionsDto,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto[]>> {
    const data = await this.sessionService.generateSessions(courseId, dto);
    return new SuccessResponseDto(
      'Sessions generated successfully from routine schedule',
      data,
    );
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update session (fill journal, attach materials, update status)',
  })
  @ApiOkResponse({ type: CourseSessionResponseDto })
  async updateSession(
    @Param('id') id: string,
    @Body() dto: UpdateCourseSessionDto,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto>> {
    const data = await this.sessionService.update(id, dto);
    return new SuccessResponseDto('Session updated successfully', data);
  }

  @Patch(':id/complete')
  @ApiOperation({
    summary: 'Mark session as completed with teacher journal notes',
  })
  @ApiOkResponse({ type: CourseSessionResponseDto })
  async completeSession(
    @Param('id') id: string,
    @Body('journalNotes') journalNotes?: string,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto>> {
    const data = await this.sessionService.completeSession(id, journalNotes);
    return new SuccessResponseDto('Session marked as completed', data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a course session' })
  async removeSession(
    @Param('id') id: string,
  ): Promise<SuccessResponseDto<{ success: boolean; id: string }>> {
    const data = await this.sessionService.remove(id);
    return new SuccessResponseDto('Session removed successfully', data);
  }

  @Post(':id/materials')
  @ApiOperation({ summary: 'Link material to session' })
  @ApiOkResponse({ type: CourseSessionResponseDto })
  async linkMaterial(
    @Param('id') sessionId: string,
    @Body('materialId') materialId: string,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto>> {
    const data = await this.sessionService.addMaterialToSession(
      sessionId,
      materialId,
    );
    return new SuccessResponseDto(
      'Material linked to session successfully',
      data,
    );
  }

  @Delete(':id/materials/:materialId')
  @ApiOperation({ summary: 'Unlink material from session' })
  @ApiOkResponse({ type: CourseSessionResponseDto })
  async unlinkMaterial(
    @Param('id') sessionId: string,
    @Param('materialId') materialId: string,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto>> {
    const data = await this.sessionService.removeMaterialFromSession(
      sessionId,
      materialId,
    );
    return new SuccessResponseDto(
      'Material unlinked from session successfully',
      data,
    );
  }
}

@ApiTags('Course Sessions Direct')
@Controller('course-sessions')
@UseGuards(TenantGuard, JwtAuthGuard)
@ApiBearerAuth('access-token')
export class CourseSessionDirectController {
  constructor(private readonly sessionService: CourseSessionService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get single session detail directly by session ID' })
  @ApiOkResponse({ type: CourseSessionResponseDto })
  async getSessionDirect(
    @Param('id') id: string,
  ): Promise<SuccessResponseDto<CourseSessionResponseDto>> {
    const data = await this.sessionService.findOne(id);
    return new SuccessResponseDto('Session detail retrieved successfully', data);
  }
}


