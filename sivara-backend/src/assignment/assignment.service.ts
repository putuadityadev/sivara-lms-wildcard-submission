import {
  Injectable,
  NotFoundException,
  Scope,
} from "@nestjs/common";
import { Repository, In } from 'typeorm';
import { Assignment } from './entities/assignment.entity';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { Course } from '../course/entities/course.entity';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../class-enrollment/entities/class-enrollment.entity';
import {
  AssignmentSubmission,
  SubmissionStatus,
} from './entities/assignment-submission.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/entities/notification.entity';

/**
 * AssignmentService - Tenant-aware and Academic Year-scoped service
 * with Session-Optional assignment support.
 */
@Injectable({ scope: Scope.REQUEST })
export class AssignmentService {
  constructor(
    @InjectTenantRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly classEnrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(AssignmentSubmission)
    private readonly assignmentSubmissionRepository: Repository<AssignmentSubmission>,
    private readonly notificationService: NotificationService,
  ) {}

  async create(createAssignmentDto: CreateAssignmentDto): Promise<Assignment> {
    const courseId = createAssignmentDto.courseId || createAssignmentDto.course_id;
    const sessionId = createAssignmentDto.sessionId || createAssignmentDto.session_id;
    if (!courseId) {
      throw new NotFoundException('courseId is required');
    }
    const { course_id, session_id, ...assignmentData } = createAssignmentDto;

    // Find the course with academic year
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['academic_year'],
    });
    if (!course) {
      throw new NotFoundException(`Course with ID "${courseId}" not found`);
    }

    const assignment = this.assignmentRepository.create({
      ...assignmentData,
      courseId,
      sessionId: sessionId || null,
      academic_year_id: course.academic_year_id,
      maxScore: createAssignmentDto.maxScore ?? 100,
    });

    const savedAssignment = await this.assignmentRepository.save(assignment);

    // Auto-enroll students if enabled (default is true)
    if (assignmentData.autoEnrollStudents !== false) {
      await this.autoEnrollStudents(savedAssignment, course.class_id);
    }

    // Trigger push notification to class
    try {
      await this.notificationService.sendToClass(course.class_id, {
        type: NotificationType.ASSIGNMENT_NEW,
        title: `Tugas Baru: ${savedAssignment.title}`,
        body: `Tugas baru telah diterbitkan untuk kelasmu. Batas waktu: ${new Date(savedAssignment.dueDate).toLocaleDateString('id-ID')}.`,
        data: {
          assignmentId: savedAssignment.id,
          route: '/assignments',
        },
      });
    } catch {
      // Non-blocking notification dispatch
    }

    return this.findOne(savedAssignment.id);
  }

  private async autoEnrollStudents(
    assignment: Assignment,
    classId: string,
  ): Promise<void> {
    try {
      // Get all enrolled students in the class
      const enrollments = await this.classEnrollmentRepository.find({
        where: {
          class_id: classId,
          status: EnrollmentStatus.ACTIVE,
        },
        relations: ['student'],
      });

      // Create assignment submissions for each enrolled student with NOT_SUBMITTED status
      const submissions = enrollments.map((enrollment) =>
        this.assignmentSubmissionRepository.create({
          assignmentId: assignment.id,
          studentId: enrollment.student_id,
          submittedAt: null,
          status: SubmissionStatus.NOT_SUBMITTED,
        }),
      );

      if (submissions.length > 0) {
        await this.assignmentSubmissionRepository.save(submissions);
      }
    } catch (error) {
      console.error('Error auto-enrolling students:', error);
    }
  }

  async findAll(teacherId?: string): Promise<Assignment[]> {
    let academicYearId: string | null = null;
    try {
      academicYearId = AcademicYearContextService.getAcademicYearId();
    } catch {
      // optional
    }

    const whereClause: any = {};
    if (academicYearId) {
      whereClause.academic_year_id = academicYearId;
    }
    if (teacherId) {
      whereClause.course = { teacher_id: teacherId };
    }

    return this.assignmentRepository.find({
      where: whereClause,
      relations: ['course', 'session', 'academicYear', 'submissions'],
      order: { dueDate: 'DESC' },
    });
  }


  async findOne(id: string): Promise<Assignment> {
    const assignment = await this.assignmentRepository.findOne({
      where: { id },
      relations: ['course', 'session', 'academicYear', 'submissions'],
    });
    if (!assignment) {
      throw new NotFoundException(`Assignment with ID "${id}" not found`);
    }
    return assignment;
  }

  async findByCourse(
    courseId: string,
    sessionId?: string,
  ): Promise<Assignment[]> {
    const whereClause: any = {
      courseId,
    };
    if (sessionId) {
      whereClause.sessionId = sessionId;
    }

    return this.assignmentRepository.find({
      where: whereClause,
      relations: ['course', 'session', 'submissions'],
      order: { dueDate: 'ASC' },
    });
  }

  async findByStudent(studentId: string): Promise<Assignment[]> {
    let academicYearId: string | null = null;
    try {
      academicYearId = AcademicYearContextService.getAcademicYearId();
    } catch {
      // optional
    }

    // Get all active enrollments for the student
    const enrollments = await this.classEnrollmentRepository.find({
      where: {
        student_id: studentId,
        status: EnrollmentStatus.ACTIVE,
      },
      relations: ['class'],
    });

    if (enrollments.length === 0) {
      return [];
    }

    const classIds = enrollments.map((enrollment) => enrollment.class_id);

    const courseWhere: any = {
      class_id: In(classIds),
    };
    if (academicYearId) {
      courseWhere.academic_year_id = academicYearId;
    }

    const courses = await this.courseRepository.find({
      where: courseWhere,
      relations: ['class'],
    });

    if (courses.length === 0) {
      return [];
    }

    const courseIds = courses.map((course) => course.id);

    const assignmentWhere: any = {
      courseId: In(courseIds),
      isActive: true,
    };
    if (academicYearId) {
      assignmentWhere.academic_year_id = academicYearId;
    }

    return this.assignmentRepository.find({
      where: assignmentWhere,
      relations: ['course', 'course.class', 'session'],
      order: { dueDate: 'ASC' },
    });
  }

  async update(id: string, updateAssignmentDto: any) {
    const assignment = await this.findOne(id);

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    if (updateAssignmentDto.courseId) {
      const course = await this.courseRepository.findOne({
        where: { id: updateAssignmentDto.courseId },
        relations: ['academic_year'],
      });

      if (!course) {
        throw new NotFoundException(
          `Course with ID "${updateAssignmentDto.courseId}" not found`,
        );
      }
    }

    if (updateAssignmentDto.sessionId !== undefined) {
      assignment.sessionId = updateAssignmentDto.sessionId || null;
    }

    Object.assign(assignment, updateAssignmentDto);
    await this.assignmentRepository.save(assignment);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const assignment = await this.findOne(id);
    await this.assignmentSubmissionRepository.delete({ assignmentId: id });
    await this.assignmentRepository.remove(assignment);
  }
}
