import {
  IsString,
  IsEmail,
  MinLength,
  Matches,
  IsOptional,
  IsNotEmpty,
  IsEnum,
} from 'class-validator';
import { StudentGrade } from '../entities/student.entity';

// Password validation regex - same as user DTO
const passwordRegEx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

export class CreateStudentDto {
  @IsString()
  @MinLength(2, { message: 'Name must have at least 2 characters.' })
  @IsNotEmpty({ message: 'Full name cannot be empty.' })
  fullName: string;

  @IsEmail({}, { message: 'Please provide valid Email.' })
  @IsNotEmpty({ message: 'Email cannot be empty.' })
  email: string;

  @Matches(passwordRegEx, {
    message: `Password must contain Minimum 8 and maximum 20 characters, 
    at least one uppercase letter, 
    one lowercase letter, 
    one number and 
    one special character`,
  })
  @IsNotEmpty({ message: 'Password cannot be empty.' })
  password: string;

  @IsOptional()
  @IsString()
  IDNumber?: string;

  @IsEnum(StudentGrade, {
    message: 'Grade must be one of: 7, 8, 9',
  })
  @IsNotEmpty({ message: 'Grade cannot be empty.' })
  grade: StudentGrade;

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
