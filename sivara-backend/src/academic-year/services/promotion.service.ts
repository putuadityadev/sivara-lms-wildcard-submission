import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { Repository, In } from 'typeorm';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { AcademicYear, AcademicYearStatus } from '../entities/academic-year.entity';
import { Class, ClassLevel } from '../../class/entities/class.entity';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../../class-enrollment/entities/class-enrollment.entity';
import { StudentProfile, StudentGrade } from '../../student/entities/student-profile.entity';
import { User } from '../../user/entities/user.entity';
import { StudentSemesterGrade } from '../entities/student-semester-grade.entity';

export class StudentDecisionItem {
  studentId: string;
  action: 'PROMOTE' | 'RETAIN' | 'GRADUATE';
  targetClassName?: string;
}

export class ExecutePromotionDto {
  currentAcademicYearId?: string;
  targetYear: string; // e.g. "2026/2027"
  targetStartDate: string; // "2026-07-01"
  targetEndDate: string; // "2027-06-30"
  targetDescription?: string;
  studentDecisions?: StudentDecisionItem[];
}

@Injectable({ scope: Scope.REQUEST })
export class PromotionService {
  private readonly logger = new Logger(PromotionService.name);

  constructor(
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    @InjectTenantRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly enrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(StudentProfile)
    private readonly studentProfileRepository: Repository<StudentProfile>,
    @InjectTenantRepository(StudentSemesterGrade)
    private readonly gradeRepository: Repository<StudentSemesterGrade>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * AUDIT KELAYAKAN KENAIKAN KELAS & KELULUSAN
   *
   * Fetches the roster of students enrolled in the current academic year,
   * evaluates their performance from semester grades, and provides
   * recommended promotion actions (7->8, 8->9, 9->GRADUATE).
   */
  async getPromotionEligibility(currentAcademicYearId: string) {
    const currentYear = await this.academicYearRepository.findOne({
      where: { id: currentAcademicYearId },
    });
    if (!currentYear) {
      throw new NotFoundException('Tahun ajaran tidak ditemukan');
    }

    // Find all classes in this academic year
    const classes = await this.classRepository.find({
      where: { academic_year_id: currentAcademicYearId },
      order: { level: 'ASC', name: 'ASC' },
      relations: ['homeroom_teacher'],
    });

    const classIds = classes.map((c) => c.id);
    if (classIds.length === 0) {
      return {
        academicYear: currentYear,
        stats: {
          totalStudents: 0,
          promoteCount: 0,
          graduateCount: 0,
          riskCount: 0,
        },
        roster: [],
      };
    }

    // Find all active student enrollments
    const enrollments = await this.enrollmentRepository.find({
      where: { class_id: In(classIds), status: EnrollmentStatus.ACTIVE },
      relations: ['student', 'class'],
      order: { class_id: 'ASC', student_number: 'ASC' },
    });

    // Query average grade for all enrolled students in this academic year
    // 1. First check frozen grades
    const gradesRaw = await this.gradeRepository
      .createQueryBuilder('g')
      .select('g.student_id', 'studentId')
      .addSelect('AVG(g.final_score)', 'avgScore')
      .where('g.academic_year_id = :yearId', { yearId: currentAcademicYearId })
      .groupBy('g.student_id')
      .getRawMany();

    const scoreMap = new Map<string, number>();
    for (const row of gradesRaw) {
      scoreMap.set(row.studentId, Math.round(Number(row.avgScore) * 10) / 10);
    }

    // 2. If no frozen grades yet, compute live real scores from student assignments & exam sessions
    if (scoreMap.size === 0) {
      try {
        const liveAssignmentsRaw = await this.userRepository.manager
          .createQueryBuilder()
          .select('sub.student_id', 'studentId')
          .addSelect('AVG(sub.score)', 'avgScore')
          .from('assignment_submissions', 'sub')
          .innerJoin('assignments', 'a', 'a.id = sub.assignment_id')
          .innerJoin('courses', 'c', 'c.id = a.courseId')
          .where('c.academic_year_id = :yearId', { yearId: currentAcademicYearId })
          .andWhere('sub.score IS NOT NULL')
          .groupBy('sub.student_id')
          .getRawMany();

        const liveExamsRaw = await this.userRepository.manager
          .createQueryBuilder()
          .select('es.student_id', 'studentId')
          .addSelect('AVG(es.final_score)', 'avgScore')
          .from('exam_sessions', 'es')
          .innerJoin('exams', 'e', 'e.id = es.exam_id')
          .innerJoin('courses', 'c', 'c.id = e.course_id')
          .where('c.academic_year_id = :yearId', { yearId: currentAcademicYearId })
          .andWhere("es.status = 'completed'")
          .andWhere('es.final_score IS NOT NULL')
          .groupBy('es.student_id')
          .getRawMany();

        const studentScoresMap = new Map<string, { total: number; count: number }>();

        for (const row of liveAssignmentsRaw) {
          const sId = row.studentId;
          const sc = Number(row.avgScore);
          if (!studentScoresMap.has(sId)) {
            studentScoresMap.set(sId, { total: sc, count: 1 });
          } else {
            const cur = studentScoresMap.get(sId)!;
            cur.total += sc;
            cur.count += 1;
          }
        }

        for (const row of liveExamsRaw) {
          const sId = row.studentId;
          const sc = Number(row.avgScore);
          if (!studentScoresMap.has(sId)) {
            studentScoresMap.set(sId, { total: sc, count: 1 });
          } else {
            const cur = studentScoresMap.get(sId)!;
            cur.total += sc;
            cur.count += 1;
          }
        }

        for (const [sId, item] of studentScoresMap.entries()) {
          const realAvg = Math.round((item.total / item.count) * 10) / 10;
          scoreMap.set(sId, realAvg);
        }
      } catch (err) {
        this.logger.warn(`Failed to compute live scores for promotion audit: ${err?.message}`);
      }
    }

    let promoteCount = 0;
    let graduateCount = 0;
    let riskCount = 0;

    const roster = enrollments.map((enr) => {
      const student = enr.student;
      const cls = enr.class;
      const avgScore = scoreMap.has(student.id) ? scoreMap.get(student.id)! : null;

      let defaultAction: 'PROMOTE' | 'RETAIN' | 'GRADUATE' = 'PROMOTE';
      let targetLevel: string | null = null;
      let targetClassName: string | null = null;
      let isAtRisk = false;
      let recommendationReason = 'Memenuhi kriteria kenaikan kelas';

      const levelNum = Number(cls.level) || 7;

      if (levelNum >= 9) {
        defaultAction = 'GRADUATE';
        targetLevel = null;
        targetClassName = 'ALUMNI';
        recommendationReason = 'Tingkat akhir (Kelas 9) memenuhi kriteria kelulusan';
        graduateCount++;
      } else {
        targetLevel = String(levelNum + 1);
        targetClassName = this.computeNextTargetClassName(cls.name, levelNum);

        if (avgScore !== null && avgScore < 70) {
          isAtRisk = true;
          defaultAction = 'RETAIN';
          targetClassName = cls.name; // Keep in current class if retained
          recommendationReason = `Di bawah KKTP (Nilai: ${avgScore} < 70)`;
          riskCount++;
        } else {
          if (avgScore !== null) {
            recommendationReason = avgScore >= 85 ? `Sangat Baik (Nilai: ${avgScore})` : `Memenuhi KKTP (Nilai: ${avgScore})`;
          } else {
            recommendationReason = 'Belum ada penilaian tersimpan (Simulasi Awal)';
          }
          promoteCount++;
        }
      }

      return {
        enrollmentId: enr.id,
        studentId: student.id,
        studentNumber: enr.student_number || student.IDNumber || '-',
        fullName: student.fullName,
        currentClassId: cls.id,
        currentClassName: cls.name,
        currentLevel: cls.level,
        averageScore: avgScore,
        isAtRisk,
        recommendedAction: defaultAction,
        defaultTargetClassName: targetClassName,
        targetLevel,
        recommendationReason,
      };
    });

    return {
      academicYear: {
        id: currentYear.id,
        name: currentYear.name,
        year: currentYear.year,
        semester: currentYear.semester,
        status: currentYear.status,
      },
      stats: {
        totalStudents: enrollments.length,
        promoteCount,
        graduateCount,
        riskCount,
      },
      roster,
    };
  }

  /**
   * EKSEKUSI TRANSAKSI ATOMIK KENAIKAN KELAS & KELULUSAN
   *
   * Executes promotion in a single database transaction:
   * 1. Creates new academic year (Semester 1 / Ganjil) with status ACTIVE.
   * 2. Sets old academic year status ARCHIVED and inactive.
   * 3. Creates corresponding new classes in the new academic year.
   * 4. Promotes students: marks old enrollment INACTIVE, inserts new enrollment in new class, updates student profile.
   * 5. Graduates level 9 students: marks old enrollment GRADUATED, updates student profile status to GRADUATED.
   */
  async executePromotion(dto: ExecutePromotionDto, adminUserId: string) {
    const {
      currentAcademicYearId,
      targetYear,
      targetStartDate,
      targetEndDate,
      targetDescription,
      studentDecisions,
    } = dto;

    const currentYear = await this.academicYearRepository.findOne({
      where: { id: currentAcademicYearId },
    });
    if (!currentYear) {
      throw new NotFoundException('Tahun ajaran saat ini tidak ditemukan');
    }

    const queryRunner = this.academicYearRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(
        `Starting atomic promotion execution from ${currentYear.name} to ${targetYear} Semester Ganjil...`,
      );

      // 1. Create or find new Academic Year (Semester Ganjil, status: ACTIVE, is_active: true)
      const newYearName = `Tahun Ajaran ${targetYear} Semester Ganjil`;
      let targetAcademicYear = await queryRunner.manager.findOne(AcademicYear, {
        where: { year: targetYear, semester: 1 },
      });

      if (!targetAcademicYear) {
        targetAcademicYear = queryRunner.manager.create(AcademicYear, {
          year: targetYear,
          semester: 1,
          name: newYearName,
          start_date: new Date(targetStartDate),
          end_date: new Date(targetEndDate),
          description: targetDescription || `Tahun Ajaran Baru ${targetYear}`,
          is_active: true,
          status: AcademicYearStatus.ACTIVE,
        });
        targetAcademicYear = await queryRunner.manager.save(targetAcademicYear);
      } else {
        targetAcademicYear.is_active = true;
        targetAcademicYear.status = AcademicYearStatus.ACTIVE;
        await queryRunner.manager.save(targetAcademicYear);
      }

      // 2. Set previous academic years inactive and current to ARCHIVED
      currentYear.is_active = false;
      currentYear.status = AcademicYearStatus.ARCHIVED;
      await queryRunner.manager.save(currentYear);

      await queryRunner.manager
        .createQueryBuilder()
        .update(AcademicYear)
        .set({ is_active: false })
        .where('id != :newId', { newId: targetAcademicYear.id })
        .execute();

      // 3. Cache current classes & enrollments
      const currentClasses = await queryRunner.manager.find(Class, {
        where: { academic_year_id: currentAcademicYearId },
        relations: ['homeroom_teacher'],
      });

      const currentClassMap = new Map(currentClasses.map((c) => [c.id, c]));

      const activeEnrollments = await queryRunner.manager.find(ClassEnrollment, {
        where: {
          class_id: In(currentClasses.map((c) => c.id)),
          status: EnrollmentStatus.ACTIVE,
        },
        relations: ['class', 'student'],
      });

      // 4. Prepare target classes in new academic year cache
      const existingTargetClasses = await queryRunner.manager.find(Class, {
        where: { academic_year_id: targetAcademicYear.id },
      });
      const targetClassByName = new Map<string, Class>(
        existingTargetClasses.map((c) => [c.name, c]),
      );

      // Helper function to get or create target class
      const getOrCreateTargetClass = async (name: string, level: ClassLevel) => {
        let cls = targetClassByName.get(name);
        if (!cls) {
          cls = queryRunner.manager.create(Class, {
            name,
            level,
            academic_year_id: targetAcademicYear.id,
            is_active: true,
            max_students: 36,
            current_students: 0,
          });
          cls = await queryRunner.manager.save(cls);
          targetClassByName.set(name, cls);
        }
        return cls;
      };

      // 5. Decision map for overrides
      const decisionMap = new Map<string, StudentDecisionItem>();
      if (studentDecisions && studentDecisions.length > 0) {
        for (const item of studentDecisions) {
          decisionMap.set(item.studentId, item);
        }
      }

      let promotedCount = 0;
      let graduatedCount = 0;
      let retainedCount = 0;

      const now = new Date();

      for (const enr of activeEnrollments) {
        const student = enr.student;
        const currentCls = enr.class;
        const studentId = student.id;
        const currentLevel = String(currentCls.level);

        // Determine decision (from override or default)
        const customDecision = decisionMap.get(studentId);
        let action = customDecision?.action;

        if (!action) {
          if (currentLevel === '9') {
            action = 'GRADUATE';
          } else {
            action = 'PROMOTE';
          }
        }

        if (action === 'GRADUATE') {
          // Graduate student
          enr.status = EnrollmentStatus.GRADUATED;
          enr.end_date = now;
          await queryRunner.manager.save(enr);

          // Update student profile
          await queryRunner.manager
            .createQueryBuilder()
            .update(StudentProfile)
            .set({
              enrollmentStatus: EnrollmentStatus.GRADUATED,
            })
            .where('userId = :studentId', { studentId })
            .execute();

          graduatedCount++;
        } else if (action === 'PROMOTE') {
          // Promoted
          enr.status = EnrollmentStatus.INACTIVE;
          enr.end_date = now;
          await queryRunner.manager.save(enr);

          const nextLevelStr = currentLevel === '7' ? '8' : '9';
          const nextLevel = nextLevelStr === '8' ? ClassLevel.GRADE_8 : ClassLevel.GRADE_9;
          const nextGrade = nextLevelStr === '8' ? StudentGrade.GRADE_8 : StudentGrade.GRADE_9;

          const targetClassName =
            customDecision?.targetClassName ||
            currentCls.name.replace(/^7/, '8').replace(/^8/, '9');

          const newClass = await getOrCreateTargetClass(targetClassName, nextLevel);

          // Create new enrollment
          const newEnrollment = queryRunner.manager.create(ClassEnrollment, {
            student_id: studentId,
            class_id: newClass.id,
            student_number: enr.student_number,
            status: EnrollmentStatus.ACTIVE,
            enrollment_date: now,
          });
          await queryRunner.manager.save(newEnrollment);

          // Update class current_students count
          newClass.current_students = (newClass.current_students || 0) + 1;
          await queryRunner.manager.save(newClass);

          // Update student profile grade
          await queryRunner.manager
            .createQueryBuilder()
            .update(StudentProfile)
            .set({
              grade: nextGrade,
              enrollmentStatus: EnrollmentStatus.ACTIVE,
            })
            .where('userId = :studentId', { studentId })
            .execute();

          promotedCount++;
        } else if (action === 'RETAIN') {
          // Retained in same grade
          enr.status = EnrollmentStatus.INACTIVE;
          enr.end_date = now;
          await queryRunner.manager.save(enr);

          const sameLevel =
            currentLevel === '7'
              ? ClassLevel.GRADE_7
              : currentLevel === '8'
              ? ClassLevel.GRADE_8
              : ClassLevel.GRADE_9;

          const targetClassName = customDecision?.targetClassName || currentCls.name;
          const newClass = await getOrCreateTargetClass(targetClassName, sameLevel);

          const newEnrollment = queryRunner.manager.create(ClassEnrollment, {
            student_id: studentId,
            class_id: newClass.id,
            student_number: enr.student_number,
            status: EnrollmentStatus.ACTIVE,
            enrollment_date: now,
            notes: 'Tinggal kelas / retensi akademik',
          });
          await queryRunner.manager.save(newEnrollment);

          newClass.current_students = (newClass.current_students || 0) + 1;
          await queryRunner.manager.save(newClass);

          retainedCount++;
        }
      }

      await queryRunner.commitTransaction();

      this.logger.log(
        `Atomic promotion completed successfully: ${promotedCount} promoted, ${graduatedCount} graduated, ${retainedCount} retained.`,
      );

      return {
        success: true,
        message: `Kenaikan kelas berhasil dieksekusi secara transaksional. ${promotedCount} siswa naik kelas, ${graduatedCount} siswa lulus, ${retainedCount} siswa tinggal kelas.`,
        newAcademicYear: {
          id: targetAcademicYear.id,
          name: targetAcademicYear.name,
          year: targetAcademicYear.year,
          semester: targetAcademicYear.semester,
          status: targetAcademicYear.status,
        },
        stats: {
          totalProcessed: activeEnrollments.length,
          promotedCount,
          graduatedCount,
          retainedCount,
          newClassesCreated: targetClassByName.size,
        },
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Promotion failed, transaction rolled back: ${error.message}`, error.stack);
      throw new BadRequestException(`Gagal memproses kenaikan kelas: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Smart target class name computation:
   * Replaces the grade number (e.g. 7->8, 8->9) within any class name pattern
   * like "Kelas 7D" -> "Kelas 8D", "7D" -> "8D", "Kelas 7-KELASA" -> "Kelas 8-KELASA"
   */
  public computeNextTargetClassName(currentClassName: string, currentLevel: number): string {
    const levelNum = Number(currentLevel) || 7;
    if (levelNum >= 9) {
      return 'ALUMNI';
    }
    const nextLevel = levelNum + 1;
    // Replace the level digit in the class name:
    const regex = new RegExp(`\\b${levelNum}\\b|(?<=[^0-9]|^)${levelNum}(?=[^0-9]|$)`);
    if (regex.test(currentClassName)) {
      return currentClassName.replace(regex, String(nextLevel));
    }
    if (currentClassName.includes(String(levelNum))) {
      return currentClassName.replace(String(levelNum), String(nextLevel));
    }
    return `Kelas ${nextLevel}-${currentClassName.replace(/^Kelas\s*/i, '')}`;
  }
}

