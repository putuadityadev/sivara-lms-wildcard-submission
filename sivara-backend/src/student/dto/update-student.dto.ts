import { PartialType } from '@nestjs/mapped-types';
import { CreateStudentDto } from './create-student.dto';
import {
  IsOptional,
  IsEmail,
  IsString,
  MinLength,
  Matches,
  IsEnum,
} from 'class-validator';
import { StudentGrade } from '../entities/student.entity';

const passwordRegEx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

export class UpdateStudentDto extends PartialType(CreateStudentDto) {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Name must have at least 2 characters.' })
  fullName?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Please provide valid Email.' })
  email?: string;

  @IsOptional()
  @Matches(passwordRegEx, {
    message: `Password must contain Minimum 8 and maximum 20 characters, 
    at least one uppercase letter, 
    one lowercase letter, 
    one number and 
    one special character`,
  })
  password?: string;

  @IsOptional()
  @IsString()
  IDNumber?: string;

  @IsOptional()
  @IsEnum(StudentGrade, {
    message: 'Grade must be one of: 7, 8, 9',
  })
  grade?: StudentGrade;

  @IsOptional()
  @IsString()
  classId?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  parentName?: string;

  @IsOptional()
  @IsString()
  parentPhone?: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  dateOfBirth?: string;
}
