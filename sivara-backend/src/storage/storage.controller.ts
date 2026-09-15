import {
  Controller,
  Get,
  Req,
  Res,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { join } from 'path';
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
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      stream.pipe(res);
      return;
    } catch {
      // Fallback to local uploads directory
      const localPath = join(process.cwd(), 'uploads', key);
      if (existsSync(localPath)) {
        res.sendFile(localPath);
        return;
      }
      throw new NotFoundException(`File ${key} not found`);
    }
  }
}
