import {
  Controller,
  Post,
  Delete,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { NotificationService } from './notification.service';
import { DeviceTokenService } from './device-token.service';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';
import { DeregisterDeviceTokenDto } from './dto/deregister-device-token.dto';

@Controller('notifications')
@UseGuards(JwtAuthGuard, TenantGuard)
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly deviceTokenService: DeviceTokenService,
  ) {}

  /**
   * Register or update a device's push token
   */
  @Post('device-token')
  @HttpCode(HttpStatus.OK)
  async registerToken(
    @CurrentUser() user: User,
    @Body() dto: RegisterDeviceTokenDto,
  ) {
    const token = await this.deviceTokenService.registerToken(user.id, dto);
    return {
      success: true,
      message: 'Device token registered successfully',
      data: {
        id: token.id,
        platform: token.platform,
        isActive: token.isActive,
      },
    };
  }

  /**
   * Deregister a device token when user logs out
   */
  @Delete('device-token')
  @HttpCode(HttpStatus.OK)
  async deregisterToken(
    @CurrentUser() user: User,
    @Body() dto: DeregisterDeviceTokenDto,
  ) {
    await this.deviceTokenService.deregisterToken(user.id, dto.fcmToken);
    return {
      success: true,
      message: 'Device token deregistered successfully',
    };
  }

  /**
   * Get student's inbox notifications
   */
  @Get()
  async getInbox(
    @CurrentUser() user: User,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.notificationService.getInbox(
      user.id,
      Math.max(1, parseInt(page, 10) || 1),
      Math.min(50, Math.max(1, parseInt(limit, 10) || 20)),
    );
  }

  /**
   * Get unread notification counter
   */
  @Get('unread-count')
  async getUnreadCount(@CurrentUser() user: User) {
    const unreadCount = await this.notificationService.getUnreadCount(user.id);
    return { unreadCount };
  }

  /**
   * Mark a single notification as read
   */
  @Patch(':id/read')
  async markAsRead(
    @CurrentUser() user: User,
    @Param('id') id: string,
  ) {
    await this.notificationService.markAsRead(user.id, id);
    return { success: true };
  }

  /**
   * Mark all notifications as read
   */
  @Patch('read-all')
  async markAllAsRead(@CurrentUser() user: User) {
    await this.notificationService.markAllAsRead(user.id);
    return { success: true };
  }
}

