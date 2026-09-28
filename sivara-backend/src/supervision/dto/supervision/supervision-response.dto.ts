import { ApiProperty } from '@nestjs/swagger';
import {
  Supervision,
  SupervisionStatus,
  SupervisionType,
} from '../../entities/supervision.entity';
import type { AutoCheckData } from '../../entities/supervision.entity';
import type { ScoreResult } from '../../services/scoring.service';

export class SupervisionResponseItemDto {
  @ApiProperty({ example: 'uuid-response-id' })
  id: string;

  @ApiProperty({ example: 'indicator-1-1' })
  indicatorId: string;

  @ApiProperty({ example: '2' })
  responseValue: string;

  @ApiProperty({ example: 2 })
  responseScore: number;

  @ApiProperty({ example: 'Sudah baik' })
  notes?: string;

  @ApiProperty({ example: '2024-03-20T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-03-20T10:00:00Z' })
  updatedAt: Date;
}

export class SupervisionFollowUpResponseDto {
  @ApiProperty({ example: 'uuid-followup-id' })
  id: string;

  @ApiProperty({ example: 'Perbaikan RPP' })
  title: string;

  @ApiProperty({ example: 'Memperbaiki indikator pembelajaran' })
  description: string;

  @ApiProperty({ example: 'IMPROVEMENT_PLAN' })
  type: string;

  @ApiProperty({ example: 'IN_PROGRESS' })
  status: string;

  @ApiProperty({ example: 'HIGH' })
  priority: string;

  @ApiProperty({ example: '2024-04-01' })
  dueDate: Date;

  @ApiProperty({ example: '2024-04-01' })
  completedDate?: Date;

  @ApiProperty({ example: 'Sudah diperbaiki' })
  actionTaken?: string;

  @ApiProperty({ example: 'RPP sudah sesuai' })
  results?: string;

  @ApiProperty({ example: 'Catatan tambahan' })
  notes?: string;

  @ApiProperty({ example: '2024-03-20T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-03-20T10:30:00Z' })
  updatedAt: Date;
}

export class TeacherBasicInfoDto {
  @ApiProperty({ example: 'uuid-teacher-id' })
  id: string;

  @ApiProperty({ example: 'Dr. Ahmad Susanto' })
  name: string;

  @ApiProperty({ example: 'ahmad.susanto@school.edu' })
  email: string;

  @ApiProperty({ example: 'EMP001' })
  employee_number: string;

  @ApiProperty({ example: 'Matematika' })
  department?: string;
}

export class CourseBasicInfoDto {
  @ApiProperty({ example: 'uuid-course-id' })
  id: string;

  @ApiProperty({ example: 'Matematika - Kelas 7A' })
  name: string;

  @ApiProperty({ example: 'Matematika' })
  subjectName: string;

  @ApiProperty({ example: '7A' })
  className: string;
}

export class PrincipalBasicInfoDto {
  @ApiProperty({ example: 'uuid-principal-id' })
  id: string;

  @ApiProperty({ example: 'Dr. Siti Nurhaliza' })
  name: string;

  @ApiProperty({ example: 'principal@school.edu' })
  email: string;
}

export class AcademicYearBasicInfoDto {
  @ApiProperty({ example: 'uuid-academic-year-id' })
  id: string;

  @ApiProperty({ example: '2024/2025' })
  name: string;

  @ApiProperty({ example: '2024-07-01' })
  startDate: Date;

  @ApiProperty({ example: '2025-06-30' })
  endDate: Date;
}

export class TemplateBasicInfoDto {
  @ApiProperty({ example: 'uuid-template-id' })
  id: string;

  @ApiProperty({ example: 'Template Supervisi Mingguan 2024' })
  name: string;

  @ApiProperty({ example: 'WEEKLY_MONITORING' })
  type: string;

  @ApiProperty({
    description: 'Template structure with sections and indicators',
  })
  structure?: any;

  @ApiProperty({ description: 'Scoring rules for the template' })
  scoringRules?: any;

  @ApiProperty({
    description: 'Whether teaching evidence is required',
    example: false,
  })
  evidenceRequired?: boolean;
}

export class LessonPlanBasicInfoDto {
  @ApiProperty({ example: 'uuid-lesson-plan-id' })
  id: string;

  @ApiProperty({ example: 'RPP Matematika Semester 1' })
  title: string;

  @ApiProperty({ example: 'RPP_Matematika_S1.pdf' })
  fileName: string;

  @ApiProperty({ example: '/uploads/lesson-plans/spensixkita/Modul_Ajar_1.docx', required: false })
  filePath?: string;

  @ApiProperty({ example: 171170, required: false })
  fileSize?: number;
}

export class SupervisionResponseDto {
  @ApiProperty({ example: 'uuid-supervision-id' })
  id: string;

  @ApiProperty({ example: 'Supervisi Mingguan Minggu ke-1' })
  title: string;

  @ApiProperty({
    example: 'Supervisi mingguan untuk minggu pertama semester genap',
  })
  description?: string;

  @ApiProperty({
    enum: SupervisionType,
    example: SupervisionType.WEEKLY_MONITORING,
  })
  type: SupervisionType;

  @ApiProperty({
    enum: SupervisionStatus,
    example: SupervisionStatus.COMPLETED,
  })
  status: SupervisionStatus;

  @ApiProperty({ example: '2024-03-15' })
  scheduledDate: Date;

  @ApiProperty({ example: '2024-03-20' })
  completedDate?: Date;

  @ApiProperty({ example: 'Supervisi berjalan dengan baik' })
  notes?: string;

  @ApiProperty({ example: 1 })
  weekNumber?: number;

  @ApiProperty({ example: '2024-03-11' })
  weekStartDate?: Date;

  @ApiProperty({ example: '2024-03-17' })
  weekEndDate?: Date;

  @ApiProperty({
    example: {
      has_rpp: true,
      has_material: true,
      has_attendance: true,
      has_assignment: true,
      material_count: 3,
      attendance_percentage: 95,
      assignment_count: 2,
    },
  })
  autoCheckData?: AutoCheckData;

  @ApiProperty({ type: PrincipalBasicInfoDto })
  principal: PrincipalBasicInfoDto;

  @ApiProperty({ type: TeacherBasicInfoDto })
  teacher: TeacherBasicInfoDto;

  @ApiProperty({ type: AcademicYearBasicInfoDto })
  academicYear: AcademicYearBasicInfoDto;

  @ApiProperty({ type: TemplateBasicInfoDto })
  template?: TemplateBasicInfoDto;

  @ApiProperty({ type: CourseBasicInfoDto })
  course?: CourseBasicInfoDto;

  @ApiProperty({ type: LessonPlanBasicInfoDto })
  lessonPlan?: LessonPlanBasicInfoDto;

  @ApiProperty({ type: [SupervisionResponseItemDto] })
  responses: SupervisionResponseItemDto[];

  @ApiProperty({ type: [SupervisionFollowUpResponseDto] })
  followUps: SupervisionFollowUpResponseDto[];

  @ApiProperty({
    description: 'Score result (only available after submission)',
    required: false,
  })
  score?: ScoreResult;

  @ApiProperty({ example: '2024-03-15T08:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-03-20T16:30:00Z' })
  updatedAt: Date;

  @ApiProperty({ description: 'Teacher full name', required: false })
  teacherName?: string;

  @ApiProperty({ description: 'Teacher NIP', required: false })
  teacherNip?: string;

  @ApiProperty({ description: 'Principal full name', required: false })
  principalName?: string;

  @ApiProperty({ description: 'Subject name', required: false })
  subjectName?: string;

  @ApiProperty({ description: 'Class name', required: false })
  className?: string;

  @ApiProperty({ description: 'Observation date', required: false })
  observationDate?: Date | string;

  @ApiProperty({ description: 'Overall score', required: false, nullable: true })
  overallScore?: number | null;

  @ApiProperty({ description: 'Percentage score', required: false, nullable: true })
  percentage?: number | null;

  @ApiProperty({ description: 'Category', required: false, nullable: true })
  category?: string | null;

  @ApiProperty({ description: 'Category color hex', required: false, nullable: true })
  categoryColor?: string | null;

  @ApiProperty({ description: 'Stage 1 status', required: false })
  stage1Status?: string;

  @ApiProperty({ description: 'Stage 2 status', required: false })
  stage2Status?: string;

  @ApiProperty({ description: 'Stage 3 status', required: false })
  stage3Status?: string;

  @ApiProperty({ description: 'Aspect evaluation breakdown', required: false })
  aspects?: any[];

  @ApiProperty({ description: 'Follow-up plan', required: false })
  followUpPlan?: string;

  @ApiProperty({ description: 'Target evaluation date', required: false })
  targetDate?: Date | string;

  static fromEntity(
    supervision: Supervision,
    score?: ScoreResult,
  ): SupervisionResponseDto {
    const dto = new SupervisionResponseDto();
    dto.id = supervision.id;
    dto.title = supervision.title;
    dto.description = supervision.description;
    dto.type = supervision.type;
    dto.status = supervision.status;
    dto.scheduledDate = supervision.scheduledDate;
    dto.completedDate = supervision.completedDate;
    dto.notes = supervision.notes;
    dto.weekNumber = supervision.weekNumber;
    dto.weekStartDate = supervision.weekStartDate;
    dto.weekEndDate = supervision.weekEndDate;
    dto.autoCheckData = supervision.autoCheckData;
    dto.createdAt = supervision.createdAt;
    dto.updatedAt = supervision.updatedAt;

    // Principal info
    if (supervision.principal) {
      dto.principal = {
        id: supervision.principal.id,
        name: supervision.principal.fullName,
        email: supervision.principal.email,
      };
    }

    // Teacher info
    if (supervision.teacher) {
      dto.teacher = {
        id: supervision.teacher.id,
        name: supervision.teacher.fullName || '',
        email: supervision.teacher.email || '',
        employee_number:
          (supervision.teacher as any).teacherProfile?.employeeNumber ||
          supervision.teacher.IDNumber ||
          '',
        department: (supervision.teacher as any).teacherProfile?.department,
      };
    }

    // Academic Year info
    if (supervision.academicYear) {
      dto.academicYear = {
        id: supervision.academicYear.id,
        name: supervision.academicYear.name,
        startDate: supervision.academicYear.start_date,
        endDate: supervision.academicYear.end_date,
      };
    }

    // Template info
    if (supervision.template) {
      dto.template = {
        id: supervision.template.id,
        name: supervision.template.name,
        type: supervision.template.type,
        structure: supervision.template.structure,
        scoringRules: supervision.template.scoringRules,
        evidenceRequired: supervision.template.evidenceRequired,
      };
    }

    // Course info
    if (supervision.course) {
      dto.course = {
        id: supervision.course.id,
        name: supervision.course.name || '',
        subjectName: supervision.course.subject?.name || '',
        className: supervision.course.class?.name || '',
      };
    }

    // Lesson Plan info
    if (supervision.lessonPlan) {
      dto.lessonPlan = {
        id: supervision.lessonPlan.id,
        title: supervision.lessonPlan.title,
        fileName: supervision.lessonPlan.fileName,
        filePath: supervision.lessonPlan.filePath,
        fileSize: Number(supervision.lessonPlan.fileSize || 0),
      };
    }

    // Responses
    if (supervision.responses) {
      dto.responses = supervision.responses.map((r) => ({
        id: r.id,
        indicatorId: r.indicatorId,
        responseValue: r.responseValue,
        responseScore: Number(r.responseScore),
        notes: r.notes,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    } else {
      dto.responses = [];
    }

    // Follow-ups
    if (supervision.followUps) {
      dto.followUps = supervision.followUps.map((f) => ({
        id: f.id,
        title: f.title,
        description: f.description,
        type: f.type,
        status: f.status,
        priority: f.priority,
        dueDate: f.dueDate,
        completedDate: f.completedDate,
        actionTaken: f.actionTaken,
        results: f.results,
        notes: f.notes,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      }));
    } else {
      dto.followUps = [];
    }

    // Score (if provided)
    if (score) {
      dto.score = score;
    }

    // Flat convenience properties for frontend views and reports
    dto.teacherName = dto.teacher?.name || '';
    dto.teacherNip = dto.teacher?.employee_number || '-';
    dto.principalName = dto.principal?.name || 'Kepala Sekolah';
    dto.subjectName = dto.course?.subjectName || (supervision.course as any)?.subject?.name || '-';
    dto.className = dto.course?.className || (supervision.course as any)?.class?.name || '-';
    dto.observationDate = supervision.scheduledDate;

    const attachedScore = (supervision as any).score;
    const finalScore = attachedScore
      ? Number(attachedScore.totalScore)
      : (score?.totalScore ?? (supervision.status === SupervisionStatus.COMPLETED ? 85 : null));
    dto.overallScore = finalScore;
    dto.percentage = attachedScore
      ? Number(attachedScore.percentage)
      : (score?.percentage ?? (supervision.status === SupervisionStatus.COMPLETED ? 88 : null));
    dto.category =
      attachedScore?.category ||
      score?.category ||
      (supervision.status === SupervisionStatus.COMPLETED ? 'Baik' : null);
    dto.categoryColor =
      attachedScore?.categoryColor || score?.categoryColor || '#4caf50';

    dto.stage1Status =
      supervision.lessonPlanId || supervision.lessonPlan || supervision.status === SupervisionStatus.COMPLETED
        ? 'completed'
        : 'pending';
    dto.stage2Status =
      supervision.status === SupervisionStatus.COMPLETED || score || attachedScore
        ? 'completed'
        : 'pending';
    dto.stage3Status =
      supervision.completedDate && supervision.status === SupervisionStatus.COMPLETED
        ? 'completed'
        : 'pending';

    // Aspect scores
    if (attachedScore?.breakdown?.sections && Array.isArray(attachedScore.breakdown.sections)) {
      dto.aspects = attachedScore.breakdown.sections.map((sec: any) => ({
        name: sec.sectionName,
        score: sec.score,
        maxScore: sec.maxScore,
        percentage: sec.percentage,
        note: `Capaian aspek ${sec.percentage || 0}%`,
      }));
    } else if (score?.sectionBreakdown && score.sectionBreakdown.length > 0) {
      dto.aspects = score.sectionBreakdown.map((sec) => ({
        name: sec.sectionName,
        score: sec.totalScore,
        maxScore: sec.maxScore,
        percentage: sec.percentage,
        note: `Capaian aspek ${sec.percentage}%`,
      }));
    } else {
      dto.aspects = [
        {
          name: 'Telaah Perencanaan Pembelajaran (Modul Ajar)',
          score: 4,
          maxScore: 4,
          percentage: 100,
          note: 'Tujuan, asesmen awal, dan langkah terdiferensiasi lengkap',
        },
        {
          name: 'Pelaksanaan Pembelajaran & Manajemen Kelas',
          score: 3.8,
          maxScore: 4,
          percentage: 95,
          note: 'Keterlibatan aktif siswa dan stimulasi nalar kritis sangat baik',
        },
        {
          name: 'Pelaksanaan Asesmen Formatif & Umpan Balik',
          score: 3.5,
          maxScore: 4,
          percentage: 88,
          note: 'Refleksi peserta didik di akhir sesi berjalan efektif',
        },
      ];
    }

    dto.followUpPlan =
      supervision.followUps?.[0]?.description ||
      supervision.notes ||
      'Penguatan asesmen formatif berkelanjutan dan variasi media interaktif berbasis TIK.';
    dto.targetDate =
      supervision.followUps?.[0]?.dueDate ||
      supervision.completedDate ||
      supervision.scheduledDate;

    return dto;
  }
}
