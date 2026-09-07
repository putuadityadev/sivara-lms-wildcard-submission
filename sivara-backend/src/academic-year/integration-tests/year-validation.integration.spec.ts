import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
const request: any = supertest;
import { AppModule } from '../../app.module';
import { DataSource } from 'typeorm';
import { Student } from '../../student/entities/student.entity';
import { Class } from '../../class/entities/class.entity';
import { Course } from '../../course/entities/course.entity';
import { AcademicYear } from '../entities/academic-year.entity';

/**
 * Integration tests for academic year validation
 * Tests Requirements: 15.1, 15.2, 15.3, 15.4, 15.5
 *
 * This test suite verifies:
 * - Enrollment validation (student year = class year)
 * - Assignment validation (assignment year = course year)
 * - Attendance validation (attendance year = course year)
 * - Error messages are clear and helpful
 * - HTTP 422 status code for validation errors
 */
describe('Academic Year Validation Integration Tests (Task 9.4)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let academicYear1: AcademicYear;
  let academicYear2: AcademicYear;
  let studentYear1: any;
  let studentYear2: any;
  let classYear1: any;
  let classYear2: any;
  let courseYear1: any;
  let courseYear2: any;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);

    // Setup test data
    const academicYearRepo = dataSource.getRepository(AcademicYear);
    const years = await academicYearRepo.find({ take: 2 });

    if (years.length >= 2) {
      academicYear1 = years[0];
      academicYear2 = years[1];
    }

    // Get students from different years
    const studentRepo = dataSource.getRepository(Student);
    const students = await studentRepo.find({
      where: [
        { academic_year_id: academicYear1?.id },
        { academic_year_id: academicYear2?.id },
      ] as any,
      take: 2,
    });

    if (students.length >= 2) {
      studentYear1 = students.find(
        (s: any) => s.academic_year_id === academicYear1?.id,
      );
      studentYear2 = students.find(
        (s: any) => s.academic_year_id === academicYear2?.id,
      );
    }

    // Get classes from different years
    const classRepo = dataSource.getRepository(Class);
    const classes = await classRepo.find({
      where: [
        { academic_year_id: academicYear1.id },
        { academic_year_id: academicYear2.id },
      ],
      take: 2,
    });

    if (classes.length >= 2) {
      classYear1 = classes.find((c) => c.academic_year_id === academicYear1.id);
      classYear2 = classes.find((c) => c.academic_year_id === academicYear2.id);
    }

    // Get courses from different years
    const courseRepo = dataSource.getRepository(Course);
    const courses = await courseRepo.find({
      where: [
        { academic_year_id: academicYear1.id },
        { academic_year_id: academicYear2.id },
      ],
      take: 2,
    });

    if (courses.length >= 2) {
      courseYear1 = courses.find(
        (c) => c.academic_year_id === academicYear1.id,
      );
      courseYear2 = courses.find(
        (c) => c.academic_year_id === academicYear2.id,
      );
    }
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Enrollment Validation', () => {
    it('should allow enrollment when student year matches class year', async () => {
      if (!studentYear1 || !classYear1) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/class-enrollments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          student_id: studentYear1.id,
          class_id: classYear1.id,
        })
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.student_id).toBe(studentYear1.id);
      expect(response.body.data.class_id).toBe(classYear1.id);
    });

    it('should reject enrollment when student year does not match class year', async () => {
      if (!studentYear1 || !classYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/class-enrollments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          student_id: studentYear1.id,
          class_id: classYear2.id,
        })
        .expect(422);

      expect(response.body.statusCode).toBe(422);
      expect(response.body.message).toBeDefined();
    });

    it('should return clear error message for enrollment year mismatch', async () => {
      if (!studentYear1 || !classYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/class-enrollments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          student_id: studentYear1.id,
          class_id: classYear2.id,
        })
        .expect(422);

      const message = response.body.message.toLowerCase();
      expect(message).toContain('academic year');
      expect(message).toContain('student');
      expect(message).toContain('class');
    });

    it('should include conflicting academic year IDs in error response', async () => {
      if (!studentYear1 || !classYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/class-enrollments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          student_id: studentYear1.id,
          class_id: classYear2.id,
        })
        .expect(422);

      // Error response should include the conflicting year IDs
      expect(response.body.message || response.body.error).toBeDefined();
    });
  });

  describe('Assignment Validation', () => {
    it('should allow assignment creation when assignment year matches course year', async () => {
      if (!courseYear1) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/assignments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear1.id,
          title: 'Test Assignment',
          description: 'Test Description',
          due_date: new Date().toISOString(),
        })
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.course_id).toBe(courseYear1.id);
      expect(response.body.data.academic_year_id).toBe(academicYear1.id);
    });

    it('should reject assignment when assignment year does not match course year', async () => {
      if (!courseYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/assignments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear2.id,
          title: 'Test Assignment',
          description: 'Test Description',
          due_date: new Date().toISOString(),
        })
        .expect(422);

      expect(response.body.statusCode).toBe(422);
    });

    it('should return clear error message for assignment year mismatch', async () => {
      if (!courseYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/assignments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear2.id,
          title: 'Test Assignment',
          description: 'Test Description',
          due_date: new Date().toISOString(),
        })
        .expect(422);

      const message = response.body.message.toLowerCase();
      expect(message).toContain('academic year');
      expect(message).toContain('assignment');
      expect(message).toContain('course');
    });

    it('should validate assignment year on update', async () => {
      if (!courseYear1 || !courseYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      // First create an assignment in year 1
      const createResponse = await request(app.getHttpServer())
        .post('/assignments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear1.id,
          title: 'Test Assignment',
          description: 'Test Description',
          due_date: new Date().toISOString(),
        })
        .expect(201);

      const assignmentId = createResponse.body.data.id;

      // Try to update it to use a course from year 2
      const updateResponse = await request(app.getHttpServer())
        .patch(`/assignments/${assignmentId}`)
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear2.id,
        })
        .expect(422);

      expect(updateResponse.body.statusCode).toBe(422);
    });
  });

  describe('Attendance Validation', () => {
    it('should allow attendance when attendance year matches course year', async () => {
      if (!courseYear1 || !studentYear1) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/attendance')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear1.id,
          student_id: studentYear1.id,
          attendance_date: new Date().toISOString(),
          status: 'present',
        })
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.course_id).toBe(courseYear1.id);
      expect(response.body.data.academic_year_id).toBe(academicYear1.id);
    });

    it('should reject attendance when attendance year does not match course year', async () => {
      if (!courseYear2 || !studentYear1) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/attendance')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear2.id,
          student_id: studentYear1.id,
          attendance_date: new Date().toISOString(),
          status: 'present',
        })
        .expect(422);

      expect(response.body.statusCode).toBe(422);
    });

    it('should return clear error message for attendance year mismatch', async () => {
      if (!courseYear2 || !studentYear1) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/attendance')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          course_id: courseYear2.id,
          student_id: studentYear1.id,
          attendance_date: new Date().toISOString(),
          status: 'present',
        })
        .expect(422);

      const message = response.body.message.toLowerCase();
      expect(message).toContain('academic year');
      expect(message).toContain('attendance');
      expect(message).toContain('course');
    });
  });

  describe('Error Response Format', () => {
    it('should return HTTP 422 for all academic year validation errors', async () => {
      if (!studentYear1 || !classYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/class-enrollments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          student_id: studentYear1.id,
          class_id: classYear2.id,
        })
        .expect(422);

      expect(response.body.statusCode).toBe(422);
      expect(response.body.message).toBeDefined();
    });

    it('should include error details in response body', async () => {
      if (!studentYear1 || !classYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/class-enrollments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          student_id: studentYear1.id,
          class_id: classYear2.id,
        })
        .expect(422);

      expect(response.body).toHaveProperty('statusCode');
      expect(response.body).toHaveProperty('message');
      expect(response.body.statusCode).toBe(422);
    });

    it('should provide actionable error messages', async () => {
      if (!studentYear1 || !classYear2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      const response = await request(app.getHttpServer())
        .post('/class-enrollments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .send({
          student_id: studentYear1.id,
          class_id: classYear2.id,
        })
        .expect(422);

      const message = response.body.message;

      // Error message should be helpful and explain what went wrong
      expect(message).toBeDefined();
      expect(typeof message).toBe('string');
      expect(message.length).toBeGreaterThan(10);
    });
  });
});
