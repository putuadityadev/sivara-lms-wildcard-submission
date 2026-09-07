import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subject } from './entities/subject.entity';
import { Course } from '../course/entities/course.entity';
import { Material } from '../material/entities/material.entity';
import { SubjectService } from './subject.service';
import { SubjectController } from './subject.controller';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

/**
 * SubjectModule - Tenant-aware module
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 2 (Simple Modules)
 *
 * Requirements: 3.4 - Module provider configuration with tenant repository
 */
@Module({
  imports: [TypeOrmModule.forFeature([Subject, Course, Material])],
  controllers: [SubjectController],
  providers: [
    SubjectService,
    createTenantRepositoryProvider(Subject),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(Material),
  ],
  exports: [SubjectService],
})
export class SubjectModule {}
