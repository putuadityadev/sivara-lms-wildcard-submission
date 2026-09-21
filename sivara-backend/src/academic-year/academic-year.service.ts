import {
  Injectable,
  NotFoundException,
  ConflictException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { AcademicYear, AcademicYearStatus } from './entities/academic-year.entity';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { AcademicYearResponseDto } from './dto/academic-year-response.dto';
import { InjectTenantRepository } from '../multi-tenant/decorators';

/**
 * AcademicYearService - Tenant-aware service
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 */
@Injectable({ scope: Scope.REQUEST })
export class AcademicYearService {
  constructor(
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
  ) {}

  async create(
    createAcademicYearDto: CreateAcademicYearDto,
  ): Promise<AcademicYearResponseDto> {
    // Check if academic year with same year and semester already exists
    const existingAcademicYear = await this.academicYearRepository.findOne({
      where: {
        year: createAcademicYearDto.year,
        semester: createAcademicYearDto.semester,
      },
    });

    if (existingAcademicYear) {
      throw new ConflictException(
        'Academic year with this year and semester already exists',
      );
    }

    // Check if this is the first academic year
    const academicYearCount = await this.academicYearRepository.count();
    const isFirstAcademicYear = academicYearCount === 0;

    const shouldBeActive =
      createAcademicYearDto.is_active ?? isFirstAcademicYear;

    let targetStatus =
      (createAcademicYearDto.status as AcademicYearStatus) ||
      (shouldBeActive ? AcademicYearStatus.ACTIVE : AcademicYearStatus.PLANNED);

    if (shouldBeActive) {
      targetStatus = AcademicYearStatus.ACTIVE;
      // Deactivate all existing academic years and mark as archived
      await this.academicYearRepository
        .createQueryBuilder()
        .update(AcademicYear)
        .set({ is_active: false, status: AcademicYearStatus.ARCHIVED })
        .execute();
    }

    const academicYear = this.academicYearRepository.create({
      ...createAcademicYearDto,
      is_active: shouldBeActive,
      status: targetStatus,
      start_date: new Date(createAcademicYearDto.start_date),
      end_date: new Date(createAcademicYearDto.end_date),
    });

    const savedAcademicYear =
      await this.academicYearRepository.save(academicYear);
    return new AcademicYearResponseDto(savedAcademicYear);
  }

  async findAll(): Promise<AcademicYearResponseDto[]> {
    const academicYears = await this.academicYearRepository.find({
      order: { year: 'DESC', semester: 'DESC' },
    });
    return academicYears.map(
      (academicYear) => new AcademicYearResponseDto(academicYear),
    );
  }

  async findOne(id: string): Promise<AcademicYearResponseDto> {
    const academicYear = await this.academicYearRepository.findOne({
      where: { id },
    });

    if (!academicYear) {
      throw new NotFoundException('Academic year not found');
    }

    return new AcademicYearResponseDto(academicYear);
  }

  async findActive(): Promise<AcademicYearResponseDto | null> {
    const activeAcademicYear = await this.academicYearRepository.findOne({
      where: { is_active: true },
    });

    return activeAcademicYear
      ? new AcademicYearResponseDto(activeAcademicYear)
      : null;
  }

  async update(
    id: string,
    updateAcademicYearDto: UpdateAcademicYearDto,
  ): Promise<AcademicYearResponseDto> {
    const academicYear = await this.academicYearRepository.findOne({
      where: { id },
    });

    if (!academicYear) {
      throw new NotFoundException('Academic year not found');
    }

    // Check for year/semester conflict if being updated
    if (
      (updateAcademicYearDto.year &&
        updateAcademicYearDto.year !== academicYear.year) ||
      (updateAcademicYearDto.semester &&
        updateAcademicYearDto.semester !== academicYear.semester)
    ) {
      const existingAcademicYear = await this.academicYearRepository.findOne({
        where: {
          year: updateAcademicYearDto.year || academicYear.year,
          semester: updateAcademicYearDto.semester || academicYear.semester,
        },
      });

      if (existingAcademicYear && existingAcademicYear.id !== id) {
        throw new ConflictException(
          'Academic year with this year and semester already exists',
        );
      }
    }

    // Prepare update data - only include fields that are actually provided
    const updateData: Partial<AcademicYear> = {};

    if (updateAcademicYearDto.year !== undefined) {
      updateData.year = updateAcademicYearDto.year;
    }
    if (updateAcademicYearDto.semester !== undefined) {
      updateData.semester = updateAcademicYearDto.semester;
    }
    if (updateAcademicYearDto.name !== undefined) {
      updateData.name = updateAcademicYearDto.name;
    }
    if (updateAcademicYearDto.description !== undefined) {
      updateData.description = updateAcademicYearDto.description;
    }
    if (updateAcademicYearDto.status !== undefined) {
      updateData.status = updateAcademicYearDto.status as AcademicYearStatus;
      if (updateData.status === AcademicYearStatus.ACTIVE) {
        updateData.is_active = true;
      } else if (updateData.status === AcademicYearStatus.ARCHIVED) {
        updateData.is_active = false;
      }
    }
    if (updateAcademicYearDto.is_active !== undefined) {
      updateData.is_active = updateAcademicYearDto.is_active;
      if (updateData.is_active && !updateData.status) {
        updateData.status = AcademicYearStatus.ACTIVE;
      }
    }
    if (updateAcademicYearDto.start_date !== undefined) {
      updateData.start_date = new Date(updateAcademicYearDto.start_date);
    }
    if (updateAcademicYearDto.end_date !== undefined) {
      updateData.end_date = new Date(updateAcademicYearDto.end_date);
    }

    // If active, archive others
    if (updateData.is_active) {
      await this.academicYearRepository
        .createQueryBuilder()
        .update(AcademicYear)
        .set({ is_active: false, status: AcademicYearStatus.ARCHIVED })
        .where('id != :id', { id })
        .execute();
    }

    // Only update if there are fields to update
    if (Object.keys(updateData).length > 0) {
      await this.academicYearRepository.update(id, updateData);
    }

    const updatedAcademicYear = await this.academicYearRepository.findOne({
      where: { id },
    });

    if (!updatedAcademicYear) {
      throw new NotFoundException('Academic year not found after update');
    }

    return new AcademicYearResponseDto(updatedAcademicYear);
  }

  async setActive(id: string): Promise<AcademicYearResponseDto> {
    // Archive all academic years first
    await this.academicYearRepository
      .createQueryBuilder()
      .update(AcademicYear)
      .set({ is_active: false, status: AcademicYearStatus.ARCHIVED })
      .execute();

    // Activate the selected academic year
    const result = await this.academicYearRepository.update(id, {
      is_active: true,
      status: AcademicYearStatus.ACTIVE,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Academic year not found');
    }

    const academicYear = await this.academicYearRepository.findOne({
      where: { id },
    });

    if (!academicYear) {
      throw new NotFoundException('Academic year not found after activation');
    }

    return new AcademicYearResponseDto(academicYear);
  }

  async setStatus(
    id: string,
    status: AcademicYearStatus,
  ): Promise<AcademicYearResponseDto> {
    const academicYear = await this.academicYearRepository.findOne({
      where: { id },
    });

    if (!academicYear) {
      throw new NotFoundException('Academic year not found');
    }

    const updateData: Partial<AcademicYear> = { status };

    if (status === AcademicYearStatus.ACTIVE) {
      // Archive all others
      await this.academicYearRepository
        .createQueryBuilder()
        .update(AcademicYear)
        .set({ is_active: false, status: AcademicYearStatus.ARCHIVED })
        .where('id != :id', { id })
        .execute();
      updateData.is_active = true;
    } else if (status === AcademicYearStatus.ARCHIVED) {
      updateData.is_active = false;
    }

    await this.academicYearRepository.update(id, updateData);

    const updated = await this.academicYearRepository.findOne({
      where: { id },
    });

    return new AcademicYearResponseDto(updated!);
  }

  async remove(id: string): Promise<void> {
    const result = await this.academicYearRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Academic year not found');
    }
  }
}
