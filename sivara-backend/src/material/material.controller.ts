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
  ParseUUIDPipe,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { MaterialService } from './material.service';
import {
  CreateMaterialDto,
  UpdateMaterialDto,
  MaterialResponseDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../multi-tenant/guards';

@ApiTags('Materials')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Academic-Year-Id',
  description: 'Academic year ID for scoping material data',
  required: false,
  schema: { type: 'string', format: 'uuid' },
})
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('materials')
export class MaterialController {
  constructor(private readonly materialService: MaterialService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new material' })
  @ApiResponse({
    status: 201,
    description: 'Material created successfully',
    type: MaterialResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Subject or Course not found' })
  async create(
    @Body() createMaterialDto: CreateMaterialDto,
    @Request() req: any,
  ): Promise<MaterialResponseDto> {
    return this.materialService.create(createMaterialDto, req.user?.id);
  }

  @Get()
  @ApiOperation({
    summary:
      'Get all materials (optionally filtered by subject_id, course_id, or created_by)',
  })
  @ApiQuery({
    name: 'subject_id',
    required: false,
    description: 'Filter materials by subject ID',
    type: 'string',
  })
  @ApiQuery({
    name: 'course_id',
    required: false,
    description: 'Filter materials by course ID',
    type: 'string',
  })
  @ApiQuery({
    name: 'created_by',
    required: false,
    description: 'Filter materials by teacher/creator user ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'List of materials retrieved successfully',
    type: [MaterialResponseDto],
  })
  async findAll(
    @Query('subject_id') subjectId?: string,
    @Query('course_id') courseId?: string,
    @Query('created_by') createdBy?: string,
  ): Promise<MaterialResponseDto[]> {
    return this.materialService.findAll({
      subjectId,
      courseId,
      createdBy,
    });
  }

  @Get('course/:courseId')
  @ApiOperation({
    summary:
      'Get materials available for a course (course-scoped + global subject materials)',
  })
  @ApiParam({ name: 'courseId', description: 'Course ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Course materials retrieved successfully',
    type: [MaterialResponseDto],
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async findForCourse(
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ): Promise<MaterialResponseDto[]> {
    return this.materialService.findForCourse(courseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get material by ID with details' })
  @ApiParam({ name: 'id', description: 'Material ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Material retrieved successfully',
    type: MaterialResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Material not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<MaterialResponseDto> {
    return this.materialService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update material by ID' })
  @ApiParam({ name: 'id', description: 'Material ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Material updated successfully',
    type: MaterialResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Material not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - not creator' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMaterialDto: UpdateMaterialDto,
    @Request() req: any,
  ): Promise<MaterialResponseDto> {
    return this.materialService.update(
      id,
      updateMaterialDto,
      req.user?.id,
      req.user?.role,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete material by ID' })
  @ApiParam({ name: 'id', description: 'Material ID', type: 'string' })
  @ApiResponse({
    status: 204,
    description: 'Material deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Material not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - not creator' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: any,
  ): Promise<void> {
    return this.materialService.remove(
      id,
      req.user?.id,
      req.user?.role,
    );
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle material active status' })
  @ApiParam({ name: 'id', description: 'Material ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Material status toggled successfully',
    type: MaterialResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Material not found' })
  async toggleStatus(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<MaterialResponseDto> {
    return this.materialService.toggleStatus(id);
  }

  @Patch(':id/toggle-completion')
  @ApiOperation({ summary: 'Toggle material completion status' })
  @ApiParam({ name: 'id', description: 'Material ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Material completion status toggled successfully',
    type: MaterialResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Material not found' })
  async toggleCompletionStatus(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<MaterialResponseDto> {
    return this.materialService.toggleCompletionStatus(id);
  }
}
