import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  UnprocessableEntityException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from './entities/class-enrollment.entity';
import { CreateClassEnrollmentDto } from './dto/create-class-enrollment.dto';
import { UpdateClassEnrollmentDto } from './dto/update-class-enrollment.dto';
import { ClassEnrollmentResponseDto } from './dto/class-enrollment-response.dto';
import { Class } from '../class/entities/class.entity';
import { User, UserRole } from '../user/entities/user.entity';
import { Student } from '../student/entities/student.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';

/**
 * ClassEnrollmentService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2025-01-17
 * Phase: 3 (Medium Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: ClassModule, UserModule, StudentModule
 * Dependents: CourseModule, AttendanceModule
 */
@Injectable({ scope: Scope.REQUEST })
export class ClassEnrollmentService {
  constructor(
    @InjectTenantRepository(ClassEnrollment)
    private readonly enrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Student)
    private readonly studentRepository: Repository<Student>,
  ) {}

  async create(
    createEnrollmentDto: CreateClassEnrollmentDto,
  ): Promise<ClassEnrollmentResponseDto> {
    try {
      // Validate class exists
      const classEntity = await this.classRepository.findOne({
        where: { id: createEnrollmentDto.class_id },
        relations: ['academic_year'],
      });
      if (!classEntity) {
        throw new NotFoundException(
          `Class with ID '${createEnrollmentDto.class_id}' not found`,
        );
      }

      // Validate student exists and has student role
      const student = await this.userRepository.findOne({
        where: { id: createEnrollmentDto.student_id },
      });
      if (!student) {
        throw new NotFoundException(
          `Student with ID '${createEnrollmentDto.student_id}' not found`,
        );
      }
      if (student.role !== UserRole.STUDENT) {
        throw new BadRequestException(
          'User must have student role to be enrolled in a class',
        );
      }

      // Validate student grade matches class level
      const studentEntity = await this.studentRepository.findOne({
        where: { userId: createEnrollmentDto.student_id },
      });
      if (!studentEntity) {
        throw new NotFoundException(
          `Student record not found for user ID '${createEnrollmentDto.student_id}'`,
        );
      }
      if (!studentEntity.grade) {
        throw new BadRequestException(
          'Student must have a grade assigned before enrollment',
        );
      }
      if (String(studentEntity.grade) !== String(classEntity.level)) {
        throw new BadRequestException(
          `Student grade '${studentEntity.grade}' does not match class level '${classEntity.level}'. Only students with matching grades can enroll in this class.`,
        );
      }

      // Check if student already has an active enrollment in another class for the same academic year
      const existingYearEnrollment = await this.enrollmentRepository.findOne({
        where: {
          student_id: createEnrollmentDto.student_id,
          status: EnrollmentStatus.ACTIVE,
          class: {
            academic_year_id: classEntity.academic_year_id,
          },
        },
        relations: ['class'],
      });
      if (
        existingYearEnrollment &&
        existingYearEnrollment.class_id !== classEntity.id
      ) {
        throw new UnprocessableEntityException({
          message: `Student is already enrolled in another class for this academic year`,
          error: 'Academic Year Duplicate Enrollment',
          statusCode: 422,
        });
      }

      // Check if student is already enrolled in this class
      const existingEnrollment = await this.enrollmentRepository.findOne({
        where: {
          student_id: createEnrollmentDto.student_id,
          class_id: createEnrollmentDto.class_id,
          status: EnrollmentStatus.ACTIVE,
        },
      });
      if (existingEnrollment) {
        throw new ConflictException(
          'Student is already enrolled in this class',
        );
      }

      // Check if class has reached maximum capacity
      const currentActiveEnrollments = await this.enrollmentRepository.count({
        where: {
          class_id: createEnrollmentDto.class_id,
          status: EnrollmentStatus.ACTIVE,
        },
      });

      if (currentActiveEnrollments >= classEntity.max_students) {
        throw new BadRequestException(
          `Class has reached maximum capacity of ${classEntity.max_students} students. Current enrollment: ${currentActiveEnrollments}`,
        );
      }

      // Check if student number is unique within the class
      const existingStudentNumber = await this.enrollmentRepository.findOne({
        where: {
          class_id: createEnrollmentDto.class_id,
          student_number: createEnrollmentDto.student_number,
        },
      });
      if (existingStudentNumber) {
        throw new ConflictException(
          'Student number already exists in this class',
        );
      }

      const enrollment = this.enrollmentRepository.create({
        student_id: createEnrollmentDto.student_id,
        class_id: createEnrollmentDto.class_id,
        student_number: createEnrollmentDto.student_number,
        status: createEnrollmentDto.status ?? EnrollmentStatus.ACTIVE,
        enrollment_date: createEnrollmentDto.enrollment_date
          ? new Date(createEnrollmentDto.enrollment_date)
          : new Date(),
        end_date: createEnrollmentDto.end_date
          ? new Date(createEnrollmentDto.end_date)
          : undefined, // Changed from null to undefined
        notes: createEnrollmentDto.notes,
      });

      const savedEnrollment = await this.enrollmentRepository.save(enrollment);

      // Update class current_students count
      await this.updateEnrollmentCount(createEnrollmentDto.class_id);

      return new ClassEnrollmentResponseDto(savedEnrollment);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Failed to create class enrollment');
    }
  }

  async findAll(
    includeRelations = false,
  ): Promise<ClassEnrollmentResponseDto[]> {
    const relations = includeRelations ? ['class', 'student'] : [];
    const enrollments = await this.enrollmentRepository.find({
      relations,
      order: { created_at: 'DESC' },
    });
    return enrollments.map(
      (enrollment) => new ClassEnrollmentResponseDto(enrollment),
    );
  }

  async findOne(
    id: string,
    includeRelations = false,
  ): Promise<ClassEnrollmentResponseDto> {
    const relations = includeRelations ? ['class', 'student'] : [];
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
      relations,
    });

    if (!enrollment) {
      throw new NotFoundException(`Class enrollment with ID '${id}' not found`);
    }

    return new ClassEnrollmentResponseDto(enrollment);
  }

  async findByClass(classId: string): Promise<ClassEnrollmentResponseDto[]> {
    const enrollments = await this.enrollmentRepository.find({
      where: { class_id: classId },
      relations: ['student', 'student.studentProfile'],
      order: { student_number: 'ASC' },
    });
    return enrollments.map(
      (enrollment) => new ClassEnrollmentResponseDto(enrollment),
    );
  }

  async findByStudent(
    studentId: string,
  ): Promise<ClassEnrollmentResponseDto[]> {
    const enrollments = await this.enrollmentRepository.find({
      where: { student_id: studentId },
      relations: ['class'],
      order: { enrollment_date: 'DESC' },
    });
    return enrollments.map(
      (enrollment) => new ClassEnrollmentResponseDto(enrollment),
    );
  }

  async update(
    id: string,
    updateEnrollmentDto: UpdateClassEnrollmentDto,
  ): Promise<ClassEnrollmentResponseDto> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
    });

    if (!enrollment) {
      throw new NotFoundException(`Class enrollment with ID '${id}' not found`);
    }

    // Validate class if being updated
    if (updateEnrollmentDto.class_id) {
      const classEntity = await this.classRepository.findOne({
        where: { id: updateEnrollmentDto.class_id },
      });
      if (!classEntity) {
        throw new NotFoundException(
          `Class with ID '${updateEnrollmentDto.class_id}' not found`,
        );
      }
    }

    // Validate student if being updated
    if (updateEnrollmentDto.student_id) {
      const student = await this.userRepository.findOne({
        where: { id: updateEnrollmentDto.student_id },
      });
      if (!student) {
        throw new NotFoundException(
          `Student with ID '${updateEnrollmentDto.student_id}' not found`,
        );
      }
      if (student.role !== UserRole.STUDENT) {
        throw new BadRequestException(
          'User must have student role to be enrolled in a class',
        );
      }
    }

    // Convert date strings to Date objects if provided
    const updateData = {
      ...updateEnrollmentDto,
      enrollment_date: updateEnrollmentDto.enrollment_date
        ? new Date(updateEnrollmentDto.enrollment_date)
        : undefined,
      end_date: updateEnrollmentDto.end_date
        ? new Date(updateEnrollmentDto.end_date)
        : undefined,
    };

    await this.enrollmentRepository.update(id, updateData);
    const updatedEnrollment = await this.enrollmentRepository.findOne({
      where: { id },
    });

    // Update class current_students count for both old and new class if class_id changed
    if (
      updateEnrollmentDto.class_id &&
      updateEnrollmentDto.class_id !== enrollment.class_id
    ) {
      await this.updateEnrollmentCount(enrollment.class_id);
      await this.updateEnrollmentCount(updateEnrollmentDto.class_id);
    } else {
      // Update current class count if status or other fields changed
      await this.updateEnrollmentCount(enrollment.class_id);
    }

    return new ClassEnrollmentResponseDto(updatedEnrollment!);
  }

  async remove(id: string): Promise<void> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
    });

    if (!enrollment) {
      throw new NotFoundException(`Class enrollment with ID '${id}' not found`);
    }

    try {
      await this.enrollmentRepository.delete(id);

      // Update class current_students count after deletion
      await this.updateEnrollmentCount(enrollment.class_id);
    } catch {
      throw new BadRequestException('Failed to delete class enrollment');
    }
  }

  async transferStudent(
    enrollmentId: string,
    newClassId: string,
    notes?: string,
  ): Promise<ClassEnrollmentResponseDto> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id: enrollmentId },
    });

    if (!enrollment) {
      throw new NotFoundException(
        `Class enrollment with ID '${enrollmentId}' not found`,
      );
    }

    // Validate new class exists
    const newClass = await this.classRepository.findOne({
      where: { id: newClassId },
    });
    if (!newClass) {
      throw new NotFoundException(`Class with ID '${newClassId}' not found`);
    }

    // Check if student is already enrolled in the new class
    const existingEnrollment = await this.enrollmentRepository.findOne({
      where: {
        student_id: enrollment.student_id,
        class_id: newClassId,
        status: EnrollmentStatus.ACTIVE,
      },
    });
    if (existingEnrollment) {
      throw new ConflictException(
        'Student is already enrolled in the target class',
      );
    }

    // End current enrollment
    await this.enrollmentRepository.update(enrollmentId, {
      status: EnrollmentStatus.TRANSFERRED,
      end_date: new Date(),
      notes: notes || 'Student transferred to another class',
    });

    // Create new enrollment in the new class
    const newEnrollment = this.enrollmentRepository.create({
      student_id: enrollment.student_id,
      class_id: newClassId,
      student_number: enrollment.student_number,
      status: EnrollmentStatus.ACTIVE,
      enrollment_date: new Date(),
      notes: notes || `Transferred from previous class`,
    });

    const savedEnrollment = await this.enrollmentRepository.save(newEnrollment);

    // Update class current_students count for both old and new class
    await this.updateEnrollmentCount(enrollment.class_id);
    await this.updateEnrollmentCount(newClassId);

    return new ClassEnrollmentResponseDto(savedEnrollment);
  }

  async toggleStatus(id: string): Promise<ClassEnrollmentResponseDto> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
    });

    if (!enrollment) {
      throw new NotFoundException(`Class enrollment with ID '${id}' not found`);
    }

    const newStatus =
      enrollment.status === EnrollmentStatus.ACTIVE
        ? EnrollmentStatus.INACTIVE
        : EnrollmentStatus.ACTIVE;

    // Create update object with proper typing
    const updateData: Partial<ClassEnrollment> = {
      status: newStatus,
    };

    // Handle end_date separately to avoid null assignment issues
    if (newStatus === EnrollmentStatus.INACTIVE) {
      updateData.end_date = new Date();
    } else {
      // For TypeORM update, we need to explicitly set to undefined to clear the field
      updateData.end_date = undefined;
    }

    await this.enrollmentRepository.update(id, updateData);

    const updatedEnrollment = await this.enrollmentRepository.findOne({
      where: { id },
    });

    // Update class current_students count after status change
    await this.updateEnrollmentCount(enrollment.class_id);

    return new ClassEnrollmentResponseDto(updatedEnrollment!);
  }

  /**
   * Find all active enrollments across all classes
   * Used to check which students are already enrolled
   */
  async findAllActive(): Promise<ClassEnrollmentResponseDto[]> {
    const enrollments = await this.enrollmentRepository.find({
      where: { status: EnrollmentStatus.ACTIVE },
      relations: ['student', 'class'],
      order: { enrollment_date: 'DESC' },
    });

    return enrollments.map(
      (enrollment) => new ClassEnrollmentResponseDto(enrollment),
    );
  }

  /**
   * Get eligible students for a class based on grade matching
   * Only returns students whose grade matches the class level and are not enrolled in any active class
   */
  async getEligibleStudentsForClass(classId: string): Promise<User[]> {
    // Get class information
    const classEntity = await this.classRepository.findOne({
      where: { id: classId },
    });
    if (!classEntity) {
      throw new NotFoundException(`Class with ID '${classId}' not found`);
    }

    console.log(
      `[getEligibleStudentsForClass] Looking for students with grade: ${classEntity.level} for class: ${classId}`,
    );

    // First, let's check all students with their grades for debugging
    const allStudents = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('student_profiles', 'student', 'student.user_id = user.id')
      .select(['user.id', 'user.fullName', 'user.email', 'student.grade'])
      .where('user.role = :role', { role: UserRole.STUDENT })
      .getRawMany();

    console.log(
      `[getEligibleStudentsForClass] Total students found: ${allStudents.length}`,
    );
    console.log(
      `[getEligibleStudentsForClass] Students with grades:`,
      allStudents.map((s) => ({
        name: s.user_fullName,
        grade: s.student_grade,
      })),
    );

    // Use only valid enum values for grade matching
    const gradeToMatch = classEntity.level;
    // Since the database enum only accepts '7', '8', '9', we only use the exact value
    const gradeVariations = [gradeToMatch];

    console.log(
      `[getEligibleStudentsForClass] Looking for grade variations:`,
      gradeVariations,
    );

    // Check students with matching grade using flexible matching
    const studentsWithMatchingGrade = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('student_profiles', 'student', 'student.user_id = user.id')
      .where('user.role = :role', { role: UserRole.STUDENT })
      .andWhere('student.grade IN (:...grades)', { grades: gradeVariations })
      .getMany();

    console.log(
      `[getEligibleStudentsForClass] Students with matching grade ${classEntity.level}: ${studentsWithMatchingGrade.length}`,
    );

    // Get students with matching grade who are not already enrolled in ANY active class
    const eligibleStudents = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('student_profiles', 'student', 'student.user_id = user.id')
      .leftJoinAndSelect('user.studentProfile', 'profile')
      .leftJoin(
        'class_enrollments',
        'enrollment',
        'enrollment.student_id = user.id AND enrollment.status = :activeStatus',
        { activeStatus: EnrollmentStatus.ACTIVE },
      )
      .where('user.role = :role', { role: UserRole.STUDENT })
      .andWhere('student.grade IN (:...grades)', { grades: gradeVariations })
      .andWhere('enrollment.id IS NULL') // Not enrolled in any active class
      .orderBy('user.fullName', 'ASC')
      .getMany();

    console.log(
      `[getEligibleStudentsForClass] Final eligible students: ${eligibleStudents.length}`,
    );
    console.log(
      `[getEligibleStudentsForClass] Eligible students:`,
      eligibleStudents.map((s) => ({
        id: s.id,
        name: s.fullName,
        email: s.email,
      })),
    );

    return eligibleStudents;
  }

  /**
   * Update the current_students count for a class based on active enrollments
   */
  private async updateEnrollmentCount(classId: string): Promise<void> {
    try {
      // Count active enrollments for the class using enum value
      const activeEnrollmentCount = await this.enrollmentRepository
        .createQueryBuilder('enrollment')
        .where('enrollment.class_id = :classId', { classId })
        .andWhere('enrollment.status = :status', {
          status: EnrollmentStatus.ACTIVE,
        })
        .getCount();

      console.log(
        `Updating class ${classId} enrollment count to ${activeEnrollmentCount}`,
      );

      // Update the class current_students field
      const updateResult = await this.classRepository.update(classId, {
        current_students: activeEnrollmentCount,
      });

      console.log(`Update result for class ${classId}:`, updateResult);
    } catch (error) {
      console.error(
        `Error updating enrollment count for class ${classId}:`,
        error,
      );
      throw error;
    }
  }
}
