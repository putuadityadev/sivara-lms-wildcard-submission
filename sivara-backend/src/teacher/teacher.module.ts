import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeacherService } from './teacher.service';
import { TeacherController } from './teacher.controller';
import { User } from '../user/entities/user.entity';
import { Teacher } from './entities/teacher.entity';
import { Class } from '../class/entities/class.entity';
import { Course } from '../course/entities/course.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { Material } from '../material/entities/material.entity';
import { Supervision } from '../supervision/entities/supervision.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Teacher,
      Class,
      Course,
      ClassEnrollment,
      Assignment,
      Material,
      Supervision,
      LiveCourseAttendance,
    ]),
  ],
  controllers: [TeacherController],
  providers: [
    TeacherService,
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Teacher),
    createTenantRepositoryProvider(Class),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(ClassEnrollment),
    createTenantRepositoryProvider(Assignment),
    createTenantRepositoryProvider(Material),
    createTenantRepositoryProvider(Supervision),
    createTenantRepositoryProvider(LiveCourseAttendance),
  ],
  exports: [TeacherService, TypeOrmModule],
})
export class TeacherModule {}
