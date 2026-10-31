import { Injectable, Logger, Scope } from '@nestjs/common';
import { Repository, In } from 'typeorm';
import { DeviceToken } from './entities/device-token.entity';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';
import { InjectTenantRepository } from '../multi-tenant/decorators';

@Injectable({ scope: Scope.REQUEST })
export class DeviceTokenService {
  private readonly logger = new Logger(DeviceTokenService.name);

  constructor(
    @InjectTenantRepository(DeviceToken)
    private readonly deviceTokenRepository: Repository<DeviceToken>,
  ) {}

  /**
   * Register or refresh a device FCM token for a user
   */
  async registerToken(
    userId: string,
    dto: RegisterDeviceTokenDto,
  ): Promise<DeviceToken> {
    const existing = await this.deviceTokenRepository.findOne({
      where: { fcmToken: dto.fcmToken },
    });

    const now = new Date();

    if (existing) {
      existing.userId = userId;
      existing.platform = dto.platform || existing.platform || 'android';
      if (dto.deviceModel) existing.deviceModel = dto.deviceModel;
      if (dto.osVersion) existing.osVersion = dto.osVersion;
      if (dto.appVersion) existing.appVersion = dto.appVersion;
      existing.isActive = true;
      existing.lastActiveAt = now;
      return this.deviceTokenRepository.save(existing);
    }

    const token = this.deviceTokenRepository.create({
      userId,
      fcmToken: dto.fcmToken,
      platform: dto.platform || 'android',
      deviceModel: dto.deviceModel || null,
      osVersion: dto.osVersion || null,
      appVersion: dto.appVersion || null,
      isActive: true,
      lastActiveAt: now,
    });

    return this.deviceTokenRepository.save(token);
  }

  /**
   * Deregister a device token (e.g., when student logs out)
   */
  async deregisterToken(userId: string, fcmToken: string): Promise<void> {
    const token = await this.deviceTokenRepository.findOne({
      where: { userId, fcmToken },
    });

    if (token) {
      token.isActive = false;
      await this.deviceTokenRepository.save(token);
      this.logger.log(`Deactivated device token for user ${userId}`);
    }
  }

  /**
   * Deactivate invalid tokens reported by FCM
   */
  async deactivateTokens(fcmTokens: string[]): Promise<void> {
    if (!fcmTokens || fcmTokens.length === 0) return;

    await this.deviceTokenRepository.update(
      { fcmToken: In(fcmTokens) },
      { isActive: false },
    );
    this.logger.log(`Deactivated ${fcmTokens.length} obsolete/invalid FCM tokens`);
  }

  /**
   * Retrieve active FCM tokens for a list of user IDs
   */
  async getActiveTokensByUserIds(
    userIds: string[],
  ): Promise<Map<string, string[]>> {
    const tokenMap = new Map<string, string[]>();
    if (!userIds || userIds.length === 0) return tokenMap;

    const records = await this.deviceTokenRepository.find({
      where: {
        userId: In(userIds),
        isActive: true,
      },
    });

    for (const record of records) {
      const list = tokenMap.get(record.userId) || [];
      list.push(record.fcmToken);
      tokenMap.set(record.userId, list);
    }

    return tokenMap;
  }
}

