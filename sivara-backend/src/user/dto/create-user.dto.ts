import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../entities/user.entity';

const passwordRegEx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

export class CreateUserDto {
  @ApiProperty({
    description: 'Full name of the user',
    example: 'Dr. Siti Nurhaliza',
  })
  @IsString()
  @MinLength(2, { message: 'Name must have at least 2 characters.' })
  @IsNotEmpty({ message: 'Name cannot be empty.' })
  fullName: string;

  @ApiProperty({
    description: 'Email address (must be unique)',
    example: 'principal@school.edu',
  })
  @IsNotEmpty()
  @IsEmail({}, { message: 'Please provide valid Email.' })
  email: string;

  @ApiProperty({
    description:
      'Account password (will be stored as bcrypt hash). Must match password rules enforced by validation.',
    example: 'P@ssw0rd123!',
  })
  @IsNotEmpty()
  @Matches(passwordRegEx, {
    message: `Password must contain Minimum 8 and maximum 20 characters, 
    at least one uppercase letter, 
    one lowercase letter, 
    one number and 
    one special character`,
  })
  password: string;

  @ApiProperty({
    description: 'User role',
    enum: UserRole,
    example: UserRole.PRINCIPAL,
  })
  @IsEnum(UserRole, {
    message: 'Role must be one of: ADMIN, PRINCIPAL, TEACHER, STUDENT',
  })
  role: UserRole;

  @ApiProperty({
    description: 'ID number (unique identifier, auto-generated if omitted)',
    example: 'ID-12345',
    required: false,
  })
  @IsOptional()
  @IsString()
  IDNumber?: string;

  @ApiProperty({
    description: 'Nomor telepon kontak (opsional)',
    example: '081234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({
    description: 'Jenis kelamin (L / P)',
    example: 'L',
    required: false,
  })
  @IsOptional()
  @IsString()
  gender?: string;
}
