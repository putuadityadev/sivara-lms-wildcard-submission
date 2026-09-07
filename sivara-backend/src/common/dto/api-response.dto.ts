import { ApiProperty } from '@nestjs/swagger';

/**
 * Standard API Response wrapper
 * Provides consistent response format across all endpoints
 */
export class ApiResponseDto<T> {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Response message',
    example: 'Operation completed successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Response data',
  })
  data: T;

  constructor(data: T, message: string, success: boolean = true) {
    this.success = success;
    this.message = message;
    this.data = data;
  }
}
