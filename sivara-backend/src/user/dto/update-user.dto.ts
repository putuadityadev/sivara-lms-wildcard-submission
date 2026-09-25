import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsEnum,
  IsEmail,
  IsString,
  MinLength,
  Matches,
} from 'class-validator';
import { UserRole } from '../entities/user.entity';

const passwordRegEx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({
    description: 'Full name of the user',
    example: 'Dr. Siti Nurhaliza',
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Name must have at least 2 characters.' })
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Email address (must be unique)',
    example: 'principal@school.edu',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Please provide valid Email.' })
  email?: string;

  @ApiPropertyOptional({
    description:
      'New password (will be stored as bcrypt hash). Must match password rules enforced by validation.',
    example: 'N3wP@ssw0rd!',
  })
  @IsOptional()
  @Matches(passwordRegEx, {
    message: `Password must contain Minimum 8 and maximum 20 characters, 
    at least one uppercase letter, 
    one lowercase letter, 
    one number and 
    one special character`,
  })
  password?: string;

  @ApiPropertyOptional({
    description: 'User role',
    enum: UserRole,
    example: UserRole.TEACHER,
  })
  @IsOptional()
  @IsEnum(UserRole, {
    message: 'Role must be one of: ADMIN, PRINCIPAL, TEACHER, STUDENT',
  })
  role?: UserRole;

  @ApiPropertyOptional({
    description: 'ID number (must be unique)',
    example: 'ID-12345',
  })
  @IsOptional()
  @IsString()
  IDNumber?: string;

  @ApiPropertyOptional({
    description: 'Nomor telepon kontak',
    example: '081234567890',
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiPropertyOptional({
    description: 'Jenis kelamin (L / P)',
    example: 'L',
  })
  @IsOptional()
  @IsString()
  gender?: string;
}
