import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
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
    user.IDNumber = createUserDto.IDNumber;
    user.createdAt = new Date();
    user.updatedAt = new Date();

    const savedUser = await this.userRepository.save(user);
    return plainToClass(UserResponseDto, savedUser, {
      excludeExtraneousValues: false,
    });
  }

  async findAll(role?: string): Promise<UserResponseDto[]> {
    const whereCondition = role ? { role: role as any } : {};
    const users = await this.userRepository.find({
      where: whereCondition,
      order: { createdAt: 'DESC' },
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

  async remove(id: string): Promise<{ affected: number; id: string }> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const result = await this.userRepository.delete(id);
    return { affected: result.affected || 0, id };
  }
}
