import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { SupervisionService } from './supervision.service';
import {
  CreateSupervisionDto,
  UpdateSupervisionDto,
  CreateSupervisionFollowUpDto,
  UpdateSupervisionFollowUpDto,
  SupervisionResponseDto,
} from './dto';
import { SupervisionStatus, SupervisionType } from './entities';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../user/entities/user.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { TenantGuard } from '../multi-tenant/guards';

@ApiTags('supervision')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Academic-Year-Id',
  description: 'Academic year ID for scoping supervision data',
  required: true,
  schema: { type: 'string', format: 'uuid' },
})
@Controller('supervision')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class SupervisionController {
  constructor(private readonly supervisionService: SupervisionService) {}

  // SUPERVISION ENDPOINTS
  @Post()
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Create new supervision' })
  @ApiResponse({
    status: 201,
    description: 'Supervision created successfully',
    type: SupervisionResponseDto,
  })
  create(
    @Body() createSupervisionDto: CreateSupervisionDto,
    @CurrentUser() user: any,
  ): Promise<SupervisionResponseDto> {
    return this.supervisionService.create(createSupervisionDto, user.id);
  }

  @Get()
  @Roles(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all supervisions with filters and pagination' })
  @ApiQuery({
    name: 'principalId',
    required: false,
    description: 'Filter by principal ID',
  })
  @ApiQuery({
    name: 'teacherId',
    required: false,
    description: 'Filter by teacher ID',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: false,
    description: 'Filter by academic year ID',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: SupervisionStatus,
    description: 'Filter by status',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: SupervisionType,
    description: 'Filter by type',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search in title, description, or teacher name',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page (default: 10)',
  })
  @ApiResponse({
    status: 200,
    description: 'Supervisions retrieved successfully',
  })
  findAll(
    @Query('principalId') principalId?: string,
    @Query('teacherId') teacherId?: string,
    @Query('academicYearId') academicYearId?: string,
    @Query('status') status?: SupervisionStatus,
    @Query('type') type?: SupervisionType,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
    @CurrentUser() user?: any,
  ) {
    // Teachers can only see their own supervisions
    if (user.role === UserRole.TEACHER) {
      teacherId = user.id;
    }

    return this.supervisionService.findAll(
      principalId,
      teacherId,
      academicYearId,
      status,
      type,
      search,
      page,
      limit,
    );
  }

  @Get('my-supervisions')
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Get supervisions for current teacher' })
  @ApiResponse({
    status: 200,
    description: 'Teacher supervisions retrieved successfully',
  })
  getMySupervisions(
    @Query('academicYearId') academicYearId?: string,
    @Query('status') status?: SupervisionStatus,
    @Query('type') type?: SupervisionType,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
    @CurrentUser() user?: any,
  ) {
    return this.supervisionService.findAll(
      undefined,
      user.id,
      academicYearId,
      status,
      type,
      undefined,
      page,
      limit,
    );
  }

  @Get(':id')
  @Roles(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get supervision by ID' })
  @ApiResponse({
    status: 200,
    description: 'Supervision retrieved successfully',
    type: SupervisionResponseDto,
  })
  findOne(@Param('id') id: string): Promise<SupervisionResponseDto> {
    return this.supervisionService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Update supervision' })
  @ApiResponse({
    status: 200,
    description: 'Supervision updated successfully',
    type: SupervisionResponseDto,
  })
  update(
    @Param('id') id: string,
    @Body() updateSupervisionDto: UpdateSupervisionDto,
    @CurrentUser() user: any,
  ): Promise<SupervisionResponseDto> {
    return this.supervisionService.update(id, updateSupervisionDto, user.id);
  }

  @Delete(':id')
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Delete supervision' })
  @ApiResponse({ status: 200, description: 'Supervision deleted successfully' })
  remove(@Param('id') id: string, @CurrentUser() user: any): Promise<void> {
    return this.supervisionService.remove(id, user.id);
  }

  // FOLLOW-UP ENDPOINTS
  @Post(':id/follow-ups')
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Create supervision follow-up' })
  @ApiResponse({ status: 201, description: 'Follow-up created successfully' })
  createFollowUp(
    @Param('id') supervisionId: string,
    @Body() createFollowUpDto: CreateSupervisionFollowUpDto,
  ) {
    createFollowUpDto.supervisionId = supervisionId;
    return this.supervisionService.createFollowUp(createFollowUpDto);
  }

  @Patch('follow-ups/:followUpId')
  @Roles(UserRole.PRINCIPAL, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update supervision follow-up' })
  @ApiResponse({ status: 200, description: 'Follow-up updated successfully' })
  updateFollowUp(
    @Param('followUpId') followUpId: string,
    @Body() updateFollowUpDto: UpdateSupervisionFollowUpDto,
    @CurrentUser() user: any,
  ) {
    return this.supervisionService.updateFollowUp(
      followUpId,
      updateFollowUpDto,
      user.id,
    );
  }

  // DASHBOARD ENDPOINTS
  @Get('dashboard/stats')
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Get supervision dashboard statistics' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard statistics retrieved successfully',
  })
  getDashboardStats(
    @Query('academicYearId') academicYearId?: string,
    @CurrentUser() user?: any,
  ) {
    return {
      totalSupervisions: 0,
      completedSupervisions: 0,
      pendingSupervisions: 0,
      upcomingSupervisions: 0,
    };
  }
}
