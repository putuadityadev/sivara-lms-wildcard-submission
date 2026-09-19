import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMaterialOwnershipAndCourseId1776630000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Add course_id column (nullable UUID)
    await queryRunner.query(`
      ALTER TABLE materials 
      ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE SET NULL;
    `);

    // 2. Add created_by column
    await queryRunner.query(`
      ALTER TABLE materials 
      ADD COLUMN IF NOT EXISTS created_by UUID;
    `);

    // 3. Backfill created_by for existing rows from matching course teacher or active teacher
    await queryRunner.query(`
      UPDATE materials m
      SET created_by = COALESCE(
        (SELECT c.teacher_id FROM courses c WHERE c.subject_id = m.subject_id AND c.teacher_id IS NOT NULL LIMIT 1),
        (SELECT u.id FROM users u WHERE u.role = 'TEACHER' LIMIT 1),
        (SELECT u.id FROM users u LIMIT 1)
      )
      WHERE m.created_by IS NULL;
    `);

    // 4. Make created_by NOT NULL and add FK constraint
    await queryRunner.query(`
      ALTER TABLE materials 
      ALTER COLUMN created_by SET NOT NULL;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE LOWER(conname) = 'fk_materials_created_by'
        ) THEN
          ALTER TABLE materials 
          ADD CONSTRAINT FK_materials_created_by 
          FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE;
        END IF;
      END $$;
    `);

    // 5. Add indexes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS IDX_materials_course_id ON materials(course_id);
      CREATE INDEX IF NOT EXISTS IDX_materials_created_by ON materials(created_by);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS IDX_materials_created_by;`);
    await queryRunner.query(`DROP INDEX IF EXISTS IDX_materials_course_id;`);
    await queryRunner.query(
      `ALTER TABLE materials DROP CONSTRAINT IF EXISTS FK_materials_created_by;`,
    );
    await queryRunner.query(
      `ALTER TABLE materials DROP COLUMN IF EXISTS created_by;`,
    );
    await queryRunner.query(
      `ALTER TABLE materials DROP COLUMN IF EXISTS course_id;`,
    );
  }
}
