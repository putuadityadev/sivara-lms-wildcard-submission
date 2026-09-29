import { Injectable, NotFoundException, Scope, Logger } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators/inject-tenant-repository.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { plainToClass } from 'class-transformer';
import * as bcrypt from 'bcryptjs';

/**
 * Tenant-aware User Service
 *
 * This service operates on tenant-specific databases and is request-scoped
 * to ensure proper tenant context resolution.
 *
 * Requirements: 3.3, 6.1
 * - Provides user operations against tenant databases
 * - Ensures database queries go to the correct tenant database
 */
@Injectable({ scope: Scope.REQUEST })
export class TenantUserService {
  private readonly logger = new Logger(TenantUserService.name);

  constructor(
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
    const user: User = new User();

    user.fullName = createUserDto.fullName;
    user.email = createUserDto.email;
    user.password = hashedPassword;
    user.role = createUserDto.role;
    user.IDNumber =
      createUserDto.IDNumber ||
      `ID-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    user.createdAt = new Date();
    user.updatedAt = new Date();

    const savedUser = await this.userRepository.save(user);
    return plainToClass(UserResponseDto, savedUser, {
      excludeExtraneousValues: false,
    });
  }

  async findAll(
    role?: string,
    page?: number,
    limit?: number,
  ): Promise<{ items: UserResponseDto[]; total: number; page: number; limit: number; totalPages: number } | UserResponseDto[]> {
    const whereCondition = role ? { role: role as any } : {};

    if (page || limit) {
      const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
      const currentPage = Math.max(Number(page) || 1, 1);
      const skip = (currentPage - 1) * take;

      const [users, total] = await this.userRepository.findAndCount({
        where: whereCondition,
        order: { createdAt: 'DESC' },
        skip,
        take,
      });

      const items = users.map((user) =>
        plainToClass(UserResponseDto, user, { excludeExtraneousValues: false }),
      );

      return {
        items,
        total,
        page: currentPage,
        limit: take,
        totalPages: Math.ceil(total / take),
      };
    }

    // Default bounded fetch (up to 200 items to prevent unconstrained OOM)
    const users = await this.userRepository.find({
      where: whereCondition,
      order: { createdAt: 'DESC' },
      take: 200,
    });
    return users.map((user) =>
      plainToClass(UserResponseDto, user, { excludeExtraneousValues: false }),
    );
  }

  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return plainToClass(UserResponseDto, user, {
      excludeExtraneousValues: false,
    });
  }

  async findOneWithProfile(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['teacherProfile', 'studentProfile'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const response = plainToClass(UserResponseDto, user, {
      excludeExtraneousValues: false,
    });

    if (user.role === 'TEACHER' && user.teacherProfile) {
      response.profile = user.teacherProfile;
    } else if (user.role === 'STUDENT' && user.studentProfile) {
      response.profile = user.studentProfile;
    }

    return response;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOneBy({ email });
  }

  async validatePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    user.updatedAt = new Date();
    Object.assign(user, updateUserDto);

    const updatedUser = await this.userRepository.save(user);
    return plainToClass(UserResponseDto, updatedUser, {
      excludeExtraneousValues: false,
    });
  }

  async resetPassword(
    id: string,
    newPassword?: string,
  ): Promise<{ temporaryPassword: string }> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const tempPass =
      newPassword || `Sivara@${Math.floor(1000 + Math.random() * 9000)}`;
    user.password = await bcrypt.hash(tempPass, 10);
    user.updatedAt = new Date();
    await this.userRepository.save(user);

    return { temporaryPassword: tempPass };
  }

  async remove(id: string): Promise<{ affected: number; id: string }> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return await this.userRepository.manager.transaction(async (manager) => {
      if (user.role === UserRole.STUDENT) {
        // Find enrolled class IDs to update student counts
        const enrollments = await manager.query(
          `SELECT class_id FROM class_enrollments WHERE student_id = $1`,
          [id],
        );
        const classIds = [...new Set(enrollments.map((e: any) => e.class_id))];

        await manager.query(`DELETE FROM class_enrollments WHERE student_id = $1`, [id]);
        try {
          await manager.query(`DELETE FROM assignment_submissions WHERE student_id = $1`, [id]);
          await manager.query(`DELETE FROM exam_sessions WHERE student_id = $1`, [id]);
          await manager.query(`DELETE FROM student_semester_grades WHERE student_id = $1`, [id]);
          await manager.query(`DELETE FROM student_material_progress WHERE student_id = $1`, [id]);
          await manager.query(`DELETE FROM attendances WHERE student_id = $1`, [id]);
          await manager.query(`DELETE FROM student_profiles WHERE user_id = $1`, [id]);
        } catch (e) {
          this.logger.debug('Optional child student records deletion bypassed:', e);
        }

        for (const classId of classIds) {
          await manager.query(
            `UPDATE classes 
             SET current_students = (SELECT COUNT(*) FROM class_enrollments WHERE class_id = $1 AND status = 'ACTIVE')
             WHERE id = $1`,
            [classId],
          );
        }
      } else if (user.role === UserRole.TEACHER) {
        await manager.query(
          `UPDATE classes SET homeroom_teacher_id = NULL WHERE homeroom_teacher_id = $1`,
          [id],
        );
        await manager.query(
          `UPDATE courses SET teacher_id = NULL WHERE teacher_id = $1`,
          [id],
        );
        try {
          await manager.query(`DELETE FROM teacher_profiles WHERE user_id = $1`, [id]);
        } catch (e) {
          this.logger.debug('Optional teacher profile deletion bypassed:', e);
        }
      }

      const result = await manager.delete(User, id);
      return { affected: result.affected || 0, id };
    });
  }

  async bulkCreate(users: CreateUserDto[]): Promise<{
    totalUsers: number;
    successfulCreations: number;
    failedCreations: number;
    errors: Array<{ row: number; user: Partial<CreateUserDto>; error: string }>;
    createdUsers: UserResponseDto[];
  }> {
    const results = {
      totalUsers: users.length,
      successfulCreations: 0,
      failedCreations: 0,
      errors: [] as Array<{ row: number; user: Partial<CreateUserDto>; error: string }>,
      createdUsers: [] as UserResponseDto[],
    };

    for (let i = 0; i < users.length; i++) {
      const u = users[i];
      const row = i + 1;
      try {
        const existing = await this.userRepository.findOne({
          where: [
            { email: u.email },
            ...(u.IDNumber ? [{ IDNumber: u.IDNumber }] : []),
          ],
        });
        if (existing) {
          results.failedCreations++;
          results.errors.push({
            row,
            user: u,
            error: `Pengguna dengan email ${u.email} atau NIP ${u.IDNumber} sudah terdaftar`,
          });
          continue;
        }

        const created = await this.create({
          ...u,
          role: u.role || UserRole.ADMIN,
        });
        results.successfulCreations++;
        results.createdUsers.push(created);
      } catch (err: any) {
        results.failedCreations++;
        results.errors.push({
          row,
          user: u,
          error: err?.message || 'Gagal membuat akun staf',
        });
      }
    }

    return results;
  }
}
