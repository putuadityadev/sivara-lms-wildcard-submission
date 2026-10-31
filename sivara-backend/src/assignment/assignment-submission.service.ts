import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Scope,
} from '@nestjs/common';
import { Repository, In } from 'typeorm';
import {
  AssignmentSubmission,
  SubmissionStatus,
} from './entities/assignment-submission.entity';
import { Assignment } from './entities/assignment.entity';
import { User, UserRole } from '../user/entities/user.entity';
import { CreateAssignmentSubmissionDto } from './dto/create-assignment-submission.dto';
import { UpdateAssignmentSubmissionDto } from './dto/update-assignment-submission.dto';
import { AssignmentSubmissionResponseDto } from './dto/assignment-submission-response.dto';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { Student } from '../student/entities/student.entity';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/entities/notification.entity';

/**
 * AssignmentSubmissionService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2025-01-17
 * Phase: 4 (Complex Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: AssignmentModule, UserModule, StudentModule
 * Dependents: None
 */
@Injectable({ scope: Scope.REQUEST })
export class AssignmentSubmissionService {
  constructor(
    @InjectTenantRepository(AssignmentSubmission)
    private readonly submissionRepository: Repository<AssignmentSubmission>,
    @InjectTenantRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Student)
    private readonly studentRepository: Repository<Student>,
    private readonly notificationService: NotificationService,
  ) {}

  async create(
    createDto: CreateAssignmentSubmissionDto,
    studentId: string,
    fileName?: string,
  ): Promise<AssignmentSubmissionResponseDto> {
    const assignment = await this.assignmentRepository.findOne({
      where: { id: createDto.assignmentId },
      relations: ['course'],
    });

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    // Check if assignment is active
    if (!assignment.isActive) {
      throw new BadRequestException(
        'Assignment submissions are currently disabled',
      );
    }

    // Check deadline and determine submission status
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    const isLate = now > dueDate;

    // Optional: Prevent submissions after a certain period (e.g., 7 days after due date)
    const maxLateDays = 7;
    const maxLateDate = new Date(
      dueDate.getTime() + maxLateDays * 24 * 60 * 60 * 1000,
    );

    if (now > maxLateDate) {
      throw new BadRequestException(
        `Submissions are no longer accepted. The deadline was ${dueDate.toLocaleDateString()} and the grace period has expired.`,
      );
    }

    const student = await this.userRepository.findOne({
      where: { id: studentId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Check if submission already exists
    const existingSubmission = await this.submissionRepository.findOne({
      where: {
        assignment: { id: assignment.id },
        student: { id: student.id },
      },
    });

    if (existingSubmission) {
      // If submission exists but is NOT_SUBMITTED, update it
      if (existingSubmission.status === SubmissionStatus.NOT_SUBMITTED) {
        existingSubmission.submissionDate = now;
        existingSubmission.filePath = fileName || null;
        existingSubmission.externalLink = createDto.externalLink || null;
        existingSubmission.submissionText = createDto.submissionText || null;
        existingSubmission.status = isLate
          ? SubmissionStatus.LATE
          : SubmissionStatus.SUBMITTED;
        existingSubmission.remarks = createDto.remarks || null;

        const saved = await this.submissionRepository.save(existingSubmission);
        // Reload with relations for DTO
        const reloaded = await this.submissionRepository.findOne({
          where: { id: saved.id },
          relations: ['assignment', 'assignment.course', 'student'],
        });
        return new AssignmentSubmissionResponseDto(reloaded!);
      } else {
        // If already submitted, throw error
        throw new BadRequestException(
          'Submission already exists for this assignment',
        );
      }
    }

    // Create new submission (for cases where auto-enrollment is disabled)
    const submission = this.submissionRepository.create({
      assignment,
      student,
      submissionDate: now,
      filePath: fileName || null,
      externalLink: createDto.externalLink || null,
      submissionText: createDto.submissionText || null,
      status: isLate ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED,
      remarks: createDto.remarks || null,
    });

    const saved = await this.submissionRepository.save(submission);
    // Reload with relations for DTO
    const reloaded = await this.submissionRepository.findOne({
      where: { id: saved.id },
      relations: ['assignment', 'assignment.course', 'student'],
    });
    return new AssignmentSubmissionResponseDto(reloaded!);
  }

  async findByAssignment(
    assignmentId: string,
    status?: string,
    user?: User,
  ): Promise<AssignmentSubmissionResponseDto[]> {
    const assignment = await this.assignmentRepository.findOne({
      where: { id: assignmentId },
      relations: ['course'],
    });

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    // Build query conditions
    const whereConditions: any = {
      assignment: { id: assignmentId },
    };

    if (status) {
      whereConditions.status = status;
    }

    // If user is a student, only show their own submission
    if (user && user.role === UserRole.STUDENT) {
      whereConditions.student = { id: user.id };
    }

    const submissions = await this.submissionRepository.find({
      where: whereConditions,
      relations: ['assignment', 'assignment.course', 'student'],
      order: { submittedAt: 'DESC' },
    });

    return submissions.map((sub) => new AssignmentSubmissionResponseDto(sub));
  }

  async findByStudent(
    studentId: string,
    user: User,
  ): Promise<AssignmentSubmissionResponseDto[]> {
    // Students can only view their own submissions
    if (user.role === UserRole.STUDENT && user.id !== studentId) {
      throw new ForbiddenException('You can only view your own submissions');
    }

    const submissions = await this.submissionRepository.find({
      where: { student: { id: studentId } },
      relations: ['assignment', 'assignment.course', 'student'],
      order: { submittedAt: 'DESC' },
    });

    return submissions.map((sub) => new AssignmentSubmissionResponseDto(sub));
  }

  async findOne(id: string, user: User): Promise<AssignmentSubmission> {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['assignment', 'assignment.course', 'student'],
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    // Students can only view their own submissions
    if (user.role === 'STUDENT' && submission.student.id !== user.id) {
      throw new ForbiddenException('You can only view your own submissions');
    }

    return submission;
  }

  async gradeSubmission(
    id: string,
    updateDto: UpdateAssignmentSubmissionDto,
    teacher: User,
  ): Promise<AssignmentSubmission> {
    if (teacher.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Only teachers can grade submissions');
    }

    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['assignment', 'assignment.course', 'student'],
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    // Update submission with grade and feedback
    if (updateDto.grade !== undefined) {
      submission.grade = updateDto.grade;
    }
    if (updateDto.feedback !== undefined) {
      submission.feedback = updateDto.feedback || null;
    }
    submission.status = SubmissionStatus.GRADED;

    const saved = await this.submissionRepository.save(submission);

    try {
      await this.notificationService.sendToUser(submission.studentId, {
        type: NotificationType.ASSIGNMENT_GRADED,
        title: `Nilai Rilis: ${submission.assignment?.title || 'Tugas'}`,
        body: `Tugas kamu telah dinilai (${submission.score ?? submission.grade}/100). Ketuk untuk melihat hasil evaluasi.`,
        data: {
          assignmentId: submission.assignmentId,
          submissionId: submission.id,
          route: '/assignments',
        },
      });
    } catch {
      // Non-blocking notification dispatch
    }

    return saved;
  }

  async update(
    id: string,
    updateDto: UpdateAssignmentSubmissionDto,
    user: User,
    fileName?: string,
  ): Promise<AssignmentSubmissionResponseDto> {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['assignment', 'student'],
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    // Students can only update their own submissions
    if (user.role === UserRole.STUDENT && submission.student.id !== user.id) {
      throw new ForbiddenException('You can only update your own submissions');
    }

    // Check if assignment is still open for submission
    const now = new Date();
    const dueDate = new Date(submission.assignment.dueDate);

    // Students can only update submissions that are not graded (unless returned for resubmission)
    if (
      user.role === UserRole.STUDENT &&
      submission.status === SubmissionStatus.GRADED
    ) {
      throw new BadRequestException('Cannot update graded submission');
    }

    // Allow resubmission for returned assignments
    const allowedStatusesForUpdate = [
      SubmissionStatus.NOT_SUBMITTED,
      SubmissionStatus.SUBMITTED,
      SubmissionStatus.LATE,
      SubmissionStatus.RETURNED,
    ];

    if (
      user.role === UserRole.STUDENT &&
      !allowedStatusesForUpdate.includes(submission.status)
    ) {
      throw new BadRequestException(
        'Cannot update submission with current status',
      );
    }

    // Update fields
    if (fileName) {
      submission.filePath = fileName;
    }
    if (updateDto.externalLink !== undefined) {
      submission.externalLink = updateDto.externalLink || null;
    }
    if (updateDto.submissionText !== undefined) {
      submission.submissionText = updateDto.submissionText || null;
    }
    if (updateDto.remarks !== undefined) {
      submission.remarks = updateDto.remarks || null;
    }

    // Update submission date and status if student is updating
    if (user.role === UserRole.STUDENT) {
      submission.submissionDate = now;
      submission.status =
        now > dueDate ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED;
    }

    const saved = await this.submissionRepository.save(submission);
    // Reload with relations for DTO
    const reloaded = await this.submissionRepository.findOne({
      where: { id: saved.id },
      relations: ['assignment', 'assignment.course', 'student'],
    });
    return new AssignmentSubmissionResponseDto(reloaded!);
  }

  async grade(
    id: string,
    score: number,
    feedback?: string,
    remarks?: string,
    status?: string,
  ): Promise<AssignmentSubmissionResponseDto> {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['assignment', 'assignment.course', 'student'],
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    submission.grade = score;
    submission.score = score !== undefined ? Math.round(Number(score)) : null;
    submission.gradedAt = new Date();
    if (feedback) {
      submission.feedback = feedback;
    } else {
      submission.feedback = null;
    }
    if (remarks) {
      submission.remarks = remarks;
    }
    submission.status = (status as SubmissionStatus) || SubmissionStatus.GRADED;

    const saved = await this.submissionRepository.save(submission);

    try {
      await this.notificationService.sendToUser(submission.studentId, {
        type: NotificationType.ASSIGNMENT_GRADED,
        title: `Nilai Rilis: ${submission.assignment?.title || 'Tugas'}`,
        body: `Tugas kamu telah dinilai (${submission.score ?? submission.grade}/100). Ketuk untuk melihat hasil evaluasi.`,
        data: {
          assignmentId: submission.assignmentId,
          submissionId: submission.id,
          route: '/assignments',
        },
      });
    } catch {
      // Non-blocking notification dispatch
    }

    return new AssignmentSubmissionResponseDto(saved);
  }

  async getSubmissionStats(assignmentId: string): Promise<{
    total: number;
    submitted: number;
    late: number;
    graded: number;
    notSubmitted: number;
  }> {
    const assignment = await this.assignmentRepository.findOne({
      where: { id: assignmentId },
      relations: ['course'],
    });

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    const submissions = await this.submissionRepository.find({
      where: { assignment: { id: assignmentId } },
    });

    const stats = {
      total: submissions.length,
      submitted: submissions.filter(
        (s) => s.status === SubmissionStatus.SUBMITTED,
      ).length,
      late: submissions.filter((s) => s.status === SubmissionStatus.LATE)
        .length,
      graded: submissions.filter((s) => s.status === SubmissionStatus.GRADED)
        .length,
      notSubmitted: 0, // This would need to be calculated based on enrolled students
    };

    return stats;
  }

  async bulkGrade(
    assignmentId: string,
    grades: Array<{
      submissionId: string;
      score: number;
      feedback?: string;
      remarks?: string;
      status?: string;
    }>,
    teacher: User,
  ): Promise<{ message: string; gradedCount: number }> {
    if (teacher.role !== UserRole.TEACHER && teacher.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only teachers or admins can grade submissions');
    }

    if (!grades || grades.length === 0) {
      return { message: 'No grades provided', gradedCount: 0 };
    }

    const assignment = await this.assignmentRepository.findOne({
      where: { id: assignmentId },
      relations: ['course'],
    });

    if (!assignment) {
      throw new NotFoundException(`Assignment with ID "${assignmentId}" not found`);
    }

    if (
      teacher.role === UserRole.TEACHER &&
      assignment.course?.teacher_id &&
      assignment.course.teacher_id !== teacher.id
    ) {
      throw new ForbiddenException('You are not authorized to grade this assignment');
    }

    const submissionIds = grades.map((g) => g.submissionId);
    const now = new Date();

    await this.submissionRepository.manager.transaction(
      async (transactionalEntityManager) => {
        const submissions = await transactionalEntityManager.find(
          AssignmentSubmission,
          {
            where: { id: In(submissionIds), assignment: { id: assignmentId } },
          },
        );

        const submissionMap = new Map<string, AssignmentSubmission>();
        for (const sub of submissions) {
          submissionMap.set(sub.id, sub);
        }

        const toSave: AssignmentSubmission[] = [];

        for (const item of grades) {
          const sub = submissionMap.get(item.submissionId);
          if (sub) {
            sub.grade = item.score;
            sub.score = item.score !== undefined ? Math.round(Number(item.score)) : null;
            sub.gradedAt = now;
            sub.feedback = item.feedback || null;
            if (item.remarks) sub.remarks = item.remarks;
            sub.status = (item.status as SubmissionStatus) || SubmissionStatus.GRADED;
            toSave.push(sub);
          }
        }

        if (toSave.length > 0) {
          await transactionalEntityManager.save(AssignmentSubmission, toSave);
        }
      },
    );

    // Notify graded students
    for (const item of grades) {
      const sub = await this.submissionRepository.findOne({
        where: { id: item.submissionId },
        select: ['id', 'studentId', 'assignmentId', 'score', 'grade'],
      });
      if (sub?.studentId) {
        try {
          await this.notificationService.sendToUser(sub.studentId, {
            type: NotificationType.ASSIGNMENT_GRADED,
            title: `Nilai Rilis: ${assignment.title || 'Tugas'}`,
            body: `Nilai tugas kamu telah keluar: ${sub.score ?? sub.grade ?? item.score}/100. Ketuk untuk melihat umpan balik guru.`,
            data: {
              assignmentId: sub.assignmentId,
              submissionId: sub.id,
              route: '/assignments',
            },
          });
        } catch {
          // Non-blocking notification dispatch
        }
      }
    }

    return {
      message: 'Submissions graded successfully',
      gradedCount: grades.length,
    };
  }
}

