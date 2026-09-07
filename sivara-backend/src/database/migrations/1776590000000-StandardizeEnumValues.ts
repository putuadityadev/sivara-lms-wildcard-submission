import { MigrationInterface, QueryRunner } from 'typeorm';

export class StandardizeEnumValues1776590000000 implements MigrationInterface {
  name = 'StandardizeEnumValues1776590000000';
  transaction = false; // PostgreSQL requires ALTER TYPE ADD VALUE outside transaction block

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. CourseStatus
    const courseValues = ['PLANNED', 'ACTIVE', 'COMPLETED', 'CANCELLED'];
    for (const val of courseValues) {
      await queryRunner.query(
        `ALTER TYPE "courses_status_enum" ADD VALUE IF NOT EXISTS '${val}'`,
      );
    }
    await queryRunner.query(
      `ALTER TABLE "courses" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `UPDATE "courses" SET "status" = 'PLANNED' WHERE "status"::text = 'planned'`,
    );
    await queryRunner.query(
      `UPDATE "courses" SET "status" = 'ACTIVE' WHERE "status"::text = 'active'`,
    );
    await queryRunner.query(
      `UPDATE "courses" SET "status" = 'COMPLETED' WHERE "status"::text = 'completed'`,
    );
    await queryRunner.query(
      `UPDATE "courses" SET "status" = 'CANCELLED' WHERE "status"::text = 'cancelled'`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ALTER COLUMN "status" SET DEFAULT 'PLANNED'`,
    );

    // 2. AttendanceStatus
    const attendanceValues = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];
    for (const val of attendanceValues) {
      await queryRunner.query(
        `ALTER TYPE "live_course_attendances_status_enum" ADD VALUE IF NOT EXISTS '${val}'`,
      );
    }
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `UPDATE "live_course_attendances" SET "status" = 'PRESENT' WHERE "status"::text = 'present'`,
    );
    await queryRunner.query(
      `UPDATE "live_course_attendances" SET "status" = 'ABSENT' WHERE "status"::text = 'absent'`,
    );
    await queryRunner.query(
      `UPDATE "live_course_attendances" SET "status" = 'LATE' WHERE "status"::text = 'late'`,
    );
    await queryRunner.query(
      `UPDATE "live_course_attendances" SET "status" = 'EXCUSED' WHERE "status"::text = 'excused'`,
    );
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" ALTER COLUMN "status" SET DEFAULT 'ABSENT'`,
    );

    // 3. MaterialStatus
    const materialValues = ['COMPLETED', 'INCOMPLETE'];
    for (const val of materialValues) {
      await queryRunner.query(
        `ALTER TYPE "materials_status_enum" ADD VALUE IF NOT EXISTS '${val}'`,
      );
    }
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `UPDATE "materials" SET "status" = 'COMPLETED' WHERE "status"::text = 'completed'`,
    );
    await queryRunner.query(
      `UPDATE "materials" SET "status" = 'INCOMPLETE' WHERE "status"::text = 'incomplete'`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "status" SET DEFAULT 'INCOMPLETE'`,
    );

    // 4. EnrollmentStatus
    const enrollmentValues = [
      'ACTIVE',
      'INACTIVE',
      'TRANSFERRED',
      'GRADUATED',
      'DROPPED',
    ];
    for (const val of enrollmentValues) {
      await queryRunner.query(
        `ALTER TYPE "class_enrollments_status_enum" ADD VALUE IF NOT EXISTS '${val}'`,
      );
    }
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `UPDATE "class_enrollments" SET "status" = 'ACTIVE' WHERE "status"::text = 'active'`,
    );
    await queryRunner.query(
      `UPDATE "class_enrollments" SET "status" = 'INACTIVE' WHERE "status"::text = 'inactive'`,
    );
    await queryRunner.query(
      `UPDATE "class_enrollments" SET "status" = 'TRANSFERRED' WHERE "status"::text = 'transferred'`,
    );
    await queryRunner.query(
      `UPDATE "class_enrollments" SET "status" = 'GRADUATED' WHERE "status"::text = 'graduated'`,
    );
    await queryRunner.query(
      `UPDATE "class_enrollments" SET "status" = 'DROPPED' WHERE "status"::text = 'dropped'`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`,
    );

    // 5. SubmissionType
    const submissionValues = ['FILE_UPLOAD', 'EXTERNAL_LINK', 'BOTH'];
    for (const val of submissionValues) {
      await queryRunner.query(
        `ALTER TYPE "assignments_submissiontype_enum" ADD VALUE IF NOT EXISTS '${val}'`,
      );
    }
    await queryRunner.query(
      `ALTER TABLE "assignments" ALTER COLUMN "submissionType" DROP DEFAULT`,
    );
    await queryRunner.query(
      `UPDATE "assignments" SET "submissionType" = 'FILE_UPLOAD' WHERE "submissionType"::text = 'file_upload'`,
    );
    await queryRunner.query(
      `UPDATE "assignments" SET "submissionType" = 'EXTERNAL_LINK' WHERE "submissionType"::text = 'external_link'`,
    );
    await queryRunner.query(
      `UPDATE "assignments" SET "submissionType" = 'BOTH' WHERE "submissionType"::text = 'both'`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" ALTER COLUMN "submissionType" SET DEFAULT 'FILE_UPLOAD'`,
    );

    // 6. ExamStatus
    const examValues = ['DRAFT', 'PUBLISHED', 'COMPLETED'];
    for (const val of examValues) {
      await queryRunner.query(
        `ALTER TYPE "exams_status_enum" ADD VALUE IF NOT EXISTS '${val}'`,
      );
    }
    await queryRunner.query(
      `ALTER TABLE "exams" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `UPDATE "exams" SET "status" = 'DRAFT' WHERE "status"::text = 'draft'`,
    );
    await queryRunner.query(
      `UPDATE "exams" SET "status" = 'PUBLISHED' WHERE "status"::text = 'published'`,
    );
    await queryRunner.query(
      `UPDATE "exams" SET "status" = 'COMPLETED' WHERE "status"::text = 'completed'`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" ALTER COLUMN "status" SET DEFAULT 'DRAFT'`,
    );

    // 7. SubjectType
    const subjectValues = ['CORE', 'ELECTIVE', 'PRACTICAL'];
    for (const val of subjectValues) {
      await queryRunner.query(
        `ALTER TYPE "subjects_type_enum" ADD VALUE IF NOT EXISTS '${val}'`,
      );
    }
    await queryRunner.query(
      `ALTER TABLE "subjects" ALTER COLUMN "type" DROP DEFAULT`,
    );
    await queryRunner.query(
      `UPDATE "subjects" SET "type" = 'CORE' WHERE "type"::text = 'core'`,
    );
    await queryRunner.query(
      `UPDATE "subjects" SET "type" = 'ELECTIVE' WHERE "type"::text = 'elective'`,
    );
    await queryRunner.query(
      `UPDATE "subjects" SET "type" = 'PRACTICAL' WHERE "type"::text = 'practical'`,
    );
    await queryRunner.query(
      `ALTER TABLE "subjects" ALTER COLUMN "type" SET DEFAULT 'CORE'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // PostgreSQL enum values cannot be dropped directly
  }
}
