import { IsNotEmpty, IsOptional, IsUUID, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class AssignPlottingDto {
  @ApiProperty({ description: 'Academic Year ID' })
  @IsUUID()
  @IsNotEmpty()
  academic_year_id: string;

  @ApiProperty({ description: 'Subject ID' })
  @IsUUID()
  @IsNotEmpty()
  subject_id: string;

  @ApiProperty({ description: 'Class ID' })
  @IsUUID()
  @IsNotEmpty()
  class_id: string;

  @ApiPropertyOptional({
    description: 'Teacher ID (null to unassign)',
    nullable: true,
  })
  @Transform(({ value }) => (!value || value === '' ? null : value))
  @IsOptional()
  @ValidateIf(
    (o) =>
      o.teacher_id !== null &&
      o.teacher_id !== undefined &&
      o.teacher_id !== '',
  )
  @IsUUID()
  teacher_id?: string | null;
}

export class BatchAssignPlottingDto {
  @ApiProperty({ description: 'Academic Year ID' })
  @IsUUID()
  @IsNotEmpty()
  academic_year_id: string;

  @ApiProperty({ description: 'Subject ID' })
  @IsUUID()
  @IsNotEmpty()
  subject_id: string;

  @ApiProperty({ description: 'List of Class IDs', type: [String] })
  @IsNotEmpty()
  class_ids: string[];

  @ApiProperty({ description: 'Teacher ID' })
  @IsUUID()
  @IsNotEmpty()
  teacher_id: string;
}
