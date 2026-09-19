import { MigrationInterface, QueryRunner } from 'typeorm';

export class RefactorAssignmentsAndSubmissions1776640000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Rename camelCase columns in assignments table
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'courseId') THEN
          ALTER TABLE assignments RENAME COLUMN "courseId" TO course_id;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'dueDate') THEN
          ALTER TABLE assignments RENAME COLUMN "dueDate" TO due_date;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'submissionType') THEN
          ALTER TABLE assignments RENAME COLUMN "submissionType" TO submission_type;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'autoEnrollStudents') THEN
          ALTER TABLE assignments RENAME COLUMN "autoEnrollStudents" TO auto_enroll_students;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'isActive') THEN
          ALTER TABLE assignments RENAME COLUMN "isActive" TO is_active;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'createdAt') THEN
          ALTER TABLE assignments RENAME COLUMN "createdAt" TO created_at;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'updatedAt') THEN
          ALTER TABLE assignments RENAME COLUMN "updatedAt" TO updated_at;
        END IF;
      END $$;
    `);

    // 2. Add session_id and max_score to assignments
    await queryRunner.query(`
      ALTER TABLE assignments 
      ADD COLUMN IF NOT EXISTS session_id UUID REFERENCES course_sessions(id) ON DELETE SET NULL;
      
      ALTER TABLE assignments 
      ADD COLUMN IF NOT EXISTS max_score INT DEFAULT 100;
    `);

    await queryRunner.query(`
      UPDATE assignments SET max_score = 100 WHERE max_score IS NULL;
    `);

    // 3. Rename table assignment_submission -> assignment_submissions
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'assignment_submission' AND table_schema = 'public') 
           AND NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'assignment_submissions' AND table_schema = 'public') THEN
          ALTER TABLE assignment_submission RENAME TO assignment_submissions;
        END IF;
      END $$;
    `);

    // 4. Rename camelCase columns in assignment_submissions
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'assignmentId') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "assignmentId" TO assignment_id;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'studentId') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "studentId" TO student_id;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'submissionDate') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "submissionDate" TO submitted_at;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'filePath') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "filePath" TO file_path;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'externalLink') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "externalLink" TO external_link;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'submissionText') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "submissionText" TO submission_text;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'createdAt') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "createdAt" TO created_at;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'updatedAt') THEN
          ALTER TABLE assignment_submissions RENAME COLUMN "updatedAt" TO updated_at;
        END IF;
      END $$;
    `);

    // 5. Add new columns to assignment_submissions: score, file_name, graded_at, graded_by
    await queryRunner.query(`
      ALTER TABLE assignment_submissions 
      ADD COLUMN IF NOT EXISTS score INT;

      ALTER TABLE assignment_submissions 
      ADD COLUMN IF NOT EXISTS file_name VARCHAR(255);

      ALTER TABLE assignment_submissions 
      ADD COLUMN IF NOT EXISTS graded_at TIMESTAMP;

      ALTER TABLE assignment_submissions 
      ADD COLUMN IF NOT EXISTS graded_by UUID REFERENCES users(id) ON DELETE SET NULL;
    `);

    // Backfill score from grade if exists
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignment_submissions' AND column_name = 'grade') THEN
          UPDATE assignment_submissions SET score = ROUND(grade) WHERE score IS NULL AND grade IS NOT NULL;
        END IF;
      END $$;
    `);

    // 6. Ensure UPPERCASE enum values exist in assignment_submission_status_enum
    await queryRunner.query(`
      DO $$
      BEGIN
        BEGIN
          ALTER TYPE assignment_submission_status_enum ADD VALUE IF NOT EXISTS 'SUBMITTED';
        EXCEPTION WHEN duplicate_object THEN NULL; END;
        BEGIN
          ALTER TYPE assignment_submission_status_enum ADD VALUE IF NOT EXISTS 'LATE';
        EXCEPTION WHEN duplicate_object THEN NULL; END;
        BEGIN
          ALTER TYPE assignment_submission_status_enum ADD VALUE IF NOT EXISTS 'GRADED';
        EXCEPTION WHEN duplicate_object THEN NULL; END;
        BEGIN
          ALTER TYPE assignment_submission_status_enum ADD VALUE IF NOT EXISTS 'RETURNED';
        EXCEPTION WHEN duplicate_object THEN NULL; END;
        BEGIN
          ALTER TYPE assignment_submission_status_enum ADD VALUE IF NOT EXISTS 'NOT_SUBMITTED';
        EXCEPTION WHEN duplicate_object THEN NULL; END;
        BEGIN
          ALTER TYPE assignment_submission_status_enum ADD VALUE IF NOT EXISTS 'RESUBMITTED';
        EXCEPTION WHEN duplicate_object THEN NULL; END;
      END $$;
    `);

    // 7. Ensure cascade delete on assignment_submissions(assignment_id)
    await queryRunner.query(`
      DO $$
      DECLARE r RECORD;
      BEGIN
        FOR r IN (
          SELECT conname FROM pg_constraint 
          WHERE conrelid = 'assignment_submissions'::regclass 
            AND contype = 'f' 
            AND (conname LIKE '%assignment%' OR conname LIKE 'FK_6e69%')
        ) LOOP
          EXECUTE 'ALTER TABLE assignment_submissions DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
        END LOOP;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE LOWER(conname) = 'fk_assignment_submissions_assignment_id'
        ) THEN
          ALTER TABLE assignment_submissions 
          ADD CONSTRAINT FK_assignment_submissions_assignment_id 
          FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE;
        END IF;
      END $$;
    `);

    // 8. Add indexes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS IDX_assignments_course_id ON assignments(course_id);
      CREATE INDEX IF NOT EXISTS IDX_assignments_session_id ON assignments(session_id);
      CREATE INDEX IF NOT EXISTS IDX_assignment_submissions_assignment_id ON assignment_submissions(assignment_id);
      CREATE INDEX IF NOT EXISTS IDX_assignment_submissions_student_id ON assignment_submissions(student_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS IDX_assignment_submissions_student_id;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS IDX_assignment_submissions_assignment_id;`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS IDX_assignments_session_id;`);
    await queryRunner.query(`DROP INDEX IF EXISTS IDX_assignments_course_id;`);
  }
}
