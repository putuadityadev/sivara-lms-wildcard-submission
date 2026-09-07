import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentController } from './student.controller';
import { StudentService } from './student.service';
import { StudentProgressionService } from './student-progression.service';
import { User } from '../user/entities/user.entity';
import { Student } from './entities/student.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [TypeOrmModule.forFeature([User, Student, AcademicYear])],
  controllers: [StudentController],
  providers: [
    StudentService,
    StudentProgressionService,
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Student),
    createTenantRepositoryProvider(AcademicYear),
  ],
  exports: [StudentService, StudentProgressionService],
})
export class StudentModule {}
