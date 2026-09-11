import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
  Delete,
  ForbiddenException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AssignmentService } from './assignment.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { AssignmentResponseDto } from './dto/assignment-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole, User } from '../user/entities/user.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { TenantGuard } from '../multi-tenant/guards';

@ApiTags('Assignments')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Academic-Year-Id',
  description: 'Academic year ID for scoping assignment data',
  required: false,
  schema: { type: 'string', format: 'uuid' },
})
@Controller('assignments')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  @Post()
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Create a new assignment' })
  @ApiResponse({
    status: 201,
    description: 'Assignment created successfully',
    type: AssignmentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async create(
    @Body() createAssignmentDto: CreateAssignmentDto,
  ): Promise<AssignmentResponseDto> {
    const assignment = await this.assignmentService.create(createAssignmentDto);
    return new AssignmentResponseDto(assignment);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all assignments for the selected academic year (scoped to teacher if role is TEACHER)',
  })
  @ApiResponse({
    status: 200,
    description: 'Assignments retrieved successfully',
    type: [AssignmentResponseDto],
  })
  async findAll(@CurrentUser() user?: User): Promise<AssignmentResponseDto[]> {
    const teacherId = user && user.role === UserRole.TEACHER ? user.id : undefined;
    const assignments = await this.assignmentService.findAll(teacherId);
    return assignments.map((a) => new AssignmentResponseDto(a));
  }


  @Get('my-assignments')
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Get assignments for the current student' })
  @ApiResponse({
    status: 200,
    description: 'My assignments retrieved successfully',
    type: [AssignmentResponseDto],
  })
  async getMyAssignments(
    @CurrentUser() user: User,
  ): Promise<AssignmentResponseDto[]> {
    const assignments = await this.assignmentService.findByStudent(user.id);
    return assignments.map((a) => new AssignmentResponseDto(a));
  }

  @Get('course/:courseId')
  @ApiOperation({
    summary:
      'Get all assignments for a specific course (optionally filtered by sessionId)',
  })
  @ApiParam({ name: 'courseId', description: 'Course ID' })
  @ApiQuery({ name: 'sessionId', required: false, type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Course assignments retrieved successfully',
    type: [AssignmentResponseDto],
  })
  async findByCourse(
    @Param('courseId') courseId: string,
    @Query('sessionId') sessionId?: string,
  ): Promise<AssignmentResponseDto[]> {
    const assignments = await this.assignmentService.findByCourse(
      courseId,
      sessionId,
    );
    return assignments.map((a) => new AssignmentResponseDto(a));
  }

  @Get('student/:studentId')
  @Roles(UserRole.STUDENT, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get all assignments for a specific student' })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student assignments retrieved successfully',
    type: [AssignmentResponseDto],
  })
  async findByStudent(
    @Param('studentId') studentId: string,
    @CurrentUser() user: User,
  ): Promise<AssignmentResponseDto[]> {
    if (user.role === UserRole.STUDENT && user.id !== studentId) {
      throw new ForbiddenException('You can only view your own assignments');
    }
    const assignments = await this.assignmentService.findByStudent(studentId);
    return assignments.map((a) => new AssignmentResponseDto(a));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get assignment by ID' })
  @ApiParam({ name: 'id', description: 'Assignment ID' })
  @ApiResponse({
    status: 200,
    description: 'Assignment retrieved successfully',
    type: AssignmentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Assignment not found' })
  async findOne(@Param('id') id: string): Promise<AssignmentResponseDto> {
    const assignment = await this.assignmentService.findOne(id);
    return new AssignmentResponseDto(assignment);
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Update assignment by ID' })
  @ApiParam({ name: 'id', description: 'Assignment ID' })
  @ApiResponse({
    status: 200,
    description: 'Assignment updated successfully',
    type: AssignmentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Assignment not found' })
  async update(
    @Param('id') id: string,
    @Body() updateAssignmentDto: UpdateAssignmentDto,
  ): Promise<AssignmentResponseDto> {
    const assignment = await this.assignmentService.update(
      id,
      updateAssignmentDto,
    );
    return new AssignmentResponseDto(assignment);
  }

  @Delete(':id')
  @Roles(UserRole.TEACHER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete assignment by ID' })
  @ApiParam({ name: 'id', description: 'Assignment ID' })
  @ApiResponse({
    status: 204,
    description: 'Assignment deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Assignment not found' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.assignmentService.remove(id);
  }

  @Post('course/:courseId')
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Create assignment for a specific course' })
  @ApiParam({ name: 'courseId', description: 'Course ID' })
  @ApiResponse({
    status: 201,
    description: 'Assignment created successfully',
    type: AssignmentResponseDto,
  })
  async createFromCourse(
    @Param('courseId') courseId: string,
    @Body() createAssignmentDto: Omit<CreateAssignmentDto, 'courseId'>,
  ): Promise<AssignmentResponseDto> {
    const assignmentDto = { ...createAssignmentDto, courseId } as CreateAssignmentDto;
    const assignment = await this.assignmentService.create(assignmentDto);
    return new AssignmentResponseDto(assignment);
  }
}
