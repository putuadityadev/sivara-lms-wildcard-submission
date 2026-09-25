import { Controller, Get, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { SkipThrottle } from '@nestjs/throttler';

/**
 * Health check endpoints for production monitoring.
 * Used by load balancers, uptime monitors, and deployment pipelines.
 *
 * GET /api/health       — lightweight liveness probe (no DB call)
 * GET /api/health/ready  — readiness probe (checks DB connectivity)
 */
@Controller('health')
@ApiTags('Health')
@SkipThrottle() // Health checks should never be rate-limited
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    @InjectDataSource('central')
    private readonly centralDataSource: DataSource,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Liveness probe — confirms service is running' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  liveness() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
    };
  }

  @Get('ready')
  @ApiOperation({
    summary: 'Readiness probe — checks database connectivity',
  })
  @ApiResponse({ status: 200, description: 'Service is ready' })
  @ApiResponse({
    status: 503,
    description: 'Service not ready (dependency failure)',
  })
  async readiness() {
    const checks: Record<string, { status: string; latency_ms?: number }> = {};

    // Check central database
    const dbStart = Date.now();
    try {
      await this.centralDataSource.query('SELECT 1');
      checks.database = {
        status: 'ok',
        latency_ms: Date.now() - dbStart,
      };
    } catch (error) {
      this.logger.error(`Database health check failed: ${error.message}`);
      checks.database = { status: 'error' };
    }

    // Check memory usage
    const memUsage = process.memoryUsage();
    checks.memory = {
      status:
        memUsage.heapUsed / memUsage.heapTotal < 0.9 ? 'ok' : 'warning',
      latency_ms: Math.round(memUsage.heapUsed / 1024 / 1024), // MB used (repurposed for info)
    };

    const allHealthy = Object.values(checks).every(
      (c) => c.status === 'ok' || c.status === 'warning',
    );

    return {
      status: allHealthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      checks,
    };
  }
}

