import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Patch,
  UploadedFile,
  UseInterceptors,
  Req,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { AssignmentSubmissionService } from './assignment-submission.service';
import { CreateAssignmentSubmissionDto } from './dto/create-assignment-submission.dto';
import { UpdateAssignmentSubmissionDto } from './dto/update-assignment-submission.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole } from '../user/entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards';
import { memoryStorage } from 'multer';
import { extname } from 'path';
import { StorageService } from '../storage/storage.service';

const submissionMulterOptions = {
  storage: memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB max limit to protect memory
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: any) => {
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/zip',
      'application/x-zip-compressed',
    ];
    if (
      allowedMimes.includes(file.mimetype) ||
      Boolean(file.originalname.match(/\.(pdf|doc|docx|ppt|pptx|xls|xlsx|txt|zip|jpg|jpeg|png|webp)$/i))
    ) {
      cb(null, true);
    } else {
      cb(
        new BadRequestException(
          'Format berkas tidak didukung. Harap unggah berkas PDF, Word, Excel, PPT, Gambar, atau ZIP (maks. 25MB).',
        ),
        false,
      );
    }
  },
};

@Controller('assignment-submissions')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class AssignmentSubmissionController {
  constructor(
    private readonly assignmentSubmissionService: AssignmentSubmissionService,
    private readonly storageService: StorageService,
  ) {}

  @Post()
  @Roles(UserRole.STUDENT)
  @UseInterceptors(FileInterceptor('file', submissionMulterOptions))
  async create(
    @Body() createAssignmentSubmissionDto: CreateAssignmentSubmissionDto,
    @CurrentUser() user: User,
    @UploadedFile() file?: Express.Multer.File,
    @Req() req?: any,
  ) {
    let filename: string | undefined;

    if (file) {
      const tenantSlug = req?.tenantContext?.slug || 'default';
      const ext = extname(file.originalname);
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const key = `uploads/${tenantSlug}/assignments/${file.fieldname}-${uniqueSuffix}${ext}`;

      filename = await this.storageService.uploadFile(
        file.buffer,
        key,
        file.mimetype,
      );
    }

    return this.assignmentSubmissionService.create(
      createAssignmentSubmissionDto,
      user.id,
      filename,
    );
  }

  @Get('assignment/:assignmentId')
  @Roles(UserRole.TEACHER, UserRole.STUDENT)
  findByAssignment(
    @Param('assignmentId') assignmentId: string,
    @CurrentUser() user: User,
  ) {
    return this.assignmentSubmissionService.findByAssignment(
      assignmentId,
      undefined,
      user,
    );
  }

  @Get('student/:studentId')
  @Roles(UserRole.TEACHER, UserRole.STUDENT)
  findByStudent(
    @Param('studentId') studentId: string,
    @CurrentUser() user: User,
  ) {
    return this.assignmentSubmissionService.findByStudent(studentId, user);
  }

  @Get('my-submissions')
  @Roles(UserRole.STUDENT)
  async getMySubmissions(@CurrentUser() user: User) {
    return this.assignmentSubmissionService.findByStudent(user.id, user);
  }

  @Get(':id')
  @Roles(UserRole.TEACHER, UserRole.STUDENT)
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.assignmentSubmissionService.findOne(id, user);
  }

  @Patch(':id/grade')
  @Roles(UserRole.TEACHER)
  grade(
    @Param('id') id: string,
    @Body()
    gradeDto: {
      score: number;
      feedback?: string;
      remarks?: string;
      status: string;
    },
  ) {
    return this.assignmentSubmissionService.grade(
      id,
      gradeDto.score,
      gradeDto.feedback,
      gradeDto.remarks,
      gradeDto.status,
    );
  }

  @Patch('assignment/:assignmentId/bulk-grade')
  @Roles(UserRole.TEACHER)
  bulkGrade(
    @Param('assignmentId') assignmentId: string,
    @Body()
    bulkDto: {
      grades: Array<{
        submissionId: string;
        score: number;
        feedback?: string;
        remarks?: string;
        status?: string;
      }>;
    },
    @CurrentUser() teacher: User,
  ) {
    return this.assignmentSubmissionService.bulkGrade(
      assignmentId,
      bulkDto.grades,
      teacher,
    );
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER, UserRole.STUDENT)
  @UseInterceptors(FileInterceptor('file', submissionMulterOptions))
  async update(
    @Param('id') id: string,
    @Body() updateAssignmentSubmissionDto: UpdateAssignmentSubmissionDto,
    @CurrentUser() user: User,
    @UploadedFile() file?: Express.Multer.File,
    @Req() req?: any,
  ) {
    let filename: string | undefined;

    if (file) {
      const tenantSlug = req?.tenantContext?.slug || 'default';
      const ext = extname(file.originalname);
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const key = `uploads/${tenantSlug}/assignments/${file.fieldname}-${uniqueSuffix}${ext}`;

      filename = await this.storageService.uploadFile(
        file.buffer,
        key,
        file.mimetype,
      );
    }

    return this.assignmentSubmissionService.update(
      id,
      updateAssignmentSubmissionDto,
      user,
      filename,
    );
  }

  @Get(':id/download')
  @Roles(UserRole.TEACHER, UserRole.STUDENT)
  async download(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Res() res: Response,
  ) {
    return this.streamSubmissionFile(id, user, res, 'attachment');
  }

  @Get(':id/view')
  @Roles(UserRole.TEACHER, UserRole.STUDENT)
  async view(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Res() res: Response,
  ) {
    return this.streamSubmissionFile(id, user, res, 'inline');
  }

  private async streamSubmissionFile(
    id: string,
    user: User,
    res: Response,
    disposition: 'attachment' | 'inline',
  ) {
    const submission = await this.assignmentSubmissionService.findOne(id, user);
    if (!submission || !submission.filePath) {
      throw new BadRequestException('File not found');
    }

    try {
      const { stream, contentType, contentLength } =
        await this.storageService.getStoredFile(submission.filePath);
      const fileName = encodeURIComponent(
        submission.filePath.split('?')[0].split('/').pop() || 'jawaban',
      );
      res.setHeader(
        'Content-Disposition',
        `${disposition}; filename="${fileName}"; filename*=UTF-8''${fileName}`,
      );
      if (contentType) res.setHeader('Content-Type', contentType);
      if (contentLength) res.setHeader('Content-Length', contentLength);
      stream.pipe(res);
    } catch {
      throw new BadRequestException('Could not retrieve file');
    }
  }
}
