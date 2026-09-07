import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeTeacherIdNullableInCourses1760159900000
  implements MigrationInterface
{
  name = 'MakeTeacherIdNullableInCourses1760159900000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop the foreign key constraint first
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12"`,
    );

    // Make teacher_id nullable
    await queryRunner.query(
      `ALTER TABLE "courses" ALTER COLUMN "teacher_id" DROP NOT NULL`,
    );

    // Re-add the foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12" FOREIGN KEY ("teacher_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12"`,
    );

    // Make teacher_id not nullable (this might fail if there are null values)
    await queryRunner.query(
      `ALTER TABLE "courses" ALTER COLUMN "teacher_id" SET NOT NULL`,
    );

    // Re-add the original foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12" FOREIGN KEY ("teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
