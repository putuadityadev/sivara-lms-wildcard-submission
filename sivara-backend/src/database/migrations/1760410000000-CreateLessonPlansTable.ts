import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLessonPlansTable1760410000000 implements MigrationInterface {
  name = 'CreateLessonPlansTable1760410000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if lesson_plans table exists
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'lesson_plans'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create lesson_plans table
      await queryRunner.query(`
        CREATE TABLE "lesson_plans" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "teacherId" uuid NOT NULL,
          "subjectId" uuid NOT NULL,
          "academicYearId" uuid NOT NULL,
          "title" character varying(255) NOT NULL,
          "description" text,
          "filePath" character varying(500) NOT NULL,
          "fileName" character varying(255) NOT NULL,
          "fileSize" bigint NOT NULL,
          "mimeType" character varying(50) NOT NULL,
          "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
          "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
          CONSTRAINT "PK_lesson_plans" PRIMARY KEY ("id")
        )
      `);
    }

    // Add foreign key constraints
    const constraints = [
      {
        name: 'FK_lesson_plans_teacher',
        column: 'teacherId',
        references: '"teachers"("id")',
        onDelete: 'CASCADE',
      },
      {
        name: 'FK_lesson_plans_subject',
        column: 'subjectId',
        references: '"subjects"("id")',
        onDelete: 'RESTRICT',
      },
      {
        name: 'FK_lesson_plans_academic_year',
        column: 'academicYearId',
        references: '"academic_years"("id")',
        onDelete: 'RESTRICT',
      },
    ];

    for (const constraint of constraints) {
      const constraintExists = await queryRunner.query(`
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = '${constraint.name}' 
        AND table_name = 'lesson_plans'
      `);

      if (!constraintExists || constraintExists.length === 0) {
        await queryRunner.query(`
          ALTER TABLE "lesson_plans" 
          ADD CONSTRAINT "${constraint.name}" 
          FOREIGN KEY ("${constraint.column}") 
          REFERENCES ${constraint.references} 
          ON DELETE ${constraint.onDelete} 
          ON UPDATE NO ACTION
        `);
      }
    }

    // Add unique constraint for (teacherId, subjectId, academicYearId)
    const uniqueConstraintExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'UQ_lesson_plans_teacher_subject_year' 
      AND table_name = 'lesson_plans'
    `);

    if (!uniqueConstraintExists || uniqueConstraintExists.length === 0) {
      await queryRunner.query(`
        ALTER TABLE "lesson_plans" 
        ADD CONSTRAINT "UQ_lesson_plans_teacher_subject_year" 
        UNIQUE ("teacherId", "subjectId", "academicYearId")
      `);
    }

    // Create indexes for better performance
    const indexes = [
      {
        name: 'IDX_lesson_plans_teacher',
        column: 'teacherId',
      },
      {
        name: 'IDX_lesson_plans_subject',
        column: 'subjectId',
      },
      {
        name: 'IDX_lesson_plans_academic_year',
        column: 'academicYearId',
      },
    ];

    for (const index of indexes) {
      const indexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes 
        WHERE indexname = '${index.name}'
      `);

      if (!indexExists || indexExists.length === 0) {
        await queryRunner.query(`
          CREATE INDEX "${index.name}" 
          ON "lesson_plans" ("${index.column}")
        `);
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_lesson_plans_academic_year"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_lesson_plans_subject"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_lesson_plans_teacher"`,
    );

    // Drop unique constraint
    await queryRunner.query(
      `ALTER TABLE "lesson_plans" DROP CONSTRAINT IF EXISTS "UQ_lesson_plans_teacher_subject_year"`,
    );

    // Drop foreign key constraints
    await queryRunner.query(
      `ALTER TABLE "lesson_plans" DROP CONSTRAINT IF EXISTS "FK_lesson_plans_academic_year"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lesson_plans" DROP CONSTRAINT IF EXISTS "FK_lesson_plans_subject"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lesson_plans" DROP CONSTRAINT IF EXISTS "FK_lesson_plans_teacher"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "lesson_plans"`);
  }
}
