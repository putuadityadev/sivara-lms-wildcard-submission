import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToClass } from 'class-transformer';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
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
    id: string, // Changed from number to string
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

    const result = await this.userRepository.delete(id);
    return { affected: result.affected || 0, id };
  }
}
