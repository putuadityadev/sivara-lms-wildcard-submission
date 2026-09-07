import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassEnrollmentService } from './class-enrollment.service';
import { ClassEnrollmentController } from './class-enrollment.controller';
import { ClassEnrollment } from './entities/class-enrollment.entity';
import { Class } from '../class/entities/class.entity';
import { User } from '../user/entities/user.entity';
import { Student } from '../student/entities/student.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [TypeOrmModule.forFeature([ClassEnrollment, Class, User, Student])],
  controllers: [ClassEnrollmentController],
  providers: [
    ClassEnrollmentService,
    createTenantRepositoryProvider(ClassEnrollment),
    createTenantRepositoryProvider(Class),
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Student),
  ],
  exports: [ClassEnrollmentService],
})
export class ClassEnrollmentModule {}
