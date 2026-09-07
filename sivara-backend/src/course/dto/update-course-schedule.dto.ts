import { PartialType } from '@nestjs/swagger';
import { CreateCourseScheduleDto } from './create-course-schedule.dto';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateCourseScheduleDto extends PartialType(
  CreateCourseScheduleDto,
) {
  @ApiPropertyOptional({
    description: 'Schedule active status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
