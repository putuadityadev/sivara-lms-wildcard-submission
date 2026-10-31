import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MaterialService } from './material.service';
import { MaterialController } from './material.controller';
import { MaterialDetailService } from './material-detail.service';
import { MaterialDetailController } from './material-detail.controller';
import { Material } from './entities/material.entity';
import { MaterialDetail } from './entities/material-detail.entity';
import { StudentMaterialProgress } from './entities/student-material-progress.entity';
import { Subject } from '../subject/entities/subject.entity';
import { Course } from '../course/entities/course.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    NotificationModule,
    TypeOrmModule.forFeature([
      Material,
      MaterialDetail,
      StudentMaterialProgress,
      Subject,
      Course,
    ]),
  ],
  controllers: [MaterialController, MaterialDetailController],
  providers: [
    MaterialService,
    MaterialDetailService,
    createTenantRepositoryProvider(Material),
    createTenantRepositoryProvider(MaterialDetail),
    createTenantRepositoryProvider(StudentMaterialProgress),
    createTenantRepositoryProvider(Subject),
    createTenantRepositoryProvider(Course),
  ],
  exports: [MaterialService, MaterialDetailService],
})
export class MaterialModule {}
