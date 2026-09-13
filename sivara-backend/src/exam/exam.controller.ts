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
  findAll() {
    return this.examService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  findOne(@Param('id') id: string) {
    return this.examService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateExamDto: UpdateExamDto) {
    return this.examService.updateExam(id, updateExamDto);
  }

  @Delete(':id')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.examService.deleteExam(id);
  }

  @Get(':id/questions')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  getQuestions(@Param('id') id: string) {
    return this.examService.getExamQuestions(id);
  }

  @Post(':id/questions')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  addQuestion(
    @Param('id') id: string,
    @Body() createQuestionDto: CreateQuestionDto,
  ) {
    return this.examService.addQuestion(id, createQuestionDto);
  }

  @Post(':id/questions/bulk')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  addQuestionsBulk(
    @Param('id') id: string,
    @Body('questions') questions: any[],
  ) {
    return this.examService.addQuestionsBulk(id, questions);
  }

  @Patch(':id/questions/:questionId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  updateQuestion(
    @Param('id') examId: string,
    @Param('questionId') questionId: string,
    @Body() body: Partial<CreateQuestionDto>,
  ) {
    return this.examService.updateQuestion(examId, questionId, body);
  }

  @Delete(':id/questions/:questionId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteQuestion(
    @Param('id') examId: string,
    @Param('questionId') questionId: string,
  ) {
    return this.examService.deleteQuestion(examId, questionId);
  }

  @Post(':id/publish')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  publish(@Param('id') id: string) {
    return this.examService.publishExam(id);
  }

  @Patch(':id/toggle-score')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  toggleScorePublished(
    @Param('id') id: string,
    @Body() body: { score_published: boolean },
  ) {
    return this.examService.toggleScorePublished(id, body.score_published);
  }

  @Get(':id/grading')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  getGradingList(@Param('id') id: string) {
    return this.examService.getGradingList(id);
  }

  @Post(':id/sessions/:sessionId/grade')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  submitGrade(
    @Param('id') examId: string,
    @Param('sessionId') sessionId: string,
    @Body() body: { grades: { question_id: string; score: number }[] },
  ) {
    return this.examService.submitGrade(examId, sessionId, body.grades);
  }

  @Get(':id/results')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  getResults(@Param('id') id: string) {
    return this.examService.getResults(id);
  }
}
