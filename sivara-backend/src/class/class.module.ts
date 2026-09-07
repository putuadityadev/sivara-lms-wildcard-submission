import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassService } from './class.service';
import { ClassController } from './class.controller';
import { Class } from './entities/class.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { User } from '../user/entities/user.entity';
import { Subject } from '../subject/entities/subject.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Class,
      AcademicYear,
      User,
      Subject,
      ClassEnrollment,
    ]),
  ],
  controllers: [ClassController],
  providers: [
    ClassService,
    createTenantRepositoryProvider(Class),
    createTenantRepositoryProvider(AcademicYear),
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Subject),
  ],
  exports: [ClassService],
})
export class ClassModule {}
