import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBody,
} from '@nestjs/swagger';
import { ClassEnrollmentService } from './class-enrollment.service';
import { CreateClassEnrollmentDto } from './dto/create-class-enrollment.dto';
import { UpdateClassEnrollmentDto } from './dto/update-class-enrollment.dto';
import { ClassEnrollmentResponseDto } from './dto/class-enrollment-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserResponseDto } from '../user/dto/user-response.dto';
import { TenantGuard } from '../multi-tenant/guards';

@ApiTags('Class Enrollment')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('class-enrollments')
export class ClassEnrollmentController {
  constructor(
    private readonly classEnrollmentService: ClassEnrollmentService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new class enrollment',
    description:
      'Enrolls a student into a class if the class exists, the user exists with STUDENT role, the student grade matches the class level, the class is not full, and the student_number is unique within the class.',
  })
  @ApiBody({
    type: CreateClassEnrollmentDto,
    examples: {
      basic: {
        summary: 'Enroll a student into a class',
        value: {
          student_id: '123e4567-e89b-12d3-a456-426614174000',
          class_id: '123e4567-e89b-12d3-a456-426614174001',
          student_number: '01',
          status: 'active',
          enrollment_date: '2024-07-15T00:00:00.000Z',
          notes: 'New student in class 7A',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Class enrollment created successfully',
    type: ClassEnrollmentResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Validation error or domain rule violation (non-student role, grade mismatch, class capacity reached, etc.)',
    schema: {
      example: {
        message: [
          'student_id must be a UUID',
          'User must have student role to be enrolled in a class',
          "Student grade '8' does not match class level '7'. Only students with matching grades can enroll in this class.",
          'Class has reached maximum capacity of 32 students. Current enrollment: 32',
        ],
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
    description:
      'Class, user, or student record not found for provided identifiers',
    schema: {
      examples: {
        classNotFound: {
          summary: 'Class not found',
          value: {
            message:
              "Class with ID '123e4567-e89b-12d3-a456-426614174001' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        userNotFound: {
          summary: 'User not found',
          value: {
            message:
              "Student with ID '123e4567-e89b-12d3-a456-426614174000' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        studentRecordNotFound: {
          summary: 'Student entity not found for user',
          value: {
            message:
              "Student record not found for user ID '123e4567-e89b-12d3-a456-426614174000'",
            error: 'Not Found',
            statusCode: 404,
          },
        },
      },
    },
  })
  @ApiConflictResponse({
    description:
      'Enrollment uniqueness constraints violated (already enrolled or student_number duplicated within class)',
    schema: {
      examples: {
        alreadyEnrolled: {
          summary: 'Student already enrolled in this class',
          value: {
            message: 'Student is already enrolled in this class',
            error: 'Conflict',
            statusCode: 409,
          },
        },
        studentNumberExists: {
          summary: 'Student number already exists in this class',
          value: {
            message: 'Student number already exists in this class',
            error: 'Conflict',
            statusCode: 409,
          },
        },
      },
    },
  })
  async create(
    @Body() createClassEnrollmentDto: CreateClassEnrollmentDto,
  ): Promise<ClassEnrollmentResponseDto> {
    return this.classEnrollmentService.create(createClassEnrollmentDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all class enrollments',
    description:
      'Returns all enrollments ordered by created_at DESC. When includeRelations=true, class and student details are embedded in the response DTO.',
  })
  @ApiQuery({
    name: 'includeRelations',
    required: false,
    type: Boolean,
    description: 'Include class and student details',
  })
  @ApiOkResponse({
    description: 'List of class enrollments',
    type: [ClassEnrollmentResponseDto],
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
  async findAll(
    @Query('includeRelations') includeRelations?: boolean,
  ): Promise<ClassEnrollmentResponseDto[]> {
    return this.classEnrollmentService.findAll(includeRelations);
  }

  @Get('active')
  @ApiOperation({
    summary: 'Get all active enrollments across all classes',
    description:
      'Returns enrollments where status=ACTIVE, ordered by enrollment_date DESC. Class and student relations are always loaded.',
  })
  @ApiOkResponse({
    description: 'List of all active enrollments',
    type: [ClassEnrollmentResponseDto],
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
  async findAllActive(): Promise<ClassEnrollmentResponseDto[]> {
    return this.classEnrollmentService.findAllActive();
  }

  @Get('class/:classId')
  @ApiOperation({ summary: 'Get enrollments by class ID' })
  @ApiParam({
    name: 'classId',
    description: 'Class ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174001',
    },
  })
  @ApiOkResponse({
    description:
      'List of enrollments for the class. If the class does not exist, an empty array is returned (no 404).',
    type: [ClassEnrollmentResponseDto],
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
  async findByClass(
    @Param('classId', ParseUUIDPipe) classId: string,
  ): Promise<ClassEnrollmentResponseDto[]> {
    return this.classEnrollmentService.findByClass(classId);
  }

  @Get('class/:classId/eligible-students')
  @ApiOperation({
    summary: 'Get eligible students for a class based on grade matching',
    description:
      'Returns students with STUDENT role whose grade matches the class level and are not enrolled in any ACTIVE class. Used to find candidates for new enrollments.',
  })
  @ApiParam({
    name: 'classId',
    description: 'Class ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174001',
    },
  })
  @ApiOkResponse({
    description:
      'List of eligible students for the class (not enrolled in any ACTIVE class).',
    type: [UserResponseDto],
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
    schema: {
      example: {
        message:
          "Class with ID '123e4567-e89b-12d3-a456-426614174001' not found",
        error: 'Not Found',
        statusCode: 404,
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
  async getEligibleStudentsForClass(
    @Param('classId', ParseUUIDPipe) classId: string,
  ): Promise<UserResponseDto[]> {
    const eligibleStudents =
      await this.classEnrollmentService.getEligibleStudentsForClass(classId);
    return eligibleStudents.map((student) => {
      const dto = new UserResponseDto(student);
      dto.profile = student.studentProfile || null;
      return dto;
    });
  }

  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get enrollments by student ID' })
  @ApiParam({
    name: 'studentId',
    description: 'Student ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174000',
    },
  })
  @ApiOkResponse({
    description:
      'List of enrollments for the student. If the student does not exist, an empty array is returned (no 404).',
    type: [ClassEnrollmentResponseDto],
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
  async findByStudent(
    @Param('studentId', ParseUUIDPipe) studentId: string,
  ): Promise<ClassEnrollmentResponseDto[]> {
    return this.classEnrollmentService.findByStudent(studentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get class enrollment by ID' })
  @ApiParam({
    name: 'id',
    description: 'Enrollment ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174010',
    },
  })
  @ApiQuery({
    name: 'includeRelations',
    required: false,
    type: Boolean,
    description: 'Include class and student details',
  })
  @ApiOkResponse({
    description: 'Class enrollment details',
    type: ClassEnrollmentResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Enrollment not found',
    schema: {
      example: {
        message:
          "Class enrollment with ID '123e4567-e89b-12d3-a456-426614174010' not found",
        error: 'Not Found',
        statusCode: 404,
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
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('includeRelations') includeRelations?: boolean,
  ): Promise<ClassEnrollmentResponseDto> {
    return this.classEnrollmentService.findOne(id, includeRelations);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update class enrollment',
    description:
      'Updates enrollment fields (status, dates, notes, and optionally class_id/student_id). If class_id changes, current_students will be recalculated for both old and new classes.',
  })
  @ApiParam({
    name: 'id',
    description: 'Enrollment ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174010',
    },
  })
  @ApiBody({
    type: UpdateClassEnrollmentDto,
    examples: {
      updateStatus: {
        summary: 'Update status and notes',
        value: {
          status: 'inactive',
          notes: 'Temporarily inactive',
        },
      },
      updateEndDate: {
        summary: 'Set end_date',
        value: {
          end_date: '2024-12-15T00:00:00.000Z',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Class enrollment updated successfully',
    type: ClassEnrollmentResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Validation error or domain rule violation (non-student role, etc.)',
    schema: {
      example: {
        message: [
          'status must be a valid enum value',
          'User must have student role to be enrolled in a class',
        ],
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiNotFoundResponse({
    description:
      'Enrollment not found, or referenced class/student not found when updating IDs',
    schema: {
      examples: {
        enrollmentNotFound: {
          summary: 'Enrollment not found',
          value: {
            message:
              "Class enrollment with ID '123e4567-e89b-12d3-a456-426614174010' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        classNotFound: {
          summary: 'Referenced class not found',
          value: {
            message:
              "Class with ID '123e4567-e89b-12d3-a456-426614174001' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        studentNotFound: {
          summary: 'Referenced student user not found',
          value: {
            message:
              "Student with ID '123e4567-e89b-12d3-a456-426614174000' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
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
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateClassEnrollmentDto: UpdateClassEnrollmentDto,
  ): Promise<ClassEnrollmentResponseDto> {
    return this.classEnrollmentService.update(id, updateClassEnrollmentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete class enrollment' })
  @ApiParam({
    name: 'id',
    description: 'Enrollment ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174010',
    },
  })
  @ApiOkResponse({
    status: 204,
    description:
      'Enrollment deleted successfully. The class current_students count is recalculated based on remaining ACTIVE enrollments.',
  } as any)
  @ApiNotFoundResponse({
    description: 'Enrollment not found',
    schema: {
      example: {
        message:
          "Class enrollment with ID '123e4567-e89b-12d3-a456-426614174010' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Deletion failed due to internal error',
    schema: {
      example: {
        message: 'Failed to delete class enrollment',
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
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.classEnrollmentService.remove(id);
  }

  @Patch(':id/transfer')
  @ApiOperation({
    summary: 'Transfer student to another class',
    description:
      'Marks the current enrollment as TRANSFERRED with end_date set to now, then creates a new ACTIVE enrollment in the target class using the same student_number. Updates current_students for both classes. Fails if the target class does not exist or the student is already ACTIVE in that class.',
  })
  @ApiParam({
    name: 'id',
    description: 'Source enrollment ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174010',
    },
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['newClassId'],
      properties: {
        newClassId: {
          type: 'string',
          format: 'uuid',
          description: 'Target class ID',
          example: '123e4567-e89b-12d3-a456-426614174020',
        },
        notes: {
          type: 'string',
          description: 'Optional transfer note',
          example: 'Transferred due to schedule change',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Student transferred successfully',
    type: ClassEnrollmentResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Enrollment or target class not found',
    schema: {
      examples: {
        enrollmentNotFound: {
          summary: 'Source enrollment not found',
          value: {
            message:
              "Class enrollment with ID '123e4567-e89b-12d3-a456-426614174010' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        classNotFound: {
          summary: 'Target class not found',
          value: {
            message:
              "Class with ID '123e4567-e89b-12d3-a456-426614174020' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
      },
    },
  })
  @ApiConflictResponse({
    description: 'Student already enrolled in the target class',
    schema: {
      example: {
        message: 'Student is already enrolled in the target class',
        error: 'Conflict',
        statusCode: 409,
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
  async transferStudent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() transferData: { newClassId: string; notes?: string },
  ): Promise<ClassEnrollmentResponseDto> {
    return this.classEnrollmentService.transferStudent(
      id,
      transferData.newClassId,
      transferData.notes,
    );
  }

  @Patch(':id/toggle-status')
  @ApiOperation({
    summary: 'Toggle enrollment status (active/inactive)',
    description:
      'Toggles status between ACTIVE and INACTIVE. When deactivating, end_date is set to now; when re-activating, end_date is cleared. current_students is recalculated for the class.',
  })
  @ApiParam({
    name: 'id',
    description: 'Enrollment ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '123e4567-e89b-12d3-a456-426614174010',
    },
  })
  @ApiOkResponse({
    description: 'Enrollment status toggled successfully',
    type: ClassEnrollmentResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Enrollment not found',
    schema: {
      example: {
        message:
          "Class enrollment with ID '123e4567-e89b-12d3-a456-426614174010' not found",
        error: 'Not Found',
        statusCode: 404,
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
  async toggleStatus(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ClassEnrollmentResponseDto> {
    return this.classEnrollmentService.toggleStatus(id);
  }
}
