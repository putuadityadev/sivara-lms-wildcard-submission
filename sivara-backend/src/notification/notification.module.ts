import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { DeviceToken } from './entities/device-token.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { User } from '../user/entities/user.entity';
import { Tenant } from '../console/entities/tenant.entity';
import { NotificationService } from './notification.service';
import { DeviceTokenService } from './device-token.service';
import { NotificationSchedulerService } from './notification-scheduler.service';
import { NotificationController } from './notification.controller';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';
import { FirebaseModule } from '../firebase/firebase.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Notification,
      DeviceToken,
      ClassEnrollment,
      User,
    ]),
    TypeOrmModule.forFeature([Tenant], 'central'),
    FirebaseModule,
  ],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    DeviceTokenService,
    NotificationSchedulerService,
    createTenantRepositoryProvider(Notification),
    createTenantRepositoryProvider(DeviceToken),
    createTenantRepositoryProvider(ClassEnrollment),
    createTenantRepositoryProvider(User),
  ],
  exports: [NotificationService, DeviceTokenService],
})
export class NotificationModule {}

