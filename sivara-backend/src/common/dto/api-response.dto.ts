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

  @ApiProperty({
    description: 'Response generation time (ISO 8601)',
  })
  timestamp: string;

  @ApiProperty({ example: 200 })
  statusCode: number;

  constructor(
    data: T,
    message: string,
    success: boolean = true,
    statusCode: number = 200,
  ) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
    this.statusCode = statusCode;
  }
}
