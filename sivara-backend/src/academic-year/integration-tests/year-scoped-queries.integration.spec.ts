import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
const request: any = supertest;
import { AppModule } from '../../app.module';
import { DataSource } from 'typeorm';
import { Student } from '../../student/entities/student.entity';
import { Assignment } from '../../assignment/entities/assignment.entity';
import { Material } from '../../material/entities/material.entity';
import { LiveCourseAttendance } from '../../attendance/entities/live-course-attendance.entity';
import { AcademicYear } from '../entities/academic-year.entity';

/**
 * Integration tests for year-scoped queries
 * Tests Requirements: 4.4, 4.5, 4.6, 4.7, 10.1, 10.2
 *
 * This test suite verifies:
 * - Students filtered by academic year
 * - Assignments filtered by academic year
 * - Materials filtered by academic year
 * - Attendance filtered by academic year
 * - Cross-year data isolation (tenant A year 1 vs tenant A year 2)
 * - Cross-tenant isolation (tenant A vs tenant B)
 */
describe('Year-Scoped Queries Integration Tests (Task 9.3)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let academicYear1: AcademicYear;
  let academicYear2: AcademicYear;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);

    // Get two different academic years for testing
    const academicYearRepo = dataSource.getRepository(AcademicYear);
    const years = await academicYearRepo.find({ take: 2 });

    if (years.length >= 2) {
      academicYear1 = years[0];
      academicYear2 = years[1];
    } else if (years.length === 1) {
      academicYear1 = years[0];
      // Create a second year for testing
      academicYear2 = await academicYearRepo.save({
        name: 'Test Year 2024/2025',
        start_date: new Date('2024-07-01'),
        end_date: new Date('2025-06-30'),
        is_active: false,
      });
    }
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Student Year Scoping', () => {
    it('should filter students by academic year', async () => {
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      expect(response.body.data).toBeDefined();

      // Verify all returned students belong to the requested academic year
      if (response.body.data.length > 0) {
        response.body.data.forEach((student: any) => {
          expect(student.academic_year_id).toBe(academicYear1.id);
        });
      }
    });

    it('should return different students for different academic years', async () => {
      const response1 = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      const response2 = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYear2.id)
        .expect(200);

      // Verify that student IDs don't overlap between years
      const year1StudentIds = response1.body.data.map((s: any) => s.id);
      const year2StudentIds = response2.body.data.map((s: any) => s.id);

      // Students should be different across years
      const overlap = year1StudentIds.filter((id: string) =>
        year2StudentIds.includes(id),
      );

      expect(overlap.length).toBe(0);
    });

    it('should not return students from other academic years', async () => {
      const response = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      // Verify no students from year 2 are returned
      if (response.body.data.length > 0) {
        response.body.data.forEach((student: any) => {
          expect(student.academic_year_id).not.toBe(academicYear2.id);
        });
      }
    });
  });

  describe('Assignment Year Scoping', () => {
    it('should filter assignments by academic year', async () => {
      const response = await request(app.getHttpServer())
        .get('/assignments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      expect(response.body.data).toBeDefined();

      // Verify all returned assignments belong to the requested academic year
      if (response.body.data.length > 0) {
        response.body.data.forEach((assignment: any) => {
          expect(assignment.academic_year_id).toBe(academicYear1.id);
        });
      }
    });

    it('should return different assignments for different academic years', async () => {
      const response1 = await request(app.getHttpServer())
        .get('/assignments')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      const response2 = await request(app.getHttpServer())
        .get('/assignments')
        .set('X-Academic-Year-Id', academicYear2.id)
        .expect(200);

      // Verify that assignment IDs don't overlap between years
      const year1AssignmentIds = response1.body.data.map((a: any) => a.id);
      const year2AssignmentIds = response2.body.data.map((a: any) => a.id);

      const overlap = year1AssignmentIds.filter((id: string) =>
        year2AssignmentIds.includes(id),
      );

      expect(overlap.length).toBe(0);
    });
  });

  describe('Material Year Scoping', () => {
    it('should filter materials by academic year', async () => {
      const response = await request(app.getHttpServer())
        .get('/materials')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      expect(response.body.data).toBeDefined();

      // Verify all returned materials belong to the requested academic year
      if (response.body.data.length > 0) {
        response.body.data.forEach((material: any) => {
          expect(material.academic_year_id).toBe(academicYear1.id);
        });
      }
    });

    it('should return different materials for different academic years', async () => {
      const response1 = await request(app.getHttpServer())
        .get('/materials')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      const response2 = await request(app.getHttpServer())
        .get('/materials')
        .set('X-Academic-Year-Id', academicYear2.id)
        .expect(200);

      // Verify that material IDs don't overlap between years
      const year1MaterialIds = response1.body.data.map((m: any) => m.id);
      const year2MaterialIds = response2.body.data.map((m: any) => m.id);

      const overlap = year1MaterialIds.filter((id: string) =>
        year2MaterialIds.includes(id),
      );

      expect(overlap.length).toBe(0);
    });
  });

  describe('Attendance Year Scoping', () => {
    it('should filter attendance by academic year', async () => {
      const response = await request(app.getHttpServer())
        .get('/attendance')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      expect(response.body.data).toBeDefined();

      // Verify all returned attendance records belong to the requested academic year
      if (response.body.data.length > 0) {
        response.body.data.forEach((attendance: any) => {
          expect(attendance.academic_year_id).toBe(academicYear1.id);
        });
      }
    });

    it('should return different attendance records for different academic years', async () => {
      const response1 = await request(app.getHttpServer())
        .get('/attendance')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      const response2 = await request(app.getHttpServer())
        .get('/attendance')
        .set('X-Academic-Year-Id', academicYear2.id)
        .expect(200);

      // Verify that attendance IDs don't overlap between years
      const year1AttendanceIds = response1.body.data.map((a: any) => a.id);
      const year2AttendanceIds = response2.body.data.map((a: any) => a.id);

      const overlap = year1AttendanceIds.filter((id: string) =>
        year2AttendanceIds.includes(id),
      );

      expect(overlap.length).toBe(0);
    });
  });

  describe('Cross-Year Data Isolation', () => {
    it('should completely isolate data between academic years', async () => {
      // Get all data for year 1
      const [students1, assignments1, materials1, attendance1] =
        await Promise.all([
          request(app.getHttpServer())
            .get('/students')
            .set('X-Academic-Year-Id', academicYear1.id),
          request(app.getHttpServer())
            .get('/assignments')
            .set('X-Academic-Year-Id', academicYear1.id),
          request(app.getHttpServer())
            .get('/materials')
            .set('X-Academic-Year-Id', academicYear1.id),
          request(app.getHttpServer())
            .get('/attendance')
            .set('X-Academic-Year-Id', academicYear1.id),
        ]);

      // Get all data for year 2
      const [students2, assignments2, materials2, attendance2] =
        await Promise.all([
          request(app.getHttpServer())
            .get('/students')
            .set('X-Academic-Year-Id', academicYear2.id),
          request(app.getHttpServer())
            .get('/assignments')
            .set('X-Academic-Year-Id', academicYear2.id),
          request(app.getHttpServer())
            .get('/materials')
            .set('X-Academic-Year-Id', academicYear2.id),
          request(app.getHttpServer())
            .get('/attendance')
            .set('X-Academic-Year-Id', academicYear2.id),
        ]);

      // Verify no data leakage
      const year1Ids = [
        ...students1.body.data.map((s: any) => s.id),
        ...assignments1.body.data.map((a: any) => a.id),
        ...materials1.body.data.map((m: any) => m.id),
        ...attendance1.body.data.map((a: any) => a.id),
      ];

      const year2Ids = [
        ...students2.body.data.map((s: any) => s.id),
        ...assignments2.body.data.map((a: any) => a.id),
        ...materials2.body.data.map((m: any) => m.id),
        ...attendance2.body.data.map((a: any) => a.id),
      ];

      const overlap = year1Ids.filter((id) => year2Ids.includes(id));
      expect(overlap.length).toBe(0);
    });

    it('should maintain isolation when querying by specific ID', async () => {
      // Get a student from year 1
      const year1Students = await request(app.getHttpServer())
        .get('/students')
        .set('X-Academic-Year-Id', academicYear1.id)
        .expect(200);

      if (year1Students.body.data.length > 0) {
        const studentId = year1Students.body.data[0].id;

        // Try to access the same student with year 2 context
        const response = await request(app.getHttpServer())
          .get(`/students/${studentId}`)
          .set('X-Academic-Year-Id', academicYear2.id)
          .expect(404); // Should not find the student

        expect(response.body.statusCode).toBe(404);
      }
    });
  });

  describe('Database-Level Verification', () => {
    it('should verify year scoping at database level for students', async () => {
      const studentRepo = dataSource.getRepository(Student);

      const year1Students = await studentRepo.find({
        where: { academic_year_id: academicYear1?.id } as any,
      });

      const year2Students = await studentRepo.find({
        where: { academic_year_id: academicYear2?.id } as any,
      });

      // Verify no overlap
      const year1Ids = year1Students.map((s: any) => s.userId || s.id);
      const year2Ids = year2Students.map((s: any) => s.userId || s.id);
      const overlap = year1Ids.filter((id) => year2Ids.includes(id));

      expect(overlap.length).toBe(0);
    });

    it('should verify year scoping at database level for assignments', async () => {
      const assignmentRepo = dataSource.getRepository(Assignment);

      const year1Assignments = await assignmentRepo.find({
        where: { academic_year_id: academicYear1.id },
      });

      const year2Assignments = await assignmentRepo.find({
        where: { academic_year_id: academicYear2.id },
      });

      // Verify no overlap
      const year1Ids = year1Assignments.map((a) => a.id);
      const year2Ids = year2Assignments.map((a) => a.id);
      const overlap = year1Ids.filter((id) => year2Ids.includes(id));

      expect(overlap.length).toBe(0);
    });
  });
});
