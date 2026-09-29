import { Injectable, NotFoundException, BadRequestException, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, MoreThan } from 'typeorm';
import { plainToClass } from 'class-transformer';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../user/entities/user.entity';
import { Teacher } from './entities/teacher.entity';
import { Class } from '../class/entities/class.entity';
import { Course, CourseStatus } from '../course/entities/course.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { Material } from '../material/entities/material.entity';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../class-enrollment/entities/class-enrollment.entity';
import { Supervision } from '../supervision/entities/supervision.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import {
  TeacherDashboardResponseDto,
  ClassDataDto,
  CourseDataDto,
  EnrollmentRequestDto,
} from './dto/teacher-dashboard-response.dto';
import { TeacherQueryDto } from './dto/teacher-query.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

import { CreateTeacherWithDetailsDto } from './dto/create-teacher-with-details.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import {
  BulkCreateTeacherDto,
  BulkCreateResponseDto,
  TeacherError,
} from './dto/bulk-create-teacher.dto';
import { UserResponseDto } from '../user/dto/user-response.dto';
import {
  TeacherPerformanceDto,
  TeacherPerformanceOverviewDto,
  TeacherPerformanceDetailDto,
  CoursePerformanceDto,
  TeacherStatus,
  CourseStatus as DTOCourseStatus,
} from './dto/teacher-performance.dto';

/**
 * TeacherService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 5 (Advanced Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: UserModule, ClassModule, CourseModule, ClassEnrollmentModule, AssignmentModule, MaterialModule, SupervisionModule, AttendanceModule
 * Dependents: None
 */
@Injectable({ scope: Scope.REQUEST })
export class TeacherService {
  constructor(
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Teacher)
    private readonly teacherRepository: Repository<Teacher>,
    @InjectTenantRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly enrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
    @InjectTenantRepository(Material)
    private readonly materialRepository: Repository<Material>,
    @InjectTenantRepository(Supervision)
    private readonly supervisionRepository: Repository<Supervision>,
    @InjectTenantRepository(LiveCourseAttendance)
    private readonly attendanceRepository: Repository<LiveCourseAttendance>,
  ) {}

  async getDashboardData(
    teacherId: string,
  ): Promise<TeacherDashboardResponseDto> {
    // Verify teacher exists - Fixed: Use UserRole enum instead of string
    const teacher = await this.userRepository.findOne({
      where: { id: teacherId, role: UserRole.TEACHER },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    // Get teacher's classes with relations
    const classes = await this.classRepository.find({
      where: { homeroom_teacher_id: teacherId },
      relations: ['academic_year'],
    });

    // Get teacher's courses with relations
    const courses = await this.courseRepository.find({
      where: { teacher_id: teacherId },
      relations: ['subject', 'class', 'class.academic_year'],
      order: { created_at: 'DESC' },
      take: 5, // Recent 5 courses
    });

    // Get all teacher's courses (not limited to 5) for accurate calculations
    const allCourses = await this.courseRepository.find({
      where: { teacher_id: teacherId },
      relations: ['subject'],
    });

    // Get pending enrollment requests for teacher's classes
    const classIds = classes.map((cls) => cls.id);
    const courseClassIds = allCourses.map((c) => c.class_id).filter(Boolean);
    const allRelevantClassIds = [...new Set([...classIds, ...courseClassIds])];

    const enrollmentRequests = classIds.length > 0
      ? await this.enrollmentRepository.find({
          where: {
            class_id: In(classIds),
            status: EnrollmentStatus.ACTIVE,
          },
          relations: ['student', 'class'],
          order: { created_at: 'DESC' },
        })
      : [];

    // Calculate total students from all courses taught by teacher + homeroom
    const totalStudentsFromEnrollments = allRelevantClassIds.length > 0
      ? await this.enrollmentRepository.count({
          where: {
            class_id: In(allRelevantClassIds),
            status: EnrollmentStatus.ACTIVE,
          },
        })
      : 0;

    // Calculate pending assignments from all teacher's courses
    const courseIds = allCourses.map((course) => course.id);
    const pendingAssignments =
      courseIds.length > 0
        ? await this.assignmentRepository.count({
            where: {
              course: { id: In(courseIds) },
              isActive: true,
            },
          })
        : 0;

    // Calculate total materials from all subjects taught by teacher
    const subjectIds = [
      ...new Set(allCourses.map((course) => course.subject_id)),
    ];
    const totalMaterials =
      subjectIds.length > 0
        ? await this.materialRepository.count({
            where: {
              subject_id: In(subjectIds),
              is_active: true,
            },
          })
        : 0;

    // Calculate statistics
    const totalClasses = allCourses.length; // Count courses, not classes
    const totalStudents = totalStudentsFromEnrollments; // Count from actual enrollments

    // Map to DTOs
    const activeClasses: ClassDataDto[] = classes
      .filter((cls) => cls.is_active)
      .map((cls) => ({
        id: cls.id,
        name: cls.name,
        level: cls.level,
        currentStudents: cls.current_students,
        maxStudents: cls.max_students,
        academicYear: cls.academic_year?.name || 'Unknown',
      }));

    // Fixed: Remove 'code' property as it doesn't exist in Course entity
    const recentCourses: CourseDataDto[] = courses.map((course) => ({
      id: course.id,
      name: course.name,
      code: course.name, // Use name as code since code property doesn't exist
      subject: course.subject?.name || 'Unknown',
      className: course.class?.name || 'Unknown',
      academicYear: course.class?.academic_year?.name || 'Unknown',
    }));

    // Fixed: Use 'fullName' instead of 'full_name'
    const enrollmentRequestsDto: EnrollmentRequestDto[] =
      enrollmentRequests.map((req) => ({
        id: req.id,
        studentName: req.student?.fullName || 'Unknown',
        studentEmail: req.student?.email || 'Unknown',
        className: req.class?.name || 'Unknown',
        requestDate: req.created_at,
        status: req.status,
      }));

    return {
      totalClasses,
      totalStudents,
      pendingAssignments,
      totalMaterials,
      activeClasses,
      recentCourses,
      enrollmentRequests: enrollmentRequestsDto,
    };
  }

  // CRUD Operations for Teacher Management

  async createTeacherWithDetails(
    createTeacherDto: CreateTeacherWithDetailsDto,
  ): Promise<UserResponseDto> {
    // Hash password before saving
    const hashedPassword = await bcrypt.hash(createTeacherDto.password, 10);

    const teacherIdNumber =
      createTeacherDto.IDNumber ||
      createTeacherDto.employeeNumber ||
      `GUR-${Date.now().toString().slice(-6)}`;

    // Create User first
    const user = this.userRepository.create({
      fullName: createTeacherDto.fullName,
      email: createTeacherDto.email,
      password: hashedPassword,
      IDNumber: teacherIdNumber,
      role: UserRole.TEACHER,
    });

    const savedUser = await this.userRepository.save(user);

    try {
      // Create Teacher record with additional details
      const teacher = this.teacherRepository.create({
        userId: savedUser.id,
        user: savedUser,
        employeeNumber: createTeacherDto.employeeNumber || teacherIdNumber,
        department: createTeacherDto.department,
        specialization: createTeacherDto.specialization,
        educationLevel: createTeacherDto.educationLevel,
        certification: createTeacherDto.certification,
        phoneNumber: createTeacherDto.phoneNumber,
        address: createTeacherDto.address,
        gender: createTeacherDto.gender,
      });

      await this.teacherRepository.save(teacher);

      return plainToClass(UserResponseDto, savedUser, {
        excludeExtraneousValues: false,
      });
    } catch (error) {
      // If teacher creation fails, remove the user record to maintain consistency
      await this.userRepository.remove(savedUser);
      throw error;
    }
  }

  async findAllTeachers(): Promise<UserResponseDto[]> {
    const teachers = await this.userRepository.find({
      where: { role: UserRole.TEACHER },
      relations: ['teacherProfile'],
      order: { createdAt: 'DESC' },
    });

    return teachers.map((teacher) =>
      plainToClass(UserResponseDto, teacher, {
        excludeExtraneousValues: false,
      }),
    );
  }

  async findAllPaginated(
    query: TeacherQueryDto,
  ): Promise<PaginatedResponse<UserResponseDto>> {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.TEACHER });

    if (search) {
      queryBuilder.andWhere(
        '(LOWER(user.fullName) LIKE LOWER(:search) OR LOWER(user.email) LIKE LOWER(:search) OR LOWER(user.IDNumber) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    // Default sortBy to createdAt if not valid
    const validSortFields = ['fullName', 'email', 'IDNumber', 'createdAt'];
    const finalSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    queryBuilder.orderBy(`user.${finalSortBy}`, sortOrder);

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const teachers = await queryBuilder.getMany();

    const data = teachers.map((teacher) =>
      plainToClass(UserResponseDto, teacher, {
        excludeExtraneousValues: false,
      }),
    );

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOneTeacher(id: string): Promise<UserResponseDto> {
    const teacher = await this.userRepository.findOne({
      where: { id, role: UserRole.TEACHER },
      relations: ['teacherProfile'],
    });

    if (!teacher) {
      throw new NotFoundException(`Data guru dengan ID ${id} tidak ditemukan`);
    }

    return plainToClass(UserResponseDto, teacher, {
      excludeExtraneousValues: false,
    });
  }

  async updateTeacher(
    id: string,
    updateTeacherDto: UpdateTeacherDto,
  ): Promise<UserResponseDto> {
    const teacherId = id.toString();
    const teacher = await this.userRepository.findOne({
      where: { id: teacherId, role: UserRole.TEACHER },
      relations: ['teacherProfile'],
    });

    if (!teacher) {
      throw new NotFoundException(`Data guru dengan ID ${id} tidak ditemukan`);
    }

    // 1. Handle user credentials and base account info
    const userUpdateData: Partial<User> = {
      updatedAt: new Date(),
    };
    if (updateTeacherDto.fullName !== undefined) {
      userUpdateData.fullName = updateTeacherDto.fullName;
    }
    if (updateTeacherDto.email !== undefined) {
      userUpdateData.email = updateTeacherDto.email;
    }
    if (updateTeacherDto.IDNumber !== undefined) {
      userUpdateData.IDNumber = updateTeacherDto.IDNumber;
    }
    if (updateTeacherDto.password) {
      userUpdateData.password = await bcrypt.hash(
        updateTeacherDto.password,
        10,
      );
    }

    if (Object.keys(userUpdateData).length > 1) {
      await this.userRepository.update(teacherId, userUpdateData);
    }

    // 2. Handle teacher profile specific details (strictly entity properties)
    const profileUpdateData: Partial<Teacher> = {};

    const incomingEmployeeNumber =
      updateTeacherDto.employeeNumber ??
      (updateTeacherDto as any).employee_number ??
      updateTeacherDto.IDNumber;
    if (incomingEmployeeNumber !== undefined) {
      profileUpdateData.employeeNumber = incomingEmployeeNumber;
    }

    if (updateTeacherDto.department !== undefined) {
      profileUpdateData.department = updateTeacherDto.department;
    }

    const incomingSpecialization =
      updateTeacherDto.specialization ??
      (updateTeacherDto as any).subject;
    if (incomingSpecialization !== undefined) {
      profileUpdateData.specialization = incomingSpecialization;
    }

    const incomingEducation =
      updateTeacherDto.educationLevel ??
      (updateTeacherDto as any).education_level;
    if (incomingEducation !== undefined) {
      profileUpdateData.educationLevel = incomingEducation;
    }

    if (updateTeacherDto.certification !== undefined) {
      profileUpdateData.certification = updateTeacherDto.certification;
    }

    const incomingPhone =
      updateTeacherDto.phoneNumber ??
      (updateTeacherDto as any).phone ??
      (updateTeacherDto as any).phone_number;
    if (incomingPhone !== undefined) {
      profileUpdateData.phoneNumber = incomingPhone;
    }

    if (updateTeacherDto.address !== undefined) {
      profileUpdateData.address = updateTeacherDto.address;
    }

    if (updateTeacherDto.gender !== undefined) {
      profileUpdateData.gender = updateTeacherDto.gender;
    }

    let existingProfile = await this.teacherRepository.findOne({
      where: { userId: teacherId },
    });

    if (existingProfile) {
      if (Object.keys(profileUpdateData).length > 0) {
        Object.assign(existingProfile, profileUpdateData);
        await this.teacherRepository.save(existingProfile);
      }
    } else {
      const newProfile = this.teacherRepository.create({
        userId: teacherId,
        user: teacher,
        employeeNumber:
          profileUpdateData.employeeNumber ||
          teacher.IDNumber ||
          `GUR-${Date.now().toString().slice(-6)}`,
        ...profileUpdateData,
      });
      await this.teacherRepository.save(newProfile);
    }

    const updatedTeacher = await this.userRepository.findOne({
      where: { id: teacherId },
      relations: ['teacherProfile'],
    });

    return plainToClass(UserResponseDto, updatedTeacher, {
      excludeExtraneousValues: false,
    });
  }

  async removeTeacher(id: string): Promise<void> {
    const teacher = await this.userRepository.findOne({
      where: { id, role: UserRole.TEACHER },
    });

    if (!teacher) {
      throw new NotFoundException('Data guru tidak ditemukan');
    }

    // Use transaction to ensure data consistency
    await this.userRepository.manager.transaction(async (manager) => {
      // 1. Check if teacher has active courses
      const activeCourses = await manager.find(Course, {
        where: { teacher_id: id, is_active: true },
      });

      if (activeCourses.length > 0) {
        throw new BadRequestException(
          `Tidak dapat menghapus guru. Guru masih mengampu ${activeCourses.length} kelas/mata pelajaran aktif. Silakan alihkan penugasan terlebih dahulu.`,
        );
      }

      // 2. Update courses to remove teacher assignment (for inactive courses)
      await manager.update(Course, { teacher_id: id }, { teacher_id: null });

      // 3. Update classes to remove homeroom teacher assignment
      await manager.update(
        Class,
        { homeroom_teacher_id: id },
        { homeroom_teacher_id: null },
      );

      // 4. Delete teacher record first (this will cascade due to ON DELETE CASCADE)
      await manager.delete(Teacher, { user_id: id });

      // 5. Finally delete user record
      await manager.delete(User, { id });
    });
  }

  async bulkCreate(
    bulkCreateTeacherDto: BulkCreateTeacherDto,
  ): Promise<BulkCreateResponseDto> {
    const { teachers } = bulkCreateTeacherDto;
    const createdTeachers: UserResponseDto[] = [];
    const errors: TeacherError[] = [];

    for (let i = 0; i < teachers.length; i++) {
      const teacherDto = teachers[i];
      try {
        // Check if email already exists
        const existingUser = await this.userRepository.findOne({
          where: { email: teacherDto.email },
        });

        if (existingUser) {
          errors.push({
            index: i,
            teacher: teacherDto,
            errors: [`Email ${teacherDto.email} sudah terdaftar`],
          });
          continue;
        }

        // Check if IDNumber already exists (if provided)
        if (teacherDto.IDNumber) {
          const existingIDNumber = await this.userRepository.findOne({
            where: { IDNumber: teacherDto.IDNumber },
          });

          if (existingIDNumber) {
            errors.push({
              index: i,
              teacher: teacherDto,
              errors: [`NIP/NIK ${teacherDto.IDNumber} sudah terdaftar`],
            });
            continue;
          }
        }

        // Check if employeeNumber already exists (if provided)
        if (teacherDto.employeeNumber) {
          const existingEmployeeNumber = await this.teacherRepository.findOne({
            where: { employee_number: teacherDto.employeeNumber },
          });

          if (existingEmployeeNumber) {
            errors.push({
              index: i,
              teacher: teacherDto,
              errors: [
                `Nomor Registrasi Pegawai ${teacherDto.employeeNumber} sudah terdaftar`,
              ],
            });
            continue;
          }
        }

        // Create teacher with details
        const createdTeacher = await this.createTeacherWithDetails(teacherDto);
        createdTeachers.push(createdTeacher);
      } catch (error) {
        errors.push({
          index: i,
          teacher: teacherDto,
          errors: [error.message || 'Unknown error occurred'],
        });
      }
    }

    return new BulkCreateResponseDto(
      createdTeachers.length,
      errors.length,
      createdTeachers,
      errors,
    );
  }

  // Teacher Performance Monitoring Methods
  async getTeacherPerformanceOverview(): Promise<TeacherPerformanceOverviewDto> {
    const teachers = await this.teacherRepository.find({
      relations: ['user'],
    });

    const totalTeachers = teachers.length;
    const activeTeachers = teachers.filter((t) => t.status === 'ACTIVE').length;
    const inactiveTeachers = totalTeachers - activeTeachers;

    // Get total courses and active courses
    const totalCourses = await this.courseRepository.count();
    const activeCourses = await this.courseRepository.count({
      where: { status: CourseStatus.ACTIVE },
    });

    // Get supervision data
    const totalSupervisions = await this.supervisionRepository.count();
    const supervisions = await this.supervisionRepository.find({
      relations: ['responses'],
    });

    const averageSupervisionScore =
      supervisions.length > 0
        ? supervisions.reduce((sum, supervision) => {
            const responseScores =
              supervision.responses?.map((r) => r.responseScore) || [];
            const avgScore =
              responseScores.length > 0
                ? responseScores.reduce((a, b) => a + b, 0) /
                  responseScores.length
                : 0;
            return sum + avgScore;
          }, 0) / supervisions.length
        : 0;

    // Calculate average attendance rate
    const attendanceData = await this.attendanceRepository
      .createQueryBuilder('attendance')
      .select(
        'COUNT(CASE WHEN attendance.status = :present THEN 1 END)',
        'presentCount',
      )
      .addSelect('COUNT(*)', 'totalCount')
      .setParameter('present', 'present')
      .getRawOne();

    const averageAttendanceRate =
      attendanceData.totalCount > 0
        ? (attendanceData.presentCount / attendanceData.totalCount) * 100
        : 0;

    // Get teacher performance data
    const teacherPerformances = await Promise.all(
      teachers.map((teacher) => this.getTeacherPerformance(teacher.user.id)),
    );

    return {
      totalTeachers,
      activeTeachers,
      inactiveTeachers,
      averageAttendanceRate: Math.round(averageAttendanceRate * 100) / 100,
      totalCourses,
      activeCourses,
      totalSupervisions,
      averageSupervisionScore: Math.round(averageSupervisionScore * 100) / 100,
      teachers: teacherPerformances,
    };
  }

  async getTeacherPerformance(
    teacherId: string,
  ): Promise<TeacherPerformanceDto> {
    const teacher = await this.teacherRepository.findOne({
      where: { user_id: teacherId },
      relations: ['user'],
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    // Get teacher's courses
    const courses = await this.courseRepository.find({
      where: { teacher_id: teacherId },
      relations: ['class', 'subject', 'academic_year'],
    });

    const totalCourses = courses.length;
    const activeCourses = courses.filter((c) => c.status === CourseStatus.ACTIVE).length;

    // Get total students from all courses
    const totalStudents = await this.enrollmentRepository.count({
      where: {
        class_id: In(courses.map((c) => c.class_id)),
        status: EnrollmentStatus.ACTIVE,
      },
    });

    // Get attendance rate for this teacher's courses
    const attendanceData = await this.attendanceRepository
      .createQueryBuilder('attendance')
      .innerJoin('attendance.course', 'course')
      .where('course.teacher_id = :teacherId', { teacherId: teacherId })
      .select(
        'COUNT(CASE WHEN attendance.status = :present THEN 1 END)',
        'presentCount',
      )
      .addSelect('COUNT(*)', 'totalCount')
      .setParameter('present', 'present')
      .getRawOne();

    const attendanceRate =
      attendanceData.totalCount > 0
        ? (attendanceData.presentCount / attendanceData.totalCount) * 100
        : 0;

    // Get material upload count (Material doesn't have course_id, it has subject_id)
    const subjectIds = courses.map((c) => c.subject_id);
    const materialUploadCount = await this.materialRepository.count({
      where: {
        subject_id: In(subjectIds),
      },
    });

    // Get assignment count for teacher
    const assignmentCount = await this.assignmentRepository.count({
      where: {
        course: { id: In(courses.map((c) => c.id)) },
      },
    });

    // Get supervision data
    const supervisions = await this.supervisionRepository.find({
      where: { teacherId: teacher.id },
      relations: ['responses'],
    });

    const supervisionScore =
      supervisions.length > 0
        ? supervisions.reduce((sum, supervision) => {
            const responseScores =
              supervision.responses?.map((r) => r.responseScore) || [];
            const avgScore =
              responseScores.length > 0
                ? responseScores.reduce((a, b) => a + b, 0) /
                  responseScores.length
                : 0;
            return sum + avgScore;
          }, 0) / supervisions.length
        : 0;

    // Get last activity (latest material or assignment upload)
    const lastMaterial = await this.materialRepository.findOne({
      where: { subject_id: In(subjectIds) },
      order: { created_at: 'DESC' },
    });

    const lastAssignment = await this.assignmentRepository.findOne({
      where: { course: { id: In(courses.map((c) => c.id)) } },
      order: { createdAt: 'DESC' },
    });

    let lastActivity: Date | undefined;
    if (lastMaterial && lastAssignment) {
      lastActivity =
        lastMaterial.created_at > lastAssignment.createdAt
          ? lastMaterial.created_at
          : lastAssignment.createdAt;
    } else if (lastMaterial) {
      lastActivity = lastMaterial.created_at;
    } else if (lastAssignment) {
      lastActivity = lastAssignment.createdAt;
    }

    return {
      teacherId: teacher.user.id,
      teacherName: teacher.user.fullName,
      employeeNumber: teacher.employee_number || '',
      department: teacher.department || '',
      status:
        teacher.status === 'ACTIVE'
          ? TeacherStatus.ACTIVE
          : TeacherStatus.INACTIVE,
      totalCourses,
      activeCourses,
      totalStudents,
      attendanceRate: Math.round(attendanceRate * 100) / 100,
      materialUploadCount,
      assignmentCount,
      lastActivity,
      supervisionScore: Math.round(supervisionScore * 100) / 100,
      supervisionCount: supervisions.length,
    };
  }

  async getTeacherPerformanceDetail(
    teacherId: string,
  ): Promise<TeacherPerformanceDetailDto> {
    const basePerformance = await this.getTeacherPerformance(teacherId);

    // Get teacher entity to get the correct teacher ID
    const teacher = await this.teacherRepository.findOne({
      where: { user_id: teacherId },
      relations: ['user'],
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    // Get courses with detailed performance
    const courses = await this.courseRepository.find({
      where: { teacher_id: teacherId },
      relations: ['class', 'subject', 'academic_year'],
    });

    const coursePerformances = await Promise.all(
      courses.map(async (course) => {
        // Get students count for this course
        const studentsCount = await this.enrollmentRepository.count({
          where: {
            class_id: course.class_id,
            status: EnrollmentStatus.ACTIVE,
          },
        });

        // Get attendance rate for this course
        const courseAttendanceData = await this.attendanceRepository
          .createQueryBuilder('attendance')
          .where('attendance.course_id = :courseId', { courseId: course.id })
          .select(
            'COUNT(CASE WHEN attendance.status = :present THEN 1 END)',
            'presentCount',
          )
          .addSelect('COUNT(*)', 'totalCount')
          .setParameter('present', 'present')
          .getRawOne();

        const courseAttendanceRate =
          courseAttendanceData.totalCount > 0
            ? (courseAttendanceData.presentCount /
                courseAttendanceData.totalCount) *
              100
            : 0;

        // Get material and assignment counts for this course
        const materialCount = await this.materialRepository.count({
          where: { subject_id: course.subject_id },
        });

        const assignmentCount = await this.assignmentRepository.count({
          where: { course: { id: course.id } },
        });

        // Get last activity for this course
        const lastMaterial = await this.materialRepository.findOne({
          where: { subject_id: course.subject_id },
          order: { created_at: 'DESC' },
        });

        const lastAssignment = await this.assignmentRepository.findOne({
          where: { course: { id: course.id } },
          order: { createdAt: 'DESC' },
        });

        let lastActivity: Date | undefined;
        if (lastMaterial && lastAssignment) {
          lastActivity =
            lastMaterial.created_at > lastAssignment.createdAt
              ? lastMaterial.created_at
              : lastAssignment.createdAt;
        } else if (lastMaterial) {
          lastActivity = lastMaterial.created_at;
        } else if (lastAssignment) {
          lastActivity = lastAssignment.createdAt;
        }

        return {
          courseId: course.id,
          courseName: course.name,
          subjectName: course.subject?.name || 'Unknown Subject',
          className: course.class?.name || 'Unknown Class',
          teacherId: course.teacher_id || '',
          teacherName: basePerformance.teacherName,
          status:
            course.status === CourseStatus.ACTIVE
              ? DTOCourseStatus.ONGOING
              : DTOCourseStatus.COMPLETED,
          totalStudents: studentsCount,
          attendanceRate: Math.round(courseAttendanceRate * 100) / 100,
          materialCount,
          assignmentCount,
          lastActivity,
          nextSchedule: undefined, // Could be implemented with schedule data
        };
      }),
    );

    // Calculate weekly metrics (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const subjectIds = courses.map((c) => c.subject_id);
    const weeklyMaterialUploads = await this.materialRepository.count({
      where: {
        subject_id: In(subjectIds),
        created_at: MoreThan(weekAgo),
      },
    });

    const weeklyAssignments = await this.assignmentRepository.count({
      where: {
        course: { id: In(courses.map((c) => c.id)) },
        createdAt: MoreThan(weekAgo),
      },
    });

    return {
      ...basePerformance,
      courses: coursePerformances,
      weeklyMaterialUploads,
      weeklyAssignments,
      studentEngagementRate: basePerformance.attendanceRate, // Simplified metric
    };
  }
}
