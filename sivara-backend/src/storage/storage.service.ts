import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { join, dirname } from 'path';
import { mkdirSync, writeFileSync } from 'fs';

@Injectable()
export class StorageService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly configService: ConfigService) {
    const accountId =
      this.configService.get<string>('R2_ACCOUNT_ID') ||
      '8d6db17fe25d333750c98b23dd1fb041';
    const accessKeyId = this.configService.get<string>('R2_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>(
      'R2_SECRET_ACCESS_KEY',
    );

    const isProd =
      this.configService.get<string>('NODE_ENV') === 'production';
    this.bucketName =
      this.configService.get<string>('R2_BUCKET_NAME') ||
      (isProd ? 'prod-sivara' : 'local-sivara');

    this.logger.log(
      `StorageService initialized. Target R2 Bucket: ${this.bucketName} (Mode: ${isProd ? 'PRODUCTION' : 'DEVELOPMENT'})`,
    );

    if (!accountId || !accessKeyId || !secretAccessKey || !this.bucketName) {
      this.logger.warn(
        'Cloudflare R2 credentials are missing or incomplete. StorageService may not function correctly.',
      );
    }

    const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: endpoint,
      credentials: {
        accessKeyId: accessKeyId || '',
        secretAccessKey: secretAccessKey || '',
      },
      forcePathStyle: true,
    });
  }

  async uploadFile(
    fileBuffer: Buffer,
    key: string,
    contentType: string,
  ): Promise<string> {
    // 1. Always save local cache copy so file is immediately accessible locally
    try {
      const localPath = join(process.cwd(), 'uploads', key);
      mkdirSync(dirname(localPath), { recursive: true });
      writeFileSync(localPath, fileBuffer);
    } catch (e) {
      this.logger.warn(`Could not save local cache for ${key}: ${e.message}`);
    }

    // 2. Upload to Cloudflare R2 bucket
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: fileBuffer,
        ContentType: contentType,
      });

      await this.s3Client.send(command);

      const isProd =
        this.configService.get<string>('NODE_ENV') === 'production';
      const customCdn = this.configService.get<string>('R2_CUSTOM_CDN');

      if (isProd && customCdn) {
        const cleanDomain = customCdn.replace(/\/$/, '');
        return `${cleanDomain}/${key}`;
      }

      // Return streaming endpoint route /api/storage/${key}
      return `/api/storage/${key}`;
    } catch (error) {
      this.logger.error(
        `Failed to upload file to R2 (${this.bucketName}): ${error.message}`,
        error.stack,
      );
      // Fallback to local storage endpoint if cloud bucket upload fails
      return `/api/storage/${key}`;
    }
  }

  async getFileStreamWithMetadata(key: string): Promise<{
    stream: any;
    contentType?: string;
    contentLength?: number;
  }> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      const item = await this.s3Client.send(command);
      return {
        stream: item.Body,
        contentType: item.ContentType,
        contentLength: item.ContentLength,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get file stream from R2 (${key}): ${error.message}`,
      );
      throw error;
    }
  }

  async getPresignedUrl(key: string, expiresInSeconds = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      return await getSignedUrl(this.s3Client, command, {
        expiresIn: expiresInSeconds,
      });
    } catch (error) {
      this.logger.error(
        `Failed to generate presigned URL: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async deleteFile(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
    } catch (error) {
      this.logger.error(
        `Failed to delete file from R2: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async getFileStream(key: string): Promise<any> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      const item = await this.s3Client.send(command);
      return item.Body;
    } catch (error) {
      this.logger.error(
        `Failed to get file stream from R2: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
