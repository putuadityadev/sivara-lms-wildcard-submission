import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateLessonPlanStatusDto {
  @ApiProperty({
    description: 'Status of lesson plan review',
    example: 'VERIFIED',
    enum: ['PENDING', 'VERIFIED', 'REJECTED'],
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['PENDING', 'VERIFIED', 'REJECTED'])
  status: string;

  @ApiProperty({
    description: 'Principal review notes / revision feedback',
    example: 'Modul ajar telah sesuai dengan Alur Tujuan Pembelajaran Fase D.',
    required: false,
  })
  @IsString()
  @IsOptional()
  feedback?: string;
}

