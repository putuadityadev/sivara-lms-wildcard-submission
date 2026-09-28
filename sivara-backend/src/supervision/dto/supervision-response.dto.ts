import { ApiProperty } from '@nestjs/swagger';
import {
  SupervisionStatus,
  SupervisionType,
} from '../entities/supervision.entity';
import {
  FollowUpStatus,
  FollowUpType,
  FollowUpPriority,
} from '../entities/supervision-follow-up.entity';

export class SupervisionResponseItemDto {
  @ApiProperty({ description: 'Response ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({
    description: 'Indicator ID from template',
    example: 'uuid-string',
  })
  indicatorId: string;

  @ApiProperty({ description: 'Response value', example: '2', required: false })
  responseValue?: string;

  @ApiProperty({ description: 'Response score', example: 3, required: false })
  responseScore?: number;

  @ApiProperty({
    description: 'Evaluation notes',
    example: 'Sudah baik namun perlu perbaikan pada indikator',
    required: false,
  })
  notes?: string;

  @ApiProperty({ description: 'Created date', example: '2024-03-15T08:00:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated date', example: '2024-03-18T10:30:00Z' })
  updatedAt: Date;
}

export class SupervisionFollowUpResponseDto {
  @ApiProperty({ description: 'Follow-up ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({
    description: 'Follow-up title',
    example: 'Perbaikan RPP Matematika',
  })
  title: string;

  @ApiProperty({
    description: 'Follow-up description',
    example: 'Memperbaiki indikator pembelajaran pada RPP Matematika',
  })
  description: string;

  @ApiProperty({
    description: 'Follow-up type',
    enum: FollowUpType,
    example: FollowUpType.IMPROVEMENT_PLAN,
  })
  type: FollowUpType;

  @ApiProperty({
    description: 'Follow-up status',
    enum: FollowUpStatus,
    example: FollowUpStatus.IN_PROGRESS,
  })
  status: FollowUpStatus;

  @ApiProperty({
    description: 'Follow-up priority',
    enum: FollowUpPriority,
    example: FollowUpPriority.HIGH,
  })
  priority: FollowUpPriority;

  @ApiProperty({ description: 'Due date', example: '2024-04-01' })
  dueDate: Date;

  @ApiProperty({
    description: 'Completed date',
    example: '2024-03-28',
    required: false,
  })
  completedDate?: Date;

  @ApiProperty({
    description: 'Action taken',
    example: 'Guru telah memperbaiki indikator pembelajaran',
    required: false,
  })
  actionTaken?: string;

  @ApiProperty({
    description: 'Results achieved',
    example: 'RPP sudah sesuai dengan standar yang ditetapkan',
    required: false,
  })
  results?: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Perlu monitoring lebih lanjut',
    required: false,
  })
  notes?: string;

  @ApiProperty({ description: 'Created date', example: '2024-03-15T08:00:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated date', example: '2024-03-28T14:20:00Z' })
  updatedAt: Date;
}

export class TeacherBasicInfoDto {
  @ApiProperty({ description: 'Teacher ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: 'Teacher name', example: 'Dr. Ahmad Susanto' })
  name: string;

  @ApiProperty({
    description: 'Teacher email',
    example: 'ahmad.susanto@school.edu',
  })
  email: string;

  @ApiProperty({
    description: 'Employee number',
    example: 'EMP001',
    required: false,
  })
  employee_number?: string;

  @ApiProperty({
    description: 'Department',
    example: 'Matematika',
    required: false,
  })
  department?: string;
}

export class PrincipalBasicInfoDto {
  @ApiProperty({ description: 'Principal ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: 'Principal name', example: 'Dr. Siti Nurhaliza' })
  name: string;

  @ApiProperty({
    description: 'Principal email',
    example: 'principal@school.edu',
  })
  email: string;
}

export class AcademicYearBasicInfoDto {
  @ApiProperty({ description: 'Academic Year ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: 'Academic Year name', example: '2024/2025' })
  name: string;

  @ApiProperty({ description: 'Start date', example: '2024-07-01' })
  startDate: Date;

  @ApiProperty({ description: 'End date', example: '2025-06-30' })
  endDate: Date;
}

export class SupervisionResponseDto {
  @ApiProperty({ description: 'Supervision ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({
    description: 'Supervision title',
    example: 'Supervisi Mingguan Minggu ke-1',
  })
  title: string;

  @ApiProperty({
    description: 'Supervision description',
    example: 'Supervisi mingguan untuk minggu pertama',
    required: false,
  })
  description?: string;

  @ApiProperty({
    description: 'Supervision type',
    enum: SupervisionType,
    example: SupervisionType.WEEKLY_MONITORING,
  })
  type: SupervisionType;

  @ApiProperty({
    description: 'Supervision status',
    enum: SupervisionStatus,
    example: SupervisionStatus.COMPLETED,
  })
  status: SupervisionStatus;

  @ApiProperty({ description: 'Scheduled date', example: '2024-03-15' })
  scheduledDate: Date;

  @ApiProperty({
    description: 'Completed date',
    example: '2024-03-20',
    required: false,
  })
  completedDate?: Date;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Supervisi berjalan dengan baik',
    required: false,
  })
  notes?: string;

  @ApiProperty({
    description:
      'Principal information (optional for auto-generated supervisions)',
    type: PrincipalBasicInfoDto,
    required: false,
  })
  principal?: PrincipalBasicInfoDto;

  @ApiProperty({
    description: 'Teacher information',
    type: TeacherBasicInfoDto,
  })
  teacher: TeacherBasicInfoDto;

  @ApiProperty({
    description: 'Academic Year information',
    type: AcademicYearBasicInfoDto,
  })
  academicYear: AcademicYearBasicInfoDto;

  @ApiProperty({
    description: 'Supervision responses',
    type: [SupervisionResponseItemDto],
  })
  responses: SupervisionResponseItemDto[];

  @ApiProperty({
    description: 'Supervision follow-ups',
    type: [SupervisionFollowUpResponseDto],
  })
  followUps: SupervisionFollowUpResponseDto[];

  @ApiProperty({ description: 'Created date', example: '2024-03-15T08:00:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated date', example: '2024-03-20T16:30:00Z' })
  updatedAt: Date;
}

export class SupervisionListResponseDto {
  @ApiProperty({ description: 'Supervision ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({
    description: 'Supervision title',
    example: 'Supervisi Mingguan Minggu ke-1',
  })
  title: string;

  @ApiProperty({
    description: 'Supervision type',
    enum: SupervisionType,
    example: SupervisionType.WEEKLY_MONITORING,
  })
  type: SupervisionType;

  @ApiProperty({
    description: 'Supervision status',
    enum: SupervisionStatus,
    example: SupervisionStatus.COMPLETED,
  })
  status: SupervisionStatus;

  @ApiProperty({ description: 'Scheduled date', example: '2024-03-15' })
  scheduledDate: Date;

  @ApiProperty({
    description: 'Completed date',
    example: '2024-03-20',
    required: false,
  })
  completedDate?: Date;

  @ApiProperty({
    description: 'Teacher information',
    type: TeacherBasicInfoDto,
  })
  teacher: TeacherBasicInfoDto;

  @ApiProperty({
    description: 'Academic Year information',
    type: AcademicYearBasicInfoDto,
  })
  academicYear: AcademicYearBasicInfoDto;

  @ApiProperty({ description: 'Teacher full name', required: false })
  teacherName?: string;

  @ApiProperty({ description: 'Teacher NIP/ID', required: false })
  teacherNip?: string;

  @ApiProperty({ description: 'Principal full name', required: false })
  principalName?: string;

  @ApiProperty({ description: 'Subject name', required: false })
  subjectName?: string;

  @ApiProperty({ description: 'Class name', required: false })
  className?: string;

  @ApiProperty({ description: 'Overall score', required: false, nullable: true })
  overallScore?: number | null;

  @ApiProperty({ description: 'Score percentage', required: false, nullable: true })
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

  @ApiProperty({ description: 'Created date', example: '2024-03-15T08:00:00Z' })
  createdAt: Date;
}
