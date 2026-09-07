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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { extname } from 'path';
import type { Request, Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { MaterialDetailService } from './material-detail.service';
import {
  CreateMaterialDetailDto,
  UpdateMaterialDetailDto,
  MaterialDetailResponseDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { StorageService } from '../storage/storage.service';

@ApiTags('Material Details')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('material-details')
export class MaterialDetailController {
  constructor(
    private readonly materialDetailService: MaterialDetailService,
    private readonly storageService: StorageService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new material detail' })
  @ApiResponse({
    status: 201,
    description: 'Material detail created successfully',
    type: MaterialDetailResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Material not found' })
  async create(
    @Body() createMaterialDetailDto: CreateMaterialDetailDto,
  ): Promise<MaterialDetailResponseDto> {
    return this.materialDetailService.create(createMaterialDetailDto);
  }

  @Post('upload-pdf')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
          cb(null, true);
        } else {
          cb(new BadRequestException('Only PDF files are allowed'), false);
        }
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
    }),
  )
  @ApiOperation({ summary: 'Upload PDF file for material detail' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'PDF uploaded and material detail created successfully',
    type: MaterialDetailResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid file or bad request' })
  async uploadPdf(
    @UploadedFile() file: Express.Multer.File,
    @Body()
    createDto: Omit<CreateMaterialDetailDto, 'file_path' | 'content_type'>,
    @Req() req: any,
  ): Promise<MaterialDetailResponseDto> {
    if (!file) {
      throw new BadRequestException('PDF file is required');
    }

    // Extract tenant slug from request context
    const tenantSlug = req?.tenantContext?.slug || 'default';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = extname(file.originalname);
    const key = `uploads/${tenantSlug}/materials/${file.fieldname}-${uniqueSuffix}${ext}`;

    const fileUrl = await this.storageService.uploadFile(
      file.buffer,
      key,
      file.mimetype,
    );

    const createMaterialDetailDto: CreateMaterialDetailDto = {
      ...createDto,
      content_type: 'pdf' as any,
      file_path: fileUrl,
      file_size: file.size,
      file_type: file.mimetype,
    };

    return this.materialDetailService.create(createMaterialDetailDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all material details' })
  @ApiResponse({
    status: 200,
    description: 'List of material details retrieved successfully',
    type: [MaterialDetailResponseDto],
  })
  async findAll(): Promise<MaterialDetailResponseDto[]> {
    return this.materialDetailService.findAll();
  }

  @Get('by-material/:materialId')
  @ApiOperation({ summary: 'Get material details by material ID' })
  @ApiParam({ name: 'materialId', description: 'Material ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description:
      'List of material details for the material retrieved successfully',
    type: [MaterialDetailResponseDto],
  })
  @ApiResponse({ status: 404, description: 'Material not found' })
  async findByMaterialId(
    @Param('materialId', ParseUUIDPipe) materialId: string,
  ): Promise<MaterialDetailResponseDto[]> {
    return this.materialDetailService.findByMaterialId(materialId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get material detail by ID' })
  @ApiParam({ name: 'id', description: 'Material detail ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Material detail retrieved successfully',
    type: MaterialDetailResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Material detail not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<MaterialDetailResponseDto> {
    return this.materialDetailService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update material detail by ID' })
  @ApiParam({ name: 'id', description: 'Material detail ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Material detail updated successfully',
    type: MaterialDetailResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Material detail not found' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMaterialDetailDto: UpdateMaterialDetailDto,
  ): Promise<MaterialDetailResponseDto> {
    return this.materialDetailService.update(id, updateMaterialDetailDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete material detail by ID' })
  @ApiParam({ name: 'id', description: 'Material detail ID', type: 'string' })
  @ApiResponse({
    status: 204,
    description: 'Material detail deleted successfully',
    type: MaterialDetailResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Material detail not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.materialDetailService.remove(id);
  }

  @Patch('reorder/:materialId')
  @ApiOperation({ summary: 'Reorder material details for a material' })
  @ApiParam({ name: 'materialId', description: 'Material ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Material details reordered successfully',
    type: [MaterialDetailResponseDto],
  })
  @ApiResponse({ status: 404, description: 'Material not found' })
  async reorder(
    @Param('materialId', ParseUUIDPipe) materialId: string,
    @Body() body: { detailIds: string[] },
  ): Promise<MaterialDetailResponseDto[]> {
    return this.materialDetailService.reorder(materialId, body.detailIds);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download material file' })
  @ApiParam({ name: 'id', description: 'Material detail ID', type: 'string' })
  async download(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response) {
    const material = await this.materialDetailService.findOne(id);
    if (!material || !material.file_path) {
      throw new BadRequestException('File not found');
    }

    let key = material.file_path;
    if (key.startsWith('http')) {
      const uploadsIndex = key.indexOf('uploads/');
      if (uploadsIndex !== -1) {
        key = key.substring(uploadsIndex);
      }
    }

    try {
      const stream = await this.storageService.getFileStream(key);
      stream.pipe(res);
    } catch {
      throw new BadRequestException('Could not retrieve file');
    }
  }
}
