import {
  Controller,
  Post,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../../auth/guards/roles.guard';
import { UserRole } from '../../user/entities/user.entity';
import { WeeklySupervisionGeneratorService } from '../services/weekly-supervision-generator.service';

/**
 * Supervision Job Controller
 *
 * Provides manual trigger endpoints for background jobs.
 * Useful for testing and debugging without waiting for scheduled cron jobs.
 */
@ApiTags('Supervision Jobs')
@ApiBearerAuth('access-token')
@Controller('supervision/jobs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SupervisionJobController {
  constructor(
    private readonly generatorService: WeeklySupervisionGeneratorService,
  ) {}

  /**
   * Manually trigger weekly supervision generation for all tenants
   *
   * @returns Generation result summary
   */
  @Post('generate-weekly-supervisions')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Manually trigger weekly supervision generation',
    description:
      'Generates weekly supervision records for all active courses. This endpoint is useful for testing without waiting for the scheduled cron job (Friday 23:00).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Supervision generation completed',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Weekly supervision generation completed',
        },
        result: {
          type: 'object',
          properties: {
            created: { type: 'number', example: 25 },
            skipped: { type: 'number', example: 5 },
            errors: { type: 'number', example: 0 },
          },
        },
      },
    },
  })
  async generateWeeklySupervisions(): Promise<{
    message: string;
    result: { created: number; skipped: number; errors: number };
  }> {
    await this.generatorService.generateWeeklySupervisions();
    return {
      message: 'Weekly supervision generation completed',
      result: { created: 0, skipped: 0, errors: 0 }, // Summary will be in logs
    };
  }

  /**
   * Manually trigger weekly supervision generation for a specific tenant
   *
   * @param tenantSlug - Tenant slug
   * @returns Generation result for the tenant
   */
  @Post('generate-weekly-supervisions/tenant')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary:
      'Manually trigger weekly supervision generation for a specific tenant',
    description:
      'Generates weekly supervision records for all active courses in a specific tenant. Useful for testing and debugging.',
  })
  @ApiQuery({
    name: 'tenantSlug',
    required: true,
    type: String,
    description: 'Tenant slug (e.g., "sekolahdemo")',
    example: 'sekolahdemo',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Supervision generation completed for tenant',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example:
            'Weekly supervision generation completed for tenant: sekolahdemo',
        },
        tenantSlug: { type: 'string', example: 'sekolahdemo' },
        result: {
          type: 'object',
          properties: {
            created: { type: 'number', example: 25 },
            skipped: { type: 'number', example: 5 },
            errors: { type: 'number', example: 0 },
          },
        },
      },
    },
  })
  async generateWeeklySupervisionsForTenant(
    @Query('tenantSlug') tenantSlug: string,
  ): Promise<{
    message: string;
    tenantSlug: string;
    result: { created: number; skipped: number; errors: number };
  }> {
    const result =
      await this.generatorService.generateSupervisionsForTenant(tenantSlug);
    return {
      message: `Weekly supervision generation completed for tenant: ${tenantSlug}`,
      tenantSlug,
      result,
    };
  }
}
