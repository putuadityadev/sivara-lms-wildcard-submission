import { IsOptional, IsString, IsInt, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum TeacherSortField {
  FULL_NAME = 'fullName',
  EMAIL = 'email',
  ID_NUMBER = 'IDNumber',
  CREATED_AT = 'createdAt',
}

export class TeacherQueryDto {
  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Search term for name, email, or IDNumber',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Sort by field',
    enum: TeacherSortField,
    default: TeacherSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(TeacherSortField)
  sortBy?: string = TeacherSortField.CREATED_AT;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: ['ASC', 'DESC'],
    default: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';

  @IsOptional()
  all?: any;

  @IsOptional()
  @IsString()
  academic_year_id?: string;

  @IsOptional()
  @IsString()
  academicYearId?: string;
}
