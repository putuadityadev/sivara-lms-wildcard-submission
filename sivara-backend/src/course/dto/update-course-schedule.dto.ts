import { PartialType, ApiPropertyOptional } from "@nestjs/swagger";
import { CreateCourseScheduleDto } from './create-course-schedule.dto';
import { IsBoolean, IsOptional } from 'class-validator';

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
