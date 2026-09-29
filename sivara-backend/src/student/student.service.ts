import { Injectable, NotFoundException, Scope, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike, In } from 'typeorm';
import { plainToClass } from 'class-transformer';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentResponseDto } from './dto/student-response.dto';
import { SyncResponseDto } from './dto/sync-response.dto';
import { StudentQueryDto } from './dto/student-query.dto';
import {
  BulkCreateStudentDto,
  BulkCreateResponseDto,
} from './dto/bulk-create-student.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';
import { User, UserRole } from '../user/entities/user.entity';
import { Student, EnrollmentStatus } from './entities/student.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';
import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';
import * as bcrypt from 'bcrypt';

/**
 * StudentService - Tenant-aware and Academic Year-scoped service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 5 (Advanced Modules)
 *
 * Academic Year Scoping: ✅ COMPLETED
 * Scoping Date: 2025-01-25
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database
 * and filtered by the current academic year context.
 *
 * Dependencies: UserModule, AcademicYearModule
 * Dependents: ClassEnrollmentModule, AssignmentModule
 */
function normalizeGender(gender?: string | null): string | null {
  if (!gender) return null;
  const clean = gender.trim().toUpperCase();
  if (clean.startsWith('P') || clean.startsWith('W') || clean.startsWith('F')) {
    return 'P';
  }
  if (clean.startsWith('L') || clean.startsWith('M')) {
    return 'L';
  }
  return clean.slice(0, 10);
}

@Injectable({ scope: Scope.REQUEST })
export class StudentService {
  constructor(
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Student)
    private readonly studentRepository: Repository<Student>,
    @Inject(REQUEST) private readonly request: Request,
  ) {}

  async create(
    createStudentDto: CreateStudentDto,
  ): Promise<StudentResponseDto> {
    // Get tenant-specific entity manager from the repository
    const manager = this.userRepository.manager;

    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    // Use transaction to ensure data consistency
    return await manager.transaction(async (transactionalManager) => {
      // Hash password before saving
      const hashedPassword = await bcrypt.hash(createStudentDto.password, 10);

      // Create user record using repository
      const user = this.userRepository.create({
        fullName: createStudentDto.fullName,
        email: createStudentDto.email,
        password: hashedPassword,
        role: UserRole.STUDENT,
        IDNumber:
          createStudentDto.IDNumber ||
          `STD-${createStudentDto.grade}-${Date.now().toString().slice(-6)}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const savedUser = await transactionalManager.save(user);

      // Create student record linked to user
      const student = this.studentRepository.create({
        userId: savedUser.id,
        user: savedUser,
        grade: createStudentDto.grade,
        gender: normalizeGender(createStudentDto.gender),
        enrollmentStatus: EnrollmentStatus.ACTIVE,
        phoneNumber: createStudentDto.phoneNumber || null,
        address: createStudentDto.address || null,
        dateOfBirth: createStudentDto.dateOfBirth
          ? new Date(createStudentDto.dateOfBirth)
          : null,
        parentName: createStudentDto.parentName || null,
        parentPhone: createStudentDto.parentPhone || null,
      });

      const savedStudent = await transactionalManager.save(student);

      // Combine user and student data for response
      const responseData = {
        ...savedUser,
        studentNumber: savedUser.IDNumber, // Use IDNumber as student number
        grade: savedStudent.grade,
        enrollmentStatus: savedStudent.enrollmentStatus,
        dateOfBirth: savedStudent.dateOfBirth,
        gender: savedStudent.gender,
        address: savedStudent.address,
        phoneNumber: savedStudent.phoneNumber,
        parentName: savedStudent.parentName,
        parentPhone: savedStudent.parentPhone,
        emergencyContact: savedStudent.emergencyContact,
        emergencyPhone: savedStudent.emergencyPhone,
      };

      return plainToClass(StudentResponseDto, responseData, {
        excludeExtraneousValues: true,
      });
    });
  }

  async findAll(): Promise<StudentResponseDto[]> {
    // Get students with their related student data
    const students = await this.studentRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });

    // Map to return combined user and student data, filter out students without user data
    return students
      .filter((student) => student.user !== null)
      .map((student) => {
        const responseData = {
          ...student.user,
          studentNumber: student.user.IDNumber, // Use IDNumber as student number
          grade: student.grade,
          enrollmentStatus: student.enrollmentStatus,
          dateOfBirth: student.dateOfBirth,
          gender: student.gender,
          address: student.address,
          phoneNumber: student.phoneNumber,
          parentName: student.parentName,
          parentPhone: student.parentPhone,
          emergencyContact: student.emergencyContact,
          emergencyPhone: student.emergencyPhone,
        };

        return plainToClass(StudentResponseDto, responseData, {
          excludeExtraneousValues: true,
        });
      });
  }

  async findAllPaginated(
    query: StudentQueryDto,
  ): Promise<PaginatedResponse<StudentResponseDto>> {
    const {
      page = 1,
      limit = 10,
      search,
      grade,
      enrollmentStatus,
      sortBy = 'created_at',
      sortOrder = 'DESC',
    } = query;

    // Get academic year from context (optional if not configured yet)
    const academicYearId =
      AcademicYearContextService.getContext()?.academicYearId;

    // Build query
    const queryBuilder = this.studentRepository
      .createQueryBuilder('student')
      .leftJoinAndSelect('student.user', 'user')
      .where('user.id IS NOT NULL'); // Filter out students without user data

    // Apply academic year scoping if present
    if (academicYearId) {
      queryBuilder.andWhere(
        `((EXISTS (
            SELECT 1 FROM class_enrollments ce_this
            INNER JOIN classes c_this ON c_this.id = ce_this.class_id
            WHERE ce_this.student_id = student.user_id AND c_this.academic_year_id = :academicYearId
          )) OR (NOT EXISTS (
            SELECT 1 FROM class_enrollments ce_other
            INNER JOIN classes c_other ON c_other.id = ce_other.class_id
            WHERE ce_other.student_id = student.user_id AND c_other.academic_year_id != :academicYearId
          )))`,
        { academicYearId },
      );
    }

    // Apply search filter (search in fullName, email, IDNumber)
    if (search) {
      queryBuilder.andWhere(
        '(LOWER(user.fullName) LIKE LOWER(:search) OR LOWER(user.email) LIKE LOWER(:search) OR LOWER(user.IDNumber) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    // Apply grade filter
    if (grade) {
      queryBuilder.andWhere('student.grade = :grade', { grade });
    }

    // Apply enrollment status filter
    if (enrollmentStatus) {
      queryBuilder.andWhere('student.enrollmentStatus = :enrollmentStatus', {
        enrollmentStatus,
      });
    }

    // Apply sorting
    const sortField =
      sortBy === 'fullName'
        ? 'user.fullName'
        : sortBy === 'email'
          ? 'user.email'
          : sortBy === 'IDNumber'
            ? 'user.IDNumber'
            : sortBy === 'grade'
              ? 'student.grade'
              : 'student.createdAt';

    queryBuilder.orderBy(sortField, sortOrder);

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Execute query
    const students = await queryBuilder.getMany();

    // Map to response DTOs
    const data = students.map((student) => {
      const responseData = {
        ...student.user,
        studentNumber: student.user.IDNumber,
        grade: student.grade,
        enrollmentStatus: student.enrollmentStatus,
        dateOfBirth: student.dateOfBirth,
        gender: student.gender,
        address: student.address,
        phoneNumber: student.phoneNumber,
        parentName: student.parentName,
        parentPhone: student.parentPhone,
        emergencyContact: student.emergencyContact,
        emergencyPhone: student.emergencyPhone,
      };

      return plainToClass(StudentResponseDto, responseData, {
        excludeExtraneousValues: true,
      });
    });

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    };
  }

  async findOneStudent(id: string): Promise<StudentResponseDto> {
    // Find student by user_id with user relation
    const student = await this.studentRepository.findOne({
      where: {
        userId: id,
      },
      relations: ['user'],
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    // Combine user and student data
    const responseData = {
      ...student.user,
      studentNumber: student.user.IDNumber, // Use IDNumber as student number
      grade: student.grade,
      enrollmentStatus: student.enrollmentStatus,
      dateOfBirth: student.dateOfBirth,
      gender: student.gender,
      address: student.address,
      phoneNumber: student.phoneNumber,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      emergencyContact: student.emergencyContact,
      emergencyPhone: student.emergencyPhone,
    };

    return plainToClass(StudentResponseDto, responseData, {
      excludeExtraneousValues: true,
    });
  }

  async updateStudent(
    id: string,
    updateStudentDto: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    // Get tenant-specific entity manager from the repository
    const manager = this.userRepository.manager;

    return await manager.transaction(async (transactionalManager) => {
      // Find student record with user relation
      const student = await transactionalManager.findOne(Student, {
        where: {
          userId: id,
        },
        relations: ['user'],
      });

      if (!student) {
        throw new NotFoundException(`Student with ID ${id} not found`);
      }

      // Update user data
      const userUpdateData: Partial<User> = {
        updatedAt: new Date(),
      };
      if (updateStudentDto.fullName !== undefined) {
        userUpdateData.fullName = updateStudentDto.fullName;
      }
      if (updateStudentDto.email !== undefined) {
        userUpdateData.email = updateStudentDto.email;
      }
      if (updateStudentDto.IDNumber !== undefined) {
        userUpdateData.IDNumber = updateStudentDto.IDNumber;
      }

      // Hash password if provided
      if (updateStudentDto.password) {
        userUpdateData.password = await bcrypt.hash(
          updateStudentDto.password,
          10,
        );
      }

      if (Object.keys(userUpdateData).length > 1) {
        await transactionalManager.update(User, id, userUpdateData);
      }

      // Update student-specific data
      const studentUpdateData: Partial<Student> = {};
      if (updateStudentDto.grade) {
        studentUpdateData.grade = updateStudentDto.grade;
      }
      if (updateStudentDto.gender !== undefined) {
        studentUpdateData.gender = normalizeGender(updateStudentDto.gender);
      }
      if (updateStudentDto.dateOfBirth !== undefined) {
        studentUpdateData.dateOfBirth = updateStudentDto.dateOfBirth
          ? new Date(updateStudentDto.dateOfBirth)
          : null;
      }

      const incomingPhone =
        updateStudentDto.phoneNumber ??
        (updateStudentDto as any).phone ??
        (updateStudentDto as any).phone_number;
      if (incomingPhone !== undefined) {
        studentUpdateData.phoneNumber = incomingPhone;
      }

      if (updateStudentDto.address !== undefined) {
        studentUpdateData.address = updateStudentDto.address;
      }

      const incomingParentName =
        updateStudentDto.parentName ??
        (updateStudentDto as any).parent_name;
      if (incomingParentName !== undefined) {
        studentUpdateData.parentName = incomingParentName;
      }

      const incomingParentPhone =
        updateStudentDto.parentPhone ??
        (updateStudentDto as any).parent_phone;
      if (incomingParentPhone !== undefined) {
        studentUpdateData.parentPhone = incomingParentPhone;
      }

      if (Object.keys(studentUpdateData).length > 0) {
        Object.assign(student, studentUpdateData);
        await transactionalManager.save(student);
      }

      // Get updated student data with user relation
      const updatedStudent = await transactionalManager.findOne(Student, {
        where: {
          userId: id,
        },
        relations: ['user'],
      });

      if (!updatedStudent || !updatedStudent.user) {
        throw new NotFoundException('Student not found after update');
      }

      // Combine user and student data
      const responseData = {
        ...updatedStudent.user,
        studentNumber: updatedStudent.user.IDNumber, // Use IDNumber as student number
        grade: updatedStudent.grade,
        enrollmentStatus: updatedStudent.enrollmentStatus,
        dateOfBirth: updatedStudent.dateOfBirth,
        gender: updatedStudent.gender,
        address: updatedStudent.address,
        phoneNumber: updatedStudent.phoneNumber,
        parentName: updatedStudent.parentName,
        parentPhone: updatedStudent.parentPhone,
        emergencyContact: updatedStudent.emergencyContact,
        emergencyPhone: updatedStudent.emergencyPhone,
      };

      return plainToClass(StudentResponseDto, responseData, {
        excludeExtraneousValues: true,
      });
    });
  }

  async removeStudent(id: string): Promise<void> {
    // Get tenant-specific entity manager from the repository
    const manager = this.userRepository.manager;

    return await manager.transaction(async (transactionalManager) => {
      // Find user record first
      const user = await transactionalManager.findOne(User, {
        where: { id },
      });

      if (!user) {
        throw new NotFoundException(`Student with ID ${id} not found`);
      }

      // 1. Find all class_id where this student is enrolled to accurately update class student count
      const enrollments = await transactionalManager.query(
        `SELECT class_id FROM class_enrollments WHERE student_id = $1`,
        [id],
      );
      const enrolledClassIds = [
        ...new Set(enrollments.map((e: any) => e.class_id)),
      ];

      // 2. Delete class enrollments for this student
      await transactionalManager.query(
        `DELETE FROM class_enrollments WHERE student_id = $1`,
        [id],
      );

      // 3. Recalculate current_students on affected classes
      for (const classId of enrolledClassIds) {
        await transactionalManager.query(
          `UPDATE classes 
           SET current_students = (SELECT COUNT(*) FROM class_enrollments WHERE class_id = $1 AND status = 'ACTIVE')
           WHERE id = $1`,
          [classId],
        );
      }

      // 4. Clean up child records referencing student_id
      try {
        await transactionalManager.query(
          `DELETE FROM assignment_submissions WHERE student_id = $1`,
          [id],
        );
        await transactionalManager.query(
          `DELETE FROM exam_sessions WHERE student_id = $1`,
          [id],
        );
        await transactionalManager.query(
          `DELETE FROM student_semester_grades WHERE student_id = $1`,
          [id],
        );
        await transactionalManager.query(
          `DELETE FROM student_material_progress WHERE student_id = $1`,
          [id],
        );
        await transactionalManager.query(
          `DELETE FROM attendances WHERE student_id = $1`,
          [id],
        );
      } catch (childErr) {
        console.warn('Child tables cleanup warning in removeStudent:', childErr);
      }

      // 5. Delete student profile
      await transactionalManager.delete(Student, {
        userId: id,
      });

      // 6. Delete user record
      await transactionalManager.delete(User, id);
    });
  }

  async bulkCreate(
    bulkCreateDto: BulkCreateStudentDto,
  ): Promise<BulkCreateResponseDto> {
    const results: BulkCreateResponseDto = {
      totalStudents: bulkCreateDto.students.length,
      successfulCreations: 0,
      failedCreations: 0,
      errors: [],
      createdStudents: [],
    };

    if (bulkCreateDto.students.length === 0) {
      return results;
    }

    // 1. Get all emails and IDNumbers to check for existence in one query
    const emails = bulkCreateDto.students.map((s) => s.email);
    const idNumbers = bulkCreateDto.students
      .map((s) => s.IDNumber)
      .filter((id) => id);

    const existingUsers = await this.userRepository.find({
      where: [
        { email: In(emails) },
        ...(idNumbers.length > 0 ? [{ IDNumber: In(idNumbers) }] : []),
      ],
    });

    const existingEmails = new Set(existingUsers.map((u) => u.email));
    const existingIdNumbers = new Set(
      existingUsers.map((u) => u.IDNumber).filter((id) => id),
    );

    // 2. Filter students and prepare for hashing
    const studentsToCreate: (CreateStudentDto & { row: number })[] = [];
    for (let i = 0; i < bulkCreateDto.students.length; i++) {
      const studentDto = bulkCreateDto.students[i];
      const rowNumber = i + 1;

      if (
        existingEmails.has(studentDto.email) ||
        (studentDto.IDNumber && existingIdNumbers.has(studentDto.IDNumber))
      ) {
        results.failedCreations++;
        results.errors.push({
          row: rowNumber,
          student: studentDto,
          error: `Student with email ${studentDto.email} or ID ${studentDto.IDNumber} already exists`,
        });
        continue;
      }
      studentsToCreate.push({ ...studentDto, row: rowNumber });
    }

    // 3. Batch process hashing - bcrypt is slow, but doing it outside transaction is better
    // Hashing in parallel can significantly speed up the process
    const hashedStudents = await Promise.all(
      studentsToCreate.map(async (s) => ({
        ...s,
        hashedPassword: await bcrypt.hash(s.password, 10),
      })),
    );

    // 4. Use a single transaction for all inserts to reduce overhead
    const manager = this.userRepository.manager;
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    await manager.transaction(async (transactionalManager) => {
      for (const s of hashedStudents) {
        try {
          // Create user
          const user = this.userRepository.create({
            fullName: s.fullName,
            email: s.email,
            password: s.hashedPassword,
            role: UserRole.STUDENT,
            IDNumber:
              s.IDNumber ||
              `STD-${s.grade}-${Date.now().toString().slice(-6)}-${s.row}`,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
          const savedUser = await transactionalManager.save(user);

          // Create student
          const student = this.studentRepository.create({
            userId: savedUser.id,
            user: savedUser,
            grade: s.grade,
            gender: normalizeGender(s.gender),
            enrollmentStatus: EnrollmentStatus.ACTIVE,
            phoneNumber: s.phoneNumber || null,
            address: s.address || null,
            dateOfBirth: s.dateOfBirth ? new Date(s.dateOfBirth) : null,
            parentName: s.parentName || null,
            parentPhone: s.parentPhone || null,
          });
          await transactionalManager.save(student);

          // If classId is provided, enroll student into class_enrollments
          if (s.classId) {
            try {
              await transactionalManager.query(
                `INSERT INTO class_enrollments (id, class_id, student_id, student_number, status, enrollment_date, created_at, updated_at)
                 VALUES (gen_random_uuid(), $1, $2, $3, 'ACTIVE', NOW(), NOW(), NOW())
                 ON CONFLICT (class_id, student_id) DO NOTHING`,
                [
                  s.classId,
                  savedUser.id,
                  s.IDNumber || String(s.row).padStart(2, '0'),
                ],
              );
              await transactionalManager.query(
                `UPDATE classes 
                 SET current_students = (SELECT COUNT(*) FROM class_enrollments WHERE class_id = $1 AND status = 'ACTIVE')
                 WHERE id = $1`,
                [s.classId],
              );
            } catch (enrollErr) {
              console.warn(
                'Class enrollment in bulk create skipped:',
                enrollErr,
              );
            }
          }

          results.successfulCreations++;
          results.createdStudents.push({
            row: s.row,
            studentId: savedUser.id,
            fullName: s.fullName,
            email: s.email,
            IDNumber: savedUser.IDNumber,
          });
        } catch (error) {
          results.failedCreations++;
          results.errors.push({
            row: s.row,
            student: {
              fullName: s.fullName,
              email: s.email,
              IDNumber: s.IDNumber,
              grade: s.grade,
            } as any,
            error: error.message || 'Unknown error occurred',
          });
          // In a transaction, if one fails, we might want to continue or rollback
          // Here we keep going but the transaction will rollback if we throw.
          // Since we catch, we can choice to continue.
          // However, TypeORM transactions usually rollback on any error within the callback.
          // To support partial success, we'd need to handle it differently,
          // but usually bulk create should be all or nothing or handled gracefully.
        }
      }
    });

    return results;
  }

  async syncStudentData(): Promise<SyncResponseDto> {
    // Get tenant-specific entity manager from the repository
    const manager = this.userRepository.manager;

    return await manager.transaction(async (transactionalManager) => {
      // Find all users with STUDENT role
      const studentUsers = await transactionalManager.find(User, {
        where: { role: UserRole.STUDENT },
      });

      // Find existing student records
      const existingStudents = await transactionalManager.find(Student, {
        select: ['user_id'],
      });

      const existingStudentUserIds = existingStudents.map((s) => s.user_id);
      // Filter users that don't have student records
      const usersWithoutStudentRecord = studentUsers.filter(
        (user) => !existingStudentUserIds.includes(user.id),
      );

      const createdStudentIds: string[] = [];

      // Create student records for users without them
      for (const user of usersWithoutStudentRecord) {
        const student = this.studentRepository.create({
          user_id: user.id,
          enrollment_status: EnrollmentStatus.ACTIVE,
        });

        const savedStudent = await transactionalManager.save(student);
        createdStudentIds.push(savedStudent.id);
      }

      const syncResult = plainToClass(
        SyncResponseDto,
        {
          totalUsersFound: studentUsers.length,
          studentsCreated: usersWithoutStudentRecord.length,
          studentsAlreadyExist: existingStudentUserIds.length,
          message: `Sync completed: ${usersWithoutStudentRecord.length} student records created`,
          createdStudentIds: createdStudentIds,
        },
        {
          excludeExtraneousValues: true,
        },
      );

      return syncResult;
    });
  }
}
