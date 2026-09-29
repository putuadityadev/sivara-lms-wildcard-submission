import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class ExamCacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ExamCacheService.name);
  private redis: Redis | null = null;
  private isConnected = false;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    try {
      const host = this.configService.get('REDIS_HOST', 'localhost');
      const port = Number(this.configService.get('REDIS_PORT', 6379));
      const password = this.configService.get('REDIS_PASSWORD');
      const db = Number(this.configService.get('REDIS_DB', 0));

      this.redis = new Redis({
        host,
        port,
        password: password || undefined,
        db,
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        retryStrategy: (times) => {
          if (times > 3) return null;
          return Math.min(times * 500, 2000);
        },
      });

      this.redis
        .connect()
        .then(() => {
          this.isConnected = true;
          this.logger.log('ExamCacheService connected to Redis successfully');
        })
        .catch((err) => {
          this.isConnected = false;
          this.logger.warn(
            `Redis connection failed in ExamCacheService: ${err.message}. Operating in DB-only mode.`,
          );
        });

      this.redis.on('error', (err) => {
        this.isConnected = false;
        this.logger.warn(`Redis error in ExamCacheService: ${err.message}`);
      });

      this.redis.on('connect', () => {
        this.isConnected = true;
      });
    } catch (err) {
      this.logger.warn(`Failed to initialize Redis in ExamCacheService: ${err.message}`);
    }
  }

  async onModuleDestroy() {
    if (this.redis) {
      await this.redis.quit().catch(() => {});
    }
  }

  /**
   * Get cached questions for an exam
   */
  async getCachedExamQuestions(examId: string): Promise<any[] | null> {
    if (!this.isConnected || !this.redis) return null;
    try {
      const data = await this.redis.get(`exam:questions:${examId}`);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  /**
   * Cache safe questions for an exam (TTL: 30 minutes)
   */
  async cacheExamQuestions(examId: string, questions: any[], ttlSeconds = 1800): Promise<void> {
    if (!this.isConnected || !this.redis) return;
    try {
      await this.redis.set(`exam:questions:${examId}`, JSON.stringify(questions), 'EX', ttlSeconds);
    } catch (err) {
      this.logger.debug(`Cache set failed: ${err.message}`);
    }
  }

  /**
   * Invalidate cached questions when teacher updates exam or questions
   */
  async invalidateExamQuestions(examId: string): Promise<void> {
    if (!this.isConnected || !this.redis) return;
    try {
      await this.redis.del(`exam:questions:${examId}`);
    } catch (err) {
      this.logger.debug(`Cache del failed: ${err.message}`);
    }
  }

  /**
   * Cache a real-time draft answer for student session
   */
  async cacheDraftAnswer(sessionId: string, questionId: string, answer: string): Promise<void> {
    if (!this.isConnected || !this.redis) return;
    try {
      await this.redis.hset(`exam:session:${sessionId}:draft`, questionId, answer);
      await this.redis.expire(`exam:session:${sessionId}:draft`, 86400); // 24 hours
    } catch (err) {
      this.logger.debug(`Draft answer cache failed: ${err.message}`);
    }
  }

  /**
   * Get all cached draft answers for a session
   */
  async getCachedDraftAnswers(sessionId: string): Promise<Record<string, string> | null> {
    if (!this.isConnected || !this.redis) return null;
    try {
      return await this.redis.hgetall(`exam:session:${sessionId}:draft`);
    } catch {
      return null;
    }
  }
}
