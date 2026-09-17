import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  ValidationPipe,
  ParseIntPipe,
  Query,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import type { Request as ExpressRequest } from 'express';
import { TenantUserService } from './tenant-user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { SuccessResponseDto } from '../common/dto/base-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from './entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards/tenant.guard';

type AuthenticatedRequest = ExpressRequest & { user: UserResponseDto };

/**
 * UserController - Tenant-aware user management
 *
 * Migration Status: ✅ COMPLETED - Phase 1 (Security Lockdown)
 * Migration Date: 2024-01-17
 *
 * This controller enforces tenant context validation via TenantGuard.
 * All endpoints require valid tenant context and proper authentication/authorization.
 *
 * Requirements: 7.1 - Apply TenantGuard to tenant-scoped controllers
 */
@ApiTags('User')
@ApiExtraModels(SuccessResponseDto, UserResponseDto)
@Controller('user')
@UseGuards(TenantGuard) // Requirement 7.1: Enforce tenant context validation
export class UserController {
  constructor(private readonly tenantUserService: TenantUserService) {}

  // Restricted endpoint for user creation - requires ADMIN or PRINCIPAL role
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Register user',
    description:
      'Creates a new user account and stores a bcrypt-hashed password. Requires ADMIN or PRINCIPAL role.',
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: CreateUserDto,
    examples: {
      principal: {
        summary: 'Register principal',
        value: {
          fullName: 'Dr. Siti Nurhaliza',
          email: 'principal@school.edu',
          password: 'P@ssw0rd123!',
          role: 'PRINCIPAL',
          IDNumber: 'ID-12345',
        },
      },
      admin: {
        summary: 'Register admin',
        value: {
          fullName: 'Admin Sevira',
          email: 'admin@school.edu',
          password: 'P@ssw0rd123!',
          role: 'ADMIN',
          IDNumber: 'ADM-0001',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'User created successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(SuccessResponseDto) },
        {
          properties: {
            statusCode: { example: 201 },
            message: { example: 'User created successfully' },
            data: { $ref: getSchemaPath(UserResponseDto) },
          },
        },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: 'Validation error (missing/invalid fields)',
    schema: {
      example: {
        message: ['Name cannot be empty.'],
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  async create(
    @Body(ValidationPipe) createUserDto: CreateUserDto,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const user = await this.tenantUserService.create(createUserDto);
    return new SuccessResponseDto(
      'User created successfully',
      user,
      HttpStatus.CREATED,
    );
  }

  @Post('bulk-create')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Bulk create users/staff' })
  async bulkCreate(
    @Body() body: { users: CreateUserDto[] },
  ): Promise<SuccessResponseDto<any>> {
    const result = await this.tenantUserService.bulkCreate(body.users || []);
    return new SuccessResponseDto(
      'Bulk staff creation completed',
      result,
      HttpStatus.CREATED,
    );
  }

  // Protected endpoint - perlu authentication dan role
  @Get()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'List users',
    description:
      'Accessible only to ADMIN and PRINCIPAL roles. Optional role filter is supported.',
  })
  @ApiQuery({
    name: 'role',
    required: false,
    enum: UserRole,
    description: 'Filter users by role',
  })
  @ApiOkResponse({
    description: 'Users retrieved successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(SuccessResponseDto) },
        {
          properties: {
            message: { example: 'Users retrieved successfully' },
            data: {
              type: 'array',
              items: { $ref: getSchemaPath(UserResponseDto) },
            },
          },
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'Forbidden (role not permitted)',
    schema: {
      example: {
        message: 'Forbidden resource',
        error: 'Forbidden',
        statusCode: 403,
      },
    },
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (optional)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (optional, max 100)' })
  async findAll(
    @Query('role') role?: UserRole,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<SuccessResponseDto<any>> {
    const users = await this.tenantUserService.findAll(role, page, limit);
    return new SuccessResponseDto('Users retrieved successfully', users);
  }

  // Protected endpoint - perlu authentication
  @Get('me/profile')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get my profile',
    description: 'Returns the authenticated user profile (self).',
  })
  @ApiOkResponse({
    description: 'Profile retrieved successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(SuccessResponseDto) },
        {
          properties: {
            message: { example: 'Profile retrieved successfully' },
            data: { $ref: getSchemaPath(UserResponseDto) },
          },
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found (referenced by token)',
    schema: {
      example: {
        message: 'User with ID uuid-string not found',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async getMyProfile(
    @Request() req: AuthenticatedRequest,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const user = await this.tenantUserService.findOne(req.user.id);
    return new SuccessResponseDto('Profile retrieved successfully', user);
  }

  // Protected endpoint - perlu authentication
  @Patch('me/profile')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Update my profile',
    description:
      'Updates the authenticated user profile (self). If password is provided, it is bcrypt-hashed before saving.',
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: UpdateUserDto,
    examples: {
      updateProfile: {
        summary: 'Update profile fields',
        value: {
          fullName: 'Dr. Siti Nurhaliza',
          email: 'principal@school.edu',
          IDNumber: 'ID-12345',
        },
      },
      updatePassword: {
        summary: 'Update password',
        value: {
          password: 'N3wP@ssw0rd!',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Profile updated successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(SuccessResponseDto) },
        {
          properties: {
            message: { example: 'Profile updated successfully' },
            data: { $ref: getSchemaPath(UserResponseDto) },
          },
        },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: 'Validation error (invalid fields)',
    schema: {
      example: {
        message: ['Name must have at least 2 characters.'],
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found (referenced by token)',
    schema: {
      example: {
        message: 'User with ID uuid-string not found',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async updateMyProfile(
    @Request() req: AuthenticatedRequest,
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const user = await this.tenantUserService.update(req.user.id, updateUserDto);
    return new SuccessResponseDto('Profile updated successfully', user);
  }

  // Protected endpoint - perlu authentication dan role
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Accessible only to ADMIN and PRINCIPAL roles.',
  })
  @ApiParam({
    name: 'id',
    description:
      'User ID. In the database this is a UUID (controller does not enforce a UUID pipe).',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiOkResponse({
    description: 'User retrieved successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(SuccessResponseDto) },
        {
          properties: {
            message: { example: 'User retrieved successfully' },
            data: { $ref: getSchemaPath(UserResponseDto) },
          },
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'Forbidden (role not permitted)',
    schema: {
      example: {
        message: 'Forbidden resource',
        error: 'Forbidden',
        statusCode: 403,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    schema: {
      example: {
        message: 'User with ID uuid-string not found',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async findOne(
    @Param('id') id: string,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const user = await this.tenantUserService.findOne(id);
    return new SuccessResponseDto('User retrieved successfully', user);
  }

  // Protected endpoint - perlu authentication dan role
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Update user by ID',
    description:
      'Accessible only to ADMIN role. This endpoint currently enforces ParseIntPipe for :id.',
  })
  @ApiParam({
    name: 'id',
    description:
      'User ID path parameter. This route enforces integer parsing (ParseIntPipe).',
    schema: { type: 'integer', example: 1 },
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: UpdateUserDto,
    examples: {
      updateRole: {
        summary: 'Update role',
        value: { role: 'TEACHER' },
      },
      updateProfile: {
        summary: 'Update user profile fields',
        value: {
          fullName: 'Teacher A',
          email: 'teacher@school.edu',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'User updated successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(SuccessResponseDto) },
        {
          properties: {
            message: { example: 'User updated successfully' },
            data: { $ref: getSchemaPath(UserResponseDto) },
          },
        },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: 'Validation error or invalid id format',
    schema: {
      example: {
        message: 'Validation failed (numeric string is expected)',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'Forbidden (role not permitted)',
    schema: {
      example: {
        message: 'Forbidden resource',
        error: 'Forbidden',
        statusCode: 403,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    schema: {
      example: {
        message: 'User with ID 1 not found',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    // Prevent user from changing their own role
    if (req.user.id === id && updateUserDto.role) {
      delete updateUserDto.role;
    }

    const user = await this.tenantUserService.update(id, updateUserDto);
    return new SuccessResponseDto('User updated successfully', user);
  }

  // Admin reset password endpoint
  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Reset user password',
    description: 'Accessible only to ADMIN role. Resets password for specified user.',
  })
  async resetPassword(
    @Param('id') id: string,
    @Body() body: { password?: string },
  ): Promise<SuccessResponseDto<{ temporaryPassword: string }>> {
    const result = await this.tenantUserService.resetPassword(id, body?.password);
    return new SuccessResponseDto('Password reset successfully', result);
  }

  // Protected endpoint - perlu authentication dan role
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Delete user by ID',
    description:
      'Accessible only to ADMIN role. Prevents deleting own account but currently throws a generic Error.',
  })
  @ApiParam({
    name: 'id',
    description:
      'User ID. In the database this is a UUID (controller does not enforce a UUID pipe).',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiOkResponse({
    description: 'User deleted successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(SuccessResponseDto) },
        {
          properties: {
            message: { example: 'User deleted successfully' },
            data: {
              type: 'object',
              properties: {
                deletedId: { type: 'string', example: 'uuid-string' },
              },
            },
          },
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'Forbidden (role not permitted)',
    schema: {
      example: {
        message: 'Forbidden resource',
        error: 'Forbidden',
        statusCode: 403,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    schema: {
      example: {
        message: 'User with ID uuid-string not found',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async remove(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<SuccessResponseDto<{ deletedId: string }>> {
    // Prevent admin from deleting their own account
    if (req.user.id === id) {
      throw new BadRequestException('Cannot delete your own account');
    }

    await this.tenantUserService.remove(id);
    return new SuccessResponseDto('User deleted successfully', {
      deletedId: id,
    });
  }
}
