import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLessonPlanDto {
  @ApiProperty({
    description: 'Teacher ID',
    example: 'uuid-teacher-id',
  })
  @IsUUID()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty({
    description: 'Subject ID',
    example: 'uuid-subject-id',
  })
  @IsUUID()
  @IsNotEmpty()
  subjectId: string;

  @ApiProperty({
    description: 'Academic Year ID',
    example: 'uuid-academic-year-id',
  })
  @IsUUID()
  @IsNotEmpty()
  academicYearId: string;

  @ApiProperty({
    description: 'Lesson plan title',
    example: 'RPP Matematika Semester 1',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Lesson plan description',
    example: 'Rencana Pelaksanaan Pembelajaran untuk semester 1',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}
