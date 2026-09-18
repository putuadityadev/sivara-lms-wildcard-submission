import { ApiProperty } from '@nestjs/swagger';
import { LessonPlan } from '../../entities/lesson-plan.entity';

export class TeacherInfoDto {
  @ApiProperty({ example: 'uuid-teacher-id' })
  id: string;

  @ApiProperty({ example: 'Dr. Ahmad Susanto' })
  fullName: string;

  @ApiProperty({ example: 'ahmad.susanto@school.edu' })
  email: string;

  @ApiProperty({ example: 'EMP001' })
  employeeNumber: string;
}

export class SubjectInfoDto {
  @ApiProperty({ example: 'uuid-subject-id' })
  id: string;

  @ApiProperty({ example: 'Matematika' })
  name: string;

  @ApiProperty({ example: 'MTK' })
  code: string;
}

export class AcademicYearInfoDto {
  @ApiProperty({ example: 'uuid-academic-year-id' })
  id: string;

  @ApiProperty({ example: '2024/2025' })
  name: string;

  @ApiProperty({ example: '2024-07-01' })
  startDate: Date;

  @ApiProperty({ example: '2025-06-30' })
  endDate: Date;
}

export class LessonPlanResponseDto {
  @ApiProperty({ example: 'uuid-lesson-plan-id' })
  id: string;

  @ApiProperty({ example: 'RPP Matematika Semester 1' })
  title: string;

  @ApiProperty({ example: 'Rencana Pelaksanaan Pembelajaran untuk semester 1' })
  description?: string;

  @ApiProperty({ example: '/uploads/tenant-slug/lesson-plans/file.pdf' })
  filePath: string;

  @ApiProperty({ example: 'RPP_Matematika_S1.pdf' })
  fileName: string;

  @ApiProperty({ example: 1024000 })
  fileSize: number;

  @ApiProperty({ example: 'application/pdf' })
  mimeType: string;

  @ApiProperty({ type: TeacherInfoDto })
  teacher: TeacherInfoDto;

  @ApiProperty({ type: SubjectInfoDto })
  subject: SubjectInfoDto;

  @ApiProperty({ type: AcademicYearInfoDto })
  academicYear: AcademicYearInfoDto;

  @ApiProperty({ example: 'VERIFIED' })
  status: string;

  @ApiProperty({ example: 'Modul ajar sudah memenuhi kriteria Kurikulum Merdeka.', required: false })
  feedback?: string;

  @ApiProperty({ example: 'uuid-principal-id', required: false })
  verifiedBy?: string;

  @ApiProperty({ example: '2024-03-15T08:00:00Z', required: false })
  verifiedAt?: Date;

  @ApiProperty({ example: '2024-03-15T08:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-03-15T08:00:00Z' })
  updatedAt: Date;

  static fromEntity(lessonPlan: LessonPlan): LessonPlanResponseDto {
    const dto = new LessonPlanResponseDto();
    dto.id = lessonPlan.id;
    dto.title = lessonPlan.title;
    dto.description = lessonPlan.description;
    dto.filePath = lessonPlan.filePath;
    dto.fileName = lessonPlan.fileName;
    dto.fileSize = lessonPlan.fileSize;
    dto.mimeType = lessonPlan.mimeType;
    dto.status = lessonPlan.status || 'VERIFIED';
    dto.feedback = lessonPlan.feedback;
    dto.verifiedBy = lessonPlan.verifiedBy;
    dto.verifiedAt = lessonPlan.verifiedAt;
    dto.createdAt = lessonPlan.createdAt;
    dto.updatedAt = lessonPlan.updatedAt;

    if (lessonPlan.teacher) {
      dto.teacher = {
        id: lessonPlan.teacher.id,
        fullName: lessonPlan.teacher.fullName || '',
        email: lessonPlan.teacher.email || '',
        employeeNumber:
          (lessonPlan.teacher as any).teacherProfile?.employeeNumber ||
          lessonPlan.teacher.IDNumber ||
          '',
      };
    }

    if (lessonPlan.subject) {
      dto.subject = {
        id: lessonPlan.subject.id,
        name: lessonPlan.subject.name,
        code: lessonPlan.subject.code,
      };
    }

    if (lessonPlan.academicYear) {
      dto.academicYear = {
        id: lessonPlan.academicYear.id,
        name: lessonPlan.academicYear.name,
        startDate: lessonPlan.academicYear.start_date,
        endDate: lessonPlan.academicYear.end_date,
      };
    }

    return dto;
  }
}
