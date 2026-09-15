import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SchoolSetting } from './entities/school-setting.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { UpdateSchoolSettingDto } from './dto/update-school-setting.dto';

@Injectable({ scope: Scope.REQUEST })
export class SchoolSettingService {
  constructor(
    @InjectTenantRepository(SchoolSetting)
    private readonly schoolSettingRepository: Repository<SchoolSetting>,
  ) {}

  async getSettings(): Promise<SchoolSetting> {
    const existing = await this.schoolSettingRepository.find({
      order: { createdAt: 'ASC' },
      take: 1,
    });

    if (existing.length > 0) {
      return existing[0];
    }

    // Initialize default setting record if not present
    const defaultSetting = this.schoolSettingRepository.create();
    return this.schoolSettingRepository.save(defaultSetting);
  }

  async updateSettings(
    updateDto: UpdateSchoolSettingDto,
  ): Promise<SchoolSetting> {
    const settings = await this.getSettings();
    Object.assign(settings, updateDto);
    settings.updatedAt = new Date();
    return this.schoolSettingRepository.save(settings);
  }
}
