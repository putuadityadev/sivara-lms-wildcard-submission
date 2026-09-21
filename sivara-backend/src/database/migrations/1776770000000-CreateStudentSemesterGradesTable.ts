import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateStudentSemesterGradesTable1776770000000
  implements MigrationInterface
{
  name = 'CreateStudentSemesterGradesTable1776770000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "student_semester_grades" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "student_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
        "class_id" UUID NOT NULL REFERENCES "classes"("id") ON DELETE RESTRICT,
        "academic_year_id" UUID NOT NULL REFERENCES "academic_years"("id") ON DELETE RESTRICT,
        "subject_id" UUID NOT NULL REFERENCES "subjects"("id") ON DELETE RESTRICT,
        "teacher_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
        "course_id" UUID NOT NULL REFERENCES "courses"("id") ON DELETE RESTRICT,
        
        -- Snapshot Nilai Rinci Terkomputasi
        "assignment_avg" NUMERIC(5,2) DEFAULT 0,
        "formative_score" NUMERIC(5,2) DEFAULT 0,
        "mid_exam_score" NUMERIC(5,2) DEFAULT NULL,
        "final_exam_score" NUMERIC(5,2) DEFAULT 0,
        "attendance_rate" NUMERIC(5,2) DEFAULT 100,
        
        -- Nilai Akhir & Predikat Kurikulum Merdeka
        "final_score" NUMERIC(5,2) NOT NULL,
        "letter_grade" VARCHAR(5) NOT NULL,
        "competency_notes" TEXT,
        
        -- Status Kunci Hukum Akademis
        "is_frozen" BOOLEAN DEFAULT TRUE,
        "frozen_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        "frozen_by" UUID REFERENCES "users"("id") ON DELETE SET NULL,
        
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
        
        CONSTRAINT "uq_student_subject_term" UNIQUE ("student_id", "subject_id", "academic_year_id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_grades_student_lookup"
      ON "student_semester_grades" ("student_id", "academic_year_id");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_grades_class_lookup"
      ON "student_semester_grades" ("class_id", "academic_year_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS "student_semester_grades";
    `);
  }
}
