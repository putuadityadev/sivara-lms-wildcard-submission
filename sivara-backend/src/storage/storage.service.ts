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
import { mkdir, writeFile } from 'fs/promises';

@Injectable()
export class StorageService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly configService: ConfigService) {
    const accountId = this.configService.get<string>('R2_ACCOUNT_ID');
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
      `StorageService initialized — Bucket: ${this.bucketName}, Mode: ${isProd ? 'PRODUCTION' : 'DEVELOPMENT'}`,
    );

    // Validate required credentials — strict in production, warn in development
    if (!accountId || !accessKeyId || !secretAccessKey) {
      const message =
        'Cloudflare R2 credentials are missing (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY). File storage will fall back to local disk only.';
      if (isProd) {
        this.logger.error(message);
      } else {
        this.logger.warn(message);
      }
    }

    const endpoint = accountId
      ? `https://${accountId}.r2.cloudflarestorage.com`
      : '';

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

  /**
   * Upload file to R2 with local disk cache fallback.
   * Local copy is saved first for immediate availability, then uploaded to R2 in background.
   */
  async uploadFile(
    fileBuffer: Buffer,
    key: string,
    contentType: string,
  ): Promise<string> {
    // 1. Save local cache copy (non-blocking async)
    try {
      const localPath = join(process.cwd(), 'uploads', key);
      await mkdir(dirname(localPath), { recursive: true });
      await writeFile(localPath, fileBuffer);
    } catch (e) {
      this.logger.warn(`Failed to save local cache for "${key}": ${e.message}`);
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

      return `/api/storage/${key}`;
    } catch (error) {
      this.logger.error(
        `R2 upload failed for "${key}" in bucket "${this.bucketName}": ${error.message}`,
      );
      // Fallback to local storage endpoint if R2 upload fails
      return `/api/storage/${key}`;
    }
  }

  /**
   * Generate a presigned URL for direct client-to-R2 uploads.
   * Bypasses the server for large file uploads — client uploads directly to R2.
   */
  async getUploadPresignedUrl(
    key: string,
    contentType: string,
    expiresInSeconds = 600,
  ): Promise<string> {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        ContentType: contentType,
      });

      return await getSignedUrl(this.s3Client, command, {
        expiresIn: expiresInSeconds,
      });
    } catch (error) {
      this.logger.error(
        `Failed to generate upload presigned URL for "${key}": ${error.message}`,
      );
      throw error;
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
        `R2 download failed for "${key}": ${error.message}`,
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
        `Failed to generate presigned URL for "${key}": ${error.message}`,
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
        `R2 delete failed for "${key}": ${error.message}`,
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
        `R2 stream failed for "${key}": ${error.message}`,
      );
      throw error;
    }
  }
}
