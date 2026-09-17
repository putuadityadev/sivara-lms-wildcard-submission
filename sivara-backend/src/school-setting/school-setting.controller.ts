import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Query,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { extname } from 'path';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { SchoolSettingService } from './school-setting.service';
import { UpdateSchoolSettingDto } from './dto/update-school-setting.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { UserRole } from '../user/entities/user.entity';
import { SuccessResponseDto } from '../common/dto/base-response.dto';
import { StorageService } from '../storage/storage.service';

@ApiTags('School Settings')
@Controller('school')
@UseGuards(TenantGuard)
export class SchoolSettingController {
  constructor(
    private readonly schoolSettingService: SchoolSettingService,
    private readonly storageService: StorageService,
  ) {}

  private formatUrl(url?: string | null): string | null {
    if (!url) return null;
    if (
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('data:')
    ) {
      if (url.includes('.r2.dev/')) {
        const key = url.split('.r2.dev/')[1];
        return `/api/storage/${key}`;
      }
      return url;
    }
    if (url.startsWith('/api/storage/')) {
      return url;
    }
    return `/api/storage/${url.replace(/^\/+/, '')}`;
  }

  @Get('public')
  @ApiOperation({ summary: 'Get public school profile for login and branding' })
  async getPublicSettings() {
    const s = await this.schoolSettingService.getSettings();
    return new SuccessResponseDto('Public school settings retrieved successfully', {
      schoolName: s.schoolName,
      educationLevel: s.educationLevel,
      schoolStatus: s.schoolStatus,
      accreditation: s.accreditation,
      headmasterName: s.headmasterName,
      address: s.address,
      city: s.city,
      province: s.province,
      phone: s.phone,
      email: s.email,
      website: s.website,
      logoUrl: this.formatUrl(s.logoUrl),
      backgroundUrl: this.formatUrl(s.backgroundUrl),
    });
  }

  @Get('settings')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT)
  @ApiOperation({ summary: 'Get school profile and operational settings' })
  async getSettings() {
    const settings = await this.schoolSettingService.getSettings();
    return new SuccessResponseDto('School settings retrieved successfully', {
      ...settings,
      logoUrl: this.formatUrl(settings.logoUrl),
      backgroundUrl: this.formatUrl(settings.backgroundUrl),
    });
  }

  @Patch('settings')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update school profile and operational settings' })
  async updateSettings(@Body() updateDto: UpdateSchoolSettingDto) {
    const updated = await this.schoolSettingService.updateSettings(updateDto);
    return new SuccessResponseDto('School settings updated successfully', {
      ...updated,
      logoUrl: this.formatUrl(updated.logoUrl),
      backgroundUrl: this.formatUrl(updated.backgroundUrl),
    });
  }

  @Post('settings/media')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Upload school logo or background image' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp|svg\+xml)$/)) {
          return cb(
            new BadRequestException(
              'Only image files (JPG, PNG, WebP, SVG) are allowed',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async uploadMedia(
    @UploadedFile() file: Express.Multer.File,
    @Query('type') type: 'logo' | 'background',
    @Req() req: any,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const tenantSlug = req?.tenantContext?.slug || 'default';
    const fileExt = extname(file.originalname).toLowerCase();
    const mediaType = type === 'background' ? 'background' : 'logo';
    // Isolated key per tenant (ISS-013)
    const key = `tenants/${tenantSlug}/branding/${mediaType}-${Date.now()}${fileExt}`;

    // Check and cleanup old file to prevent orphan files in R2 (ISS-014)
    try {
      const currentSettings = await this.schoolSettingService.getSettings();
      const oldUrl = mediaType === 'background' ? currentSettings?.backgroundUrl : currentSettings?.logoUrl;
      if (oldUrl && !oldUrl.startsWith('data:')) {
        const oldKey = oldUrl
          .replace(/^(https?:\/\/[^\/]+)?\/?(api\/)?storage\/?/, '')
          .split('?')[0];
        if (oldKey) {
          await this.storageService.deleteFile(oldKey).catch(() => {});
        }
      }
    } catch {
      // Non-blocking cleanup
    }

    let url: string;
    try {
      url = await this.storageService.uploadFile(
        file.buffer,
        key,
        file.mimetype,
      );
    } catch {
      // Fallback local data URI if cloud storage credentials unavailable
      const base64 = file.buffer.toString('base64');
      url = `data:${file.mimetype};base64,${base64}`;
    }

    // Automatically update setting with new URL
    const updatePayload: UpdateSchoolSettingDto =
      mediaType === 'background' ? { backgroundUrl: url } : { logoUrl: url };
    await this.schoolSettingService.updateSettings(updatePayload);

    return new SuccessResponseDto('Media uploaded successfully', {
      url: this.formatUrl(url),
      type: mediaType,
    });
  }
}
