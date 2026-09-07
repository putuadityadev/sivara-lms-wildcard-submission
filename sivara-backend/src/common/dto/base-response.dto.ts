import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BaseResponseDto<T = any> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'OK' })
  message: string;

  @ApiPropertyOptional({ description: 'Response payload' })
  data?: T;

  @ApiProperty({
    description: 'Response generation time (ISO 8601)',
    example: '2026-01-14T00:00:00.000Z',
  })
  timestamp: string;

  @ApiProperty({ example: 200 })
  statusCode: number;

  constructor(
    success: boolean,
    message: string,
    data?: T,
    statusCode: number = 200,
  ) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
    this.statusCode = statusCode;
  }
}

export class SuccessResponseDto<T = any> extends BaseResponseDto<T> {
  constructor(message: string, data?: T, statusCode: number = 200) {
    super(true, message, data, statusCode);
  }
}

export class ErrorResponseDto extends BaseResponseDto {
  @ApiPropertyOptional({ example: 'Bad Request' })
  error?: string;

  constructor(message: string, error?: string, statusCode: number = 400) {
    super(false, message, null, statusCode);
    this.error = error;
  }
}
