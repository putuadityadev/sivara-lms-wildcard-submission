import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In, LessThanOrEqual, MoreThan } from 'typeorm';
import { Tenant } from '../console/entities/tenant.entity';
import { TenantDatabaseService } from '../multi-tenant/services/tenant-database.service';
import { FirebaseService } from '../firebase/firebase.service';
import { Assignment } from '../assignment/entities/assignment.entity';
import { AssignmentSubmission, SubmissionStatus } from '../assignment/entities/assignment-submission.entity';
import { Notification, NotificationType } from './entities/notification.entity';
import { DeviceToken } from './entities/device-token.entity';
import { CourseSchedule, DayOfWeek } from '../course/entities/course-schedule.entity';
import { ClassEnrollment, EnrollmentStatus } from '../class-enrollment/entities/class-enrollment.entity';

const DAY_MAP: Record<number, DayOfWeek> = {
  0: DayOfWeek.SUNDAY,
  1: DayOfWeek.MONDAY,
  2: DayOfWeek.TUESDAY,
  3: DayOfWeek.WEDNESDAY,
  4: DayOfWeek.THURSDAY,
  5: DayOfWeek.FRIDAY,
  6: DayOfWeek.SATURDAY,
};

@Injectable()
export class NotificationSchedulerService {
  private readonly logger = new Logger(NotificationSchedulerService.name);

  constructor(
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantDatabaseService: TenantDatabaseService,
    private readonly firebaseService: FirebaseService,
  ) {}

  /**
   * Run every hour to check assignment deadlines due within the next 24 hours
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkAssignmentDeadlines(): Promise<void> {
    try {
      this.logger.debug('Running assignment deadline reminder check...');
      const activeTenants = await this.tenantRepository.find({
        where: { status: 'ACTIVE' as any },
      });

      const now = new Date();
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      for (const tenant of activeTenants) {
        try {
          const ds = await this.tenantDatabaseService.getDataSource({
            slug: tenant.slug,
            databaseHost: tenant.databaseHost,
            databasePort: tenant.databasePort,
            databaseName: tenant.databaseName,
            status: tenant.status,
          } as any);

          const assignmentRepo = ds.getRepository(Assignment);
          const submissionRepo = ds.getRepository(AssignmentSubmission);
          const notifRepo = ds.getRepository(Notification);
          const deviceTokenRepo = ds.getRepository(DeviceToken);

          // Find assignments due in the next 24 hours
          const upcomingAssignments = await assignmentRepo.find({
            where: {
              isActive: true,
              dueDate: Between(now, in24Hours),
            },
            relations: ['course'],
          });

          for (const assignment of upcomingAssignments) {
            // Find unsubmitted students
            const unsubmitted = await submissionRepo.find({
              where: {
                assignmentId: assignment.id,
                status: SubmissionStatus.NOT_SUBMITTED,
              },
              select: ['studentId'],
            });

            if (unsubmitted.length === 0) continue;

            const studentIds = unsubmitted.map((s) => s.studentId).filter(Boolean);

            // Avoid sending multiple reminders for the same assignment within 12 hours
            const twelveHoursAgo = new Date(now.getTime() - 12 * 60 * 60 * 1000);
            const recentNotifs = await notifRepo.find({
              where: {
                type: NotificationType.ASSIGNMENT_DUE_SOON,
                userId: In(studentIds),
                createdAt: MoreThan(twelveHoursAgo),
              },
              select: ['userId', 'data'],
            });

            const alreadyNotifiedUserIds = new Set(
              recentNotifs
                .filter((n) => n.data?.assignmentId === assignment.id)
                .map((n) => n.userId),
            );

            const targetStudentIds = studentIds.filter(
              (id) => !alreadyNotifiedUserIds.has(id),
            );

            if (targetStudentIds.length === 0) continue;

            // Calculate hours remaining
            const hoursLeft = Math.max(
              1,
              Math.round((new Date(assignment.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60)),
            );

            const title = `Pengingat Batas Waktu: ${assignment.title}`;
            const body = `Tugas ini berakhir dalam ${hoursLeft} jam lagi. Segera selesaikan dan kumpulkan jawabanmu!`;

            // Save notifications in tenant DB
            const notifs = targetStudentIds.map((uid) =>
              notifRepo.create({
                userId: uid,
                type: NotificationType.ASSIGNMENT_DUE_SOON,
                title,
                body,
                data: {
                  assignmentId: assignment.id,
                  route: '/assignments',
                },
                isRead: false,
              }),
            );
            await notifRepo.save(notifs);

            // Retrieve active tokens and send multicast
            const tokens = await deviceTokenRepo.find({
              where: {
                userId: In(targetStudentIds),
                isActive: true,
              },
              select: ['fcmToken'],
            });

            if (tokens.length > 0) {
              await this.firebaseService.sendMulticast({
                tokens: tokens.map((t) => t.fcmToken),
                title,
                body,
                data: {
                  type: NotificationType.ASSIGNMENT_DUE_SOON,
                  assignmentId: assignment.id,
                },
                channelId: 'sivara_assignments',
              });
            }
          }
        } catch (tenantErr: any) {
          this.logger.warn(
            `Failed deadline check for tenant ${tenant.slug}: ${tenantErr.message}`,
          );
        }
      }
    } catch (err: any) {
      this.logger.error(`Error in checkAssignmentDeadlines: ${err.message}`, err.stack);
    }
  }

  /**
   * Run every morning at 06:00 (WIB/local) to send daily schedule reminders
   */
  @Cron('0 6 * * 1-6') // Monday to Saturday at 06:00
  async sendDailyScheduleReminder(): Promise<void> {
    try {
      this.logger.debug('Running daily class schedule reminder...');
      const activeTenants = await this.tenantRepository.find({
        where: { status: 'ACTIVE' as any },
      });

      const today = new Date();
      const currentDayOfWeek = DAY_MAP[today.getDay()];

      if (!currentDayOfWeek || currentDayOfWeek === DayOfWeek.SUNDAY) return;

      for (const tenant of activeTenants) {
        try {
          const ds = await this.tenantDatabaseService.getDataSource({
            slug: tenant.slug,
            databaseHost: tenant.databaseHost,
            databasePort: tenant.databasePort,
            databaseName: tenant.databaseName,
            status: tenant.status,
          } as any);

          const scheduleRepo = ds.getRepository(CourseSchedule);
          const enrollmentRepo = ds.getRepository(ClassEnrollment);
          const notifRepo = ds.getRepository(Notification);
          const deviceTokenRepo = ds.getRepository(DeviceToken);

          // Get active schedules for today
          const todaySchedules = await scheduleRepo.find({
            where: {
              dayOfWeek: currentDayOfWeek,
              isActive: true,
            },
            relations: ['course'],
          });

          if (todaySchedules.length === 0) continue;

          // Group by course.class_id
          const classSchedulesMap = new Map<string, number>();
          for (const sched of todaySchedules) {
            const classId = sched.course?.class_id;
            if (classId) {
              classSchedulesMap.set(classId, (classSchedulesMap.get(classId) || 0) + 1);
            }
          }

          for (const [classId, count] of classSchedulesMap.entries()) {
            const enrollments = await enrollmentRepo.find({
              where: {
                class_id: classId,
                status: EnrollmentStatus.ACTIVE,
              },
              select: ['student_id'],
            });

            const studentIds = enrollments.map((e) => e.student_id).filter(Boolean);
            if (studentIds.length === 0) continue;

            const title = 'Jadwal Belajar Hari Ini';
            const body = `Kamu memiliki ${count} sesi mata pelajaran hari ini. Ketuk untuk melihat urutan jadwal KBM.`;

            const notifs = studentIds.map((uid) =>
              notifRepo.create({
                userId: uid,
                type: NotificationType.SCHEDULE_TODAY,
                title,
                body,
                data: { route: '/classes' },
                isRead: false,
              }),
            );
            await notifRepo.save(notifs);

            const tokens = await deviceTokenRepo.find({
              where: {
                userId: In(studentIds),
                isActive: true,
              },
              select: ['fcmToken'],
            });

            if (tokens.length > 0) {
              await this.firebaseService.sendMulticast({
                tokens: tokens.map((t) => t.fcmToken),
                title,
                body,
                data: {
                  type: NotificationType.SCHEDULE_TODAY,
                },
                channelId: 'sivara_schedules',
              });
            }
          }
        } catch (tenantErr: any) {
          this.logger.warn(
            `Failed schedule reminder for tenant ${tenant.slug}: ${tenantErr.message}`,
          );
        }
      }
    } catch (err: any) {
      this.logger.error(`Error in sendDailyScheduleReminder: ${err.message}`, err.stack);
    }
  }
}

