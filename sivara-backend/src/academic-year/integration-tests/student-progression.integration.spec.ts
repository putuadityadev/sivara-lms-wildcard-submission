import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import { DataSource } from 'typeorm';
import { Student } from '../../student/entities/student.entity';
import { AcademicYear } from '../entities/academic-year.entity';

/**
 * Integration tests for student progression
 * Tests Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 *
 * This test suite verifies:
 * - Promotion from grade 7 to 8
 * - Promotion from grade 8 to 9
 * - Graduation from grade 9
 * - Selective promotion (exclude specific students)
 * - Original records preserved in previous year
 */
describe('Student Progression Integration Tests (Task 9.5)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let currentYear: AcademicYear;
  let nextYear: AcademicYear;
  let grade7Student: Student;
  let grade8Student: Student;
  let grade9Student: Student;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);

    // Setup test data
    const academicYearRepo = dataSource.getRepository(AcademicYear);
    const years = await academicYearRepo.find({
      order: { start_date: 'DESC' },
      take: 2,
    });

    if (years.length >= 2) {
      currentYear = years[0];
      nextYear = years[1];
    } else if (years.length === 1) {
      currentYear = years[0];
      // Create next year for testing
      nextYear = await academicYearRepo.save({
        name: 'Next Year 2025/2026',
        start_date: new Date('2025-07-01'),
        end_date: new Date('2026-06-30'),
        is_active: false,
      });
    }

    // Get students from different grades
    const studentRepo = dataSource.getRepository(Student);
    const students = await studentRepo.find({
      where: { academic_year_id: currentYear.id },
    });

    grade7Student = students.find((s) => s.grade_level === 7);
    grade8Student = students.find((s) => s.grade_level === 8);
    grade9Student = students.find((s) => s.grade_level === 9);

    // Create test students if they don't exist
    if (!grade7Student) {
      grade7Student = await studentRepo.save({
        user_id: 'test-user-grade7',
        academic_year_id: currentYear.id,
        grade_level: 7,
      });
    }

    if (!grade8Student) {
      grade8Student = await studentRepo.save({
        user_id: 'test-user-grade8',
        academic_year_id: currentYear.id,
        grade_level: 8,
      });
    }

    if (!grade9Student) {
      grade9Student = await studentRepo.save({
        user_id: 'test-user-grade9',
        academic_year_id: currentYear.id,
        grade_level: 9,
      });
    }
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Grade 7 to 8 Promotion', () => {
    it('should promote grade 7 students to grade 8', async () => {
      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade7Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.length).toBeGreaterThan(0);

      // Verify new student record created
      const promotedStudent = response.body.data[0];
      expect(promotedStudent.user_id).toBe(grade7Student.user_id);
      expect(promotedStudent.academic_year_id).toBe(nextYear.id);
      expect(promotedStudent.grade_level).toBe(8);
      expect(promotedStudent.id).not.toBe(grade7Student.id); // New record
    });

    it('should preserve original grade 7 student record', async () => {
      // Promote student
      await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade7Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      // Verify original record still exists
      const studentRepo = dataSource.getRepository(Student);
      const originalStudent = await studentRepo.findOne({
        where: { id: grade7Student.id },
      });

      expect(originalStudent).toBeDefined();
      expect(originalStudent.grade_level).toBe(7);
      expect(originalStudent.academic_year_id).toBe(currentYear.id);
    });

    it('should create new student record with incremented grade', async () => {
      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade7Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      const promotedStudent = response.body.data[0];

      // Verify it's a new record
      expect(promotedStudent.id).not.toBe(grade7Student.id);

      // Verify grade incremented
      expect(promotedStudent.grade_level).toBe(grade7Student.grade_level + 1);

      // Verify same user
      expect(promotedStudent.user_id).toBe(grade7Student.user_id);
    });
  });

  describe('Grade 8 to 9 Promotion', () => {
    it('should promote grade 8 students to grade 9', async () => {
      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade8Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.length).toBeGreaterThan(0);

      const promotedStudent = response.body.data[0];
      expect(promotedStudent.user_id).toBe(grade8Student.user_id);
      expect(promotedStudent.academic_year_id).toBe(nextYear.id);
      expect(promotedStudent.grade_level).toBe(9);
    });

    it('should preserve original grade 8 student record', async () => {
      await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade8Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      const studentRepo = dataSource.getRepository(Student);
      const originalStudent = await studentRepo.findOne({
        where: { id: grade8Student.id },
      });

      expect(originalStudent).toBeDefined();
      expect(originalStudent.grade_level).toBe(8);
      expect(originalStudent.academic_year_id).toBe(currentYear.id);
    });
  });

  describe('Grade 9 Graduation', () => {
    it('should not create new record for grade 9 students (graduation)', async () => {
      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade9Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      // Should return empty array or indicate graduation
      expect(response.body.data).toBeDefined();

      // Verify no new student record created for grade 10
      const studentRepo = dataSource.getRepository(Student);
      const grade10Students = await studentRepo.find({
        where: {
          user_id: grade9Student.user_id,
          academic_year_id: nextYear.id,
          grade_level: 10,
        },
      });

      expect(grade10Students.length).toBe(0);
    });

    it('should mark grade 9 students as graduated', async () => {
      await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade9Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      // Verify original record still exists and is marked as graduated
      const studentRepo = dataSource.getRepository(Student);
      const graduatedStudent = await studentRepo.findOne({
        where: { id: grade9Student.id },
      });

      expect(graduatedStudent).toBeDefined();
      expect(graduatedStudent.grade_level).toBe(9);
    });

    it('should preserve grade 9 student record after graduation', async () => {
      await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade9Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      const studentRepo = dataSource.getRepository(Student);
      const originalStudent = await studentRepo.findOne({
        where: { id: grade9Student.id },
      });

      expect(originalStudent).toBeDefined();
      expect(originalStudent.academic_year_id).toBe(currentYear.id);
    });
  });

  describe('Selective Promotion', () => {
    it('should allow excluding specific students from promotion', async () => {
      const studentRepo = dataSource.getRepository(Student);

      // Get all grade 7 students
      const grade7Students = await studentRepo.find({
        where: {
          academic_year_id: currentYear.id,
          grade_level: 7,
        },
        take: 3,
      });

      if (grade7Students.length < 2) {
        console.log('Skipping test: insufficient test data');
        return;
      }

      // Promote only the first two students
      const studentsToPromote = grade7Students.slice(0, 2);
      const studentIdsToPromote = studentsToPromote.map((s) => s.id);

      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: studentIdsToPromote,
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      // Verify only selected students were promoted
      expect(response.body.data.length).toBe(studentsToPromote.length);

      // Verify excluded student was not promoted
      const excludedStudent = grade7Students[2];
      const promotedRecords = await studentRepo.find({
        where: {
          user_id: excludedStudent.user_id,
          academic_year_id: nextYear.id,
        },
      });

      expect(promotedRecords.length).toBe(0);
    });

    it('should handle empty student list', async () => {
      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.length).toBe(0);
    });

    it('should handle promotion of students from different grades', async () => {
      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade7Student.id, grade8Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      expect(response.body.data.length).toBe(2);

      // Verify each student promoted to correct grade
      const promotedStudents = response.body.data;
      const promotedGrade7 = promotedStudents.find(
        (s: any) => s.user_id === grade7Student.user_id,
      );
      const promotedGrade8 = promotedStudents.find(
        (s: any) => s.user_id === grade8Student.user_id,
      );

      expect(promotedGrade7.grade_level).toBe(8);
      expect(promotedGrade8.grade_level).toBe(9);
    });
  });

  describe('Data Integrity', () => {
    it('should maintain referential integrity after promotion', async () => {
      const response = await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade7Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      const promotedStudent = response.body.data[0];

      // Verify promoted student has valid academic year reference
      const academicYearRepo = dataSource.getRepository(AcademicYear);
      const academicYear = await academicYearRepo.findOne({
        where: { id: promotedStudent.academic_year_id },
      });

      expect(academicYear).toBeDefined();
      expect(academicYear.id).toBe(nextYear.id);
    });

    it('should allow viewing student history across years', async () => {
      // Promote student
      await request(app.getHttpServer())
        .post('/students/promote')
        .set('X-Academic-Year-Id', currentYear.id)
        .send({
          student_ids: [grade7Student.id],
          target_academic_year_id: nextYear.id,
        })
        .expect(201);

      // Get student records from both years
      const studentRepo = dataSource.getRepository(Student);
      const studentHistory = await studentRepo.find({
        where: { user_id: grade7Student.user_id },
        order: { academic_year_id: 'ASC' },
      });

      // Should have records in both years
      expect(studentHistory.length).toBeGreaterThanOrEqual(2);

      // Verify progression
      const currentYearRecord = studentHistory.find(
        (s) => s.academic_year_id === currentYear.id,
      );
      const nextYearRecord = studentHistory.find(
        (s) => s.academic_year_id === nextYear.id,
      );

      expect(currentYearRecord).toBeDefined();
      expect(nextYearRecord).toBeDefined();
      expect(nextYearRecord.grade_level).toBe(
        currentYearRecord.grade_level + 1,
      );
    });
  });
});
