import {
  Controller,
  Get,
  Req,
  Res,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { join, resolve } from 'path';
import { existsSync, createReadStream } from 'fs';
import { StorageService } from './storage.service';

@Controller('storage')
export class StorageController {
  private readonly logger = new Logger(StorageController.name);

  constructor(private readonly storageService: StorageService) {}

  @Get('*')
  async getFile(@Req() req: Request, @Res() res: Response) {
    const rawKey = (req.params as any)?.[0] || (req.params as any)?.['0'] || req.url;
    // Strip leading slashes, api/storage or storage prefixes
    const key = decodeURIComponent(
      String(rawKey)
        .replace(/^\/+/, '')
        .replace(/^(api\/)?storage\/?/, '')
        .split('?')[0],
    );
    if (!key) {
      throw new NotFoundException('Asset key not found');
    }

    // Security Check: Path Traversal prevention
    if (key.includes('..') || key.includes('\0')) {
      throw new ForbiddenException('Invalid asset key: path traversal detected');
    }

    // Determine cache policy: only public school branding assets get public cache
    const isPublicBranding =
      key.startsWith('school-assets/') ||
      key.includes('/branding/') ||
      key.startsWith('public/');

    const cacheControlHeader = isPublicBranding
      ? 'public, max-age=86400'
      : 'private, no-cache, no-store, must-revalidate';

    // Try reading stream from R2 bucket
    try {
      const { stream, contentType, contentLength } =
        await this.storageService.getFileStreamWithMetadata(key);

      if (contentType) {
        res.setHeader('Content-Type', contentType);
      }
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }
      res.setHeader('Cache-Control', cacheControlHeader);
      stream.pipe(res);
      return;
    } catch {
      // Fallback to local uploads directory
      const uploadsDir = resolve(process.cwd(), 'uploads');
      const localPath = resolve(uploadsDir, key);

      // Strict boundary check: file must be inside uploads directory
      if (!localPath.startsWith(uploadsDir)) {
        throw new ForbiddenException('Access denied: Path traversal outside uploads directory');
      }

      if (existsSync(localPath)) {
        res.setHeader('Cache-Control', cacheControlHeader);
        res.sendFile(localPath);
        return;
      }
      throw new NotFoundException(`File ${key} not found`);
    }
  }
}
