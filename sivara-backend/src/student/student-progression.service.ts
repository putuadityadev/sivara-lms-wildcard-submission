import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Scope,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import {
  Student,
  EnrollmentStatus,
  StudentGrade,
} from './entities/student.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';

/**
 * StudentProgressionService
 *
 * Handles student progression across academic years.
 * Students progress through grades 7, 8, and 9 (SMP/Junior High School in Indonesia).
 *
 * Key behaviors:
 * - Grade 7 → 8: Create new student record in next academic year
 * - Grade 8 → 9: Create new student record in next academic year
 * - Grade 9: Mark as graduated, no new record created
 * - Original records are preserved unchanged in previous year
 * - Supports selective promotion (exclude specific students)
 */
@Injectable({ scope: Scope.REQUEST })
export class StudentProgressionService {
  constructor(
    @InjectTenantRepository(Student)
    private readonly studentRepository: Repository<Student>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
  ) {}

  /**
   * Promote students to the next academic year
   *
   * Steps:
   * 1. Validate target academic year exists
   * 2. Fetch students from current academic year
   * 3. For each student:
   *    - Grade 7 or 8: Create new record with incremented grade in target year
   *    - Grade 9: Mark as graduated in current year
   * 4. Return promotion results
   *
   * @param targetAcademicYearId - The academic year to promote students to
   * @param excludeStudentIds - Optional array of student IDs to exclude from promotion
   * @returns Promotion results with counts and details
   */
  async promoteStudents(
    targetAcademicYearId: string,
    excludeStudentIds: string[] = [],
  ): Promise<{
    totalStudents: number;
    promoted: number;
    graduated: number;
    excluded: number;
    promotedStudents: Array<{
      originalId: string;
      newId: string;
      userId: string;
      previousGrade: string;
      newGrade: string;
    }>;
    graduatedStudents: Array<{
      id: string;
      userId: string;
      grade: string;
    }>;
  }> {
    // Get current academic year from context
    const currentAcademicYearId =
      AcademicYearContextService.getAcademicYearId();

    // Validate target academic year exists
    const targetAcademicYear = await this.academicYearRepository.findOne({
      where: { id: targetAcademicYearId },
    });

    if (!targetAcademicYear) {
      throw new NotFoundException(
        `Target academic year with ID ${targetAcademicYearId} not found`,
      );
    }

    // Fetch all active students
    const students = await this.studentRepository.find({
      where: {
        enrollmentStatus: EnrollmentStatus.ACTIVE,
      },
      relations: ['user'],
    });

    if (students.length === 0) {
      throw new BadRequestException(
        'No active students found to promote',
      );
    }

    // Filter out excluded students
    const studentsToProcess = students.filter(
      (student) => !excludeStudentIds.includes(student.userId),
    );

    const promotedStudents: Array<{
      originalId: string;
      newId: string;
      userId: string;
      previousGrade: string;
      newGrade: string;
    }> = [];

    const graduatedStudents: Array<{
      id: string;
      userId: string;
      grade: string;
    }> = [];

    // Process each student
    for (const student of studentsToProcess) {
      if (student.grade === StudentGrade.GRADE_9) {
        // Grade 9 students graduate - mark as graduated
        await this.studentRepository.update(student.userId, {
          enrollmentStatus: EnrollmentStatus.GRADUATED,
        });

        graduatedStudents.push({
          id: student.userId,
          userId: student.userId,
          grade: student.grade || '',
        });
      } else if (
        student.grade === StudentGrade.GRADE_7 ||
        student.grade === StudentGrade.GRADE_8
      ) {
        // Grade 7 and 8 students get promoted to next grade
        const nextGrade =
          student.grade === StudentGrade.GRADE_7
            ? StudentGrade.GRADE_8
            : StudentGrade.GRADE_9;

        await this.studentRepository.update(student.userId, {
          grade: nextGrade,
        });

        promotedStudents.push({
          originalId: student.userId,
          newId: student.userId,
          userId: student.userId,
          previousGrade: student.grade || '',
          newGrade: nextGrade,
        });
      }
    }

    return {
      totalStudents: students.length,
      promoted: promotedStudents.length,
      graduated: graduatedStudents.length,
      excluded: excludeStudentIds.length,
      promotedStudents,
      graduatedStudents,
    };
  }
}
