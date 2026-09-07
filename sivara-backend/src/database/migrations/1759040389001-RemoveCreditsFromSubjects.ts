import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveCreditsFromSubjects1759040389001
  implements MigrationInterface
{
  name = 'RemoveCreditsFromSubjects1759040389001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subjects" DROP COLUMN "credits"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "subjects" ADD "credits" smallint NOT NULL DEFAULT '2'`,
    );
  }
}
