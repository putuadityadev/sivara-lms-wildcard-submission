import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SchoolSetting } from './entities/school-setting.entity';
import { SchoolSettingService } from './school-setting.service';
import { SchoolSettingController } from './school-setting.controller';
import { StorageModule } from '../storage/storage.module';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [TypeOrmModule.forFeature([SchoolSetting]), StorageModule],
  controllers: [SchoolSettingController],
  providers: [
    SchoolSettingService,
    createTenantRepositoryProvider(SchoolSetting),
  ],
  exports: [SchoolSettingService],
})
export class SchoolSettingModule {}
