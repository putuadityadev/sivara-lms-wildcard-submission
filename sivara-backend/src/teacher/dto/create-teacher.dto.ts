import {
  IsString,
  IsEmail,
  MinLength,
  Matches,
  IsOptional,
} from 'class-validator';

// Password validation regex - same as user DTO
const passwordRegEx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

export class CreateTeacherDto {
  @IsString()
  @MinLength(2, { message: 'Name must have at least 2 characters.' })
  fullName: string;

  @IsEmail({}, { message: 'Please provide valid Email.' })
  email: string;

  @Matches(passwordRegEx, {
    message: `Password must contain Minimum 8 and maximum 20 characters, 
    at least one uppercase letter, 
    one lowercase letter, 
    one number and 
    one special character`,
  })
  password: string;

  @IsOptional()
  @IsString()
  IDNumber?: string;
}
