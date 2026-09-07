import { Exclude } from 'class-transformer';
import { UserRole } from '../entities/user.entity';
import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: 'uuid-string' })
  id: string;
  @ApiProperty({ example: 'Dr. Siti Nurhaliza' })
  fullName: string;
  @ApiProperty({ example: 'principal@school.edu' })
  email: string;
  @ApiProperty({ enum: UserRole, example: UserRole.PRINCIPAL })
  role: UserRole;
  @ApiProperty({ example: 'ID-12345' })
  IDNumber: string;
  @ApiProperty({ example: null, nullable: true })
  avatarUrl?: string | null;

  @ApiProperty({ example: true })
  isActive?: boolean;

  @ApiProperty({ description: 'Role-specific profile details (teacher or student)', required: false })
  profile?: any;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2026-01-14T00:00:00.000Z',
  })
  createdAt: Date;
  @ApiProperty({
    description: 'Last update timestamp',
    example: '2026-01-14T00:00:00.000Z',
  })
  updatedAt: Date;

  @Exclude()
  password: string;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}

export class CreateUserResponseDto {
  message: string;
  user: UserResponseDto;

  constructor(user: UserResponseDto) {
    this.message = 'User created successfully';
    this.user = user;
  }
}

export class UpdateUserResponseDto {
  message: string;
  user: UserResponseDto;

  constructor(user: UserResponseDto) {
    this.message = 'User updated successfully';
    this.user = user;
  }
}

export class DeleteUserResponseDto {
  message: string;
  deletedId: string; // Changed from number to string

  constructor(deletedId: string) {
    this.message = 'User deleted successfully';
    this.deletedId = deletedId;
  }
}
