import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ExamService } from './exam.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { UserRole } from '../user/entities/user.entity';

@Controller('teacher/exams')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Post()
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  create(@Req() req, @Body() createExamDto: CreateExamDto) {
    return this.examService.createExam(req.user.id, createExamDto);
  }

  @Get()
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  findAll(@Req() req) {
    return this.examService.findAll(req.user);
  }

  @Get(':id')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  findOne(@Req() req, @Param('id') id: string) {
    return this.examService.findOne(id, req.user);
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  update(@Req() req, @Param('id') id: string, @Body() updateExamDto: UpdateExamDto) {
    return this.examService.updateExam(id, updateExamDto, req.user);
  }

  @Delete(':id')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Req() req, @Param('id') id: string) {
    return this.examService.deleteExam(id, req.user);
  }

  @Get(':id/questions')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  getQuestions(@Req() req, @Param('id') id: string) {
    return this.examService.getExamQuestions(id, req.user);
  }

  @Post(':id/questions')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  addQuestion(
    @Req() req,
    @Param('id') id: string,
    @Body() createQuestionDto: CreateQuestionDto,
  ) {
    return this.examService.addQuestion(id, createQuestionDto, req.user);
  }

  @Post(':id/questions/bulk')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  addQuestionsBulk(
    @Req() req,
    @Param('id') id: string,
    @Body('questions') questions: any[],
  ) {
    return this.examService.addQuestionsBulk(id, questions, req.user);
  }

  @Patch(':id/questions/:questionId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  updateQuestion(
    @Req() req,
    @Param('id') examId: string,
    @Param('questionId') questionId: string,
    @Body() body: Partial<CreateQuestionDto>,
  ) {
    return this.examService.updateQuestion(examId, questionId, body, req.user);
  }

  @Delete(':id/questions/:questionId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteQuestion(
    @Req() req,
    @Param('id') examId: string,
    @Param('questionId') questionId: string,
  ) {
    return this.examService.deleteQuestion(examId, questionId, req.user);
  }

  @Post(':id/publish')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  publish(@Req() req, @Param('id') id: string) {
    return this.examService.publishExam(id, req.user);
  }

  @Patch(':id/toggle-score')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  toggleScorePublished(
    @Req() req,
    @Param('id') id: string,
    @Body() body: { score_published: boolean },
  ) {
    return this.examService.toggleScorePublished(id, body.score_published, req.user);
  }

  @Get(':id/grading')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  getGradingList(@Req() req, @Param('id') id: string) {
    return this.examService.getGradingList(id, req.user);
  }

  @Post(':id/sessions/:sessionId/grade')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  submitGrade(
    @Req() req,
    @Param('id') examId: string,
    @Param('sessionId') sessionId: string,
    @Body() body: { grades: { question_id: string; score: number }[] },
  ) {
    return this.examService.submitGrade(examId, sessionId, body.grades, req.user);
  }

  @Get(':id/results')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  getResults(@Req() req, @Param('id') id: string) {
    return this.examService.getResults(id, req.user);
  }

  @Post(':id/sessions/:sessionId/reset')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  resetSession(
    @Req() req,
    @Param('id') examId: string,
    @Param('sessionId') sessionId: string,
    @Body() body?: { reason?: string },
  ) {
    return this.examService.resetExamSession(examId, sessionId, req.user, body?.reason);
  }
}
