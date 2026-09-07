import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeHomeroomTeacherIdNullableInClasses1760159901000
  implements MigrationInterface
{
  name = 'MakeHomeroomTeacherIdNullableInClasses1760159901000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop existing foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "classes" DROP CONSTRAINT "FK_5f17c07d8e2590c3c148b173363"`,
    );

    // Recreate foreign key constraint with ON DELETE SET NULL
    await queryRunner.query(
      `ALTER TABLE "classes" ADD CONSTRAINT "FK_5f17c07d8e2590c3c148b173363" FOREIGN KEY ("homeroom_teacher_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the new foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "classes" DROP CONSTRAINT "FK_5f17c07d8e2590c3c148b173363"`,
    );

    // Recreate original foreign key constraint with ON DELETE NO ACTION
    await queryRunner.query(
      `ALTER TABLE "classes" ADD CONSTRAINT "FK_5f17c07d8e2590c3c148b173363" FOREIGN KEY ("homeroom_teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
