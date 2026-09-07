import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDescriptionToAcademicYear1757762065373
  implements MigrationInterface
{
  name = 'AddDescriptionToAcademicYear1757762065373';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "academic_years" ADD "description" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "academic_years" DROP COLUMN "description"`,
    );
  }
}
