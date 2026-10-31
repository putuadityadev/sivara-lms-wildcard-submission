import { Injectable, Logger, Scope } from '@nestjs/common';
import { Repository, In } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';
import { DeviceTokenService } from './device-token.service';
import { FirebaseService } from '../firebase/firebase.service';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../class-enrollment/entities/class-enrollment.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';

export interface SendNotificationOptions {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  channelId?: string;
}

@Injectable({ scope: Scope.REQUEST })
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectTenantRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly classEnrollmentRepository: Repository<ClassEnrollment>,
    private readonly deviceTokenService: DeviceTokenService,
    private readonly firebaseService: FirebaseService,
  ) {}

  /**
   * Send notification to a single student user
   */
  async sendToUser(
    userId: string,
    options: SendNotificationOptions,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      type: options.type,
      title: options.title,
      body: options.body,
      data: options.data || null,
      isRead: false,
    });
    const saved = await this.notificationRepository.save(notification);

    // Retrieve active device tokens for user
    const tokenMap = await this.deviceTokenService.getActiveTokensByUserIds([userId]);
    const tokens = tokenMap.get(userId) || [];

    if (tokens.length > 0) {
      const stringData: Record<string, string> = {
        type: options.type,
        notificationId: saved.id,
      };
      if (options.data) {
        for (const [key, val] of Object.entries(options.data)) {
          stringData[key] = typeof val === 'string' ? val : JSON.stringify(val);
        }
      }

      const result = await this.firebaseService.sendMulticast({
        tokens,
        title: options.title,
        body: options.body,
        data: stringData,
        channelId: options.channelId || this.getChannelForType(options.type),
      });

      if (result.invalidTokens.length > 0) {
        await this.deviceTokenService.deactivateTokens(result.invalidTokens);
      }
    }

    return saved;
  }

  /**
   * Send notifications to multiple students
   */
  async sendToUsers(
    userIds: string[],
    options: SendNotificationOptions,
  ): Promise<void> {
    if (!userIds || userIds.length === 0) return;

    const uniqueUserIds = Array.from(new Set(userIds));

    // 1. Bulk insert notification records into tenant DB
    const notificationsToSave = uniqueUserIds.map((uid) =>
      this.notificationRepository.create({
        userId: uid,
        type: options.type,
        title: options.title,
        body: options.body,
        data: options.data || null,
        isRead: false,
      }),
    );
    await this.notificationRepository.save(notificationsToSave);

    // 2. Fetch all active device tokens
    const tokenMap = await this.deviceTokenService.getActiveTokensByUserIds(uniqueUserIds);
    const allTokens: string[] = [];
    for (const tokens of tokenMap.values()) {
      allTokens.push(...tokens);
    }

    if (allTokens.length > 0) {
      const stringData: Record<string, string> = {
        type: options.type,
      };
      if (options.data) {
        for (const [key, val] of Object.entries(options.data)) {
          stringData[key] = typeof val === 'string' ? val : JSON.stringify(val);
        }
      }

      const result = await this.firebaseService.sendMulticast({
        tokens: allTokens,
        title: options.title,
        body: options.body,
        data: stringData,
        channelId: options.channelId || this.getChannelForType(options.type),
      });

      if (result.invalidTokens.length > 0) {
        await this.deviceTokenService.deactivateTokens(result.invalidTokens);
      }
    }
  }

  /**
   * Send notification to all active students in a given class
   */
  async sendToClass(
    classId: string,
    options: SendNotificationOptions,
  ): Promise<void> {
    const enrollments = await this.classEnrollmentRepository.find({
      where: {
        class_id: classId,
        status: EnrollmentStatus.ACTIVE,
      },
      select: ['student_id'],
    });

    const studentUserIds = enrollments.map((e) => e.student_id).filter(Boolean);
    if (studentUserIds.length > 0) {
      await this.sendToUsers(studentUserIds, options);
    }
  }

  /**
   * Get student's inbox notifications (paginated)
   */
  async getInbox(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [items, total] = await this.notificationRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const unreadCount = await this.getUnreadCount(userId);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        unreadCount,
      },
    };
  }

  /**
   * Get student unread notification count
   */
  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { userId, isRead: false },
    });
  }

  /**
   * Mark single notification as read
   */
  async markAsRead(userId: string, notificationId: string): Promise<void> {
    await this.notificationRepository.update(
      { id: notificationId, userId },
      { isRead: true, readAt: new Date() },
    );
  }

  /**
   * Mark all notifications as read for student
   */
  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );
  }

  private getChannelForType(type: NotificationType): string {
    switch (type) {
      case NotificationType.EXAM_SCHEDULED:
        return 'sivara_exams';
      case NotificationType.ASSIGNMENT_NEW:
      case NotificationType.ASSIGNMENT_GRADED:
      case NotificationType.ASSIGNMENT_DUE_SOON:
        return 'sivara_assignments';
      case NotificationType.MATERIAL_NEW:
        return 'sivara_materials';
      case NotificationType.SCHEDULE_TODAY:
        return 'sivara_schedules';
      default:
        return 'sivara_general';
    }
  }
}

