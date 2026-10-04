import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Res,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { extname } from 'path';
import { StorageService } from '../storage/storage.service';
import { ExamService } from './exam.service';
import { ExamResultsExportService } from './services/exam-results-export.service';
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
  constructor(
    private readonly examService: ExamService,
    private readonly storageService: StorageService,
    private readonly exportService: ExamResultsExportService,
  ) {}

  @Post('upload-image')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp|gif|svg\+xml)$/i)) {
          return cb(
            new BadRequestException(
              'Hanya format gambar (JPG, PNG, WebP, GIF, SVG) yang diperbolehkan',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async uploadQuestionImage(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    if (!file) {
      throw new BadRequestException('Berkas gambar wajib diunggah');
    }

    const tenantSlug = req?.tenantContext?.slug || 'default';
    const fileExt = extname(file.originalname).toLowerCase() || '.png';
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 9);
    const key = `${tenantSlug}/exams/images/${timestamp}_${randomId}${fileExt}`;

    const url = await this.storageService.uploadFile(
      file.buffer,
      key,
      file.mimetype,
    );

    return {
      success: true,
      url,
      key,
    };
  }

  @Post()
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  create(@Req() req, @Body() createExamDto: CreateExamDto) {
    return this.examService.createExam(req.user.id, createExamDto);
  }

  @Post('batch')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  createBatch(@Req() req, @Body() createBatchDto: any) {
    return this.examService.createExamBatch(req.user.id, createBatchDto);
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

  @Get(':id/results/export-readiness')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  getExportReadiness(@Req() req, @Param('id') id: string) {
    return this.exportService.getExportReadiness(id, req.user);
  }

  @Get(':id/results/export')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  async exportResults(
    @Req() req,
    @Param('id') id: string,
    @Query('delimiter') delimiter: string,
    @Query('require_complete') requireComplete: string,
    @Query('include_absent') includeAbsent: string,
    @Query('scope') scope: 'exam' | 'group',
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.exportService.exportExamResultsCsv(id, req.user, {
      delimiter: delimiter || ',',
      requireComplete: requireComplete === 'true',
      includeAbsent: includeAbsent !== 'false',
      scope: scope || 'exam',
    });

    const safeFilename = encodeURIComponent(result.filename);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${result.filename}"; filename*=UTF-8''${safeFilename}`,
    );
    res.status(200).send(result.csvContent);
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
