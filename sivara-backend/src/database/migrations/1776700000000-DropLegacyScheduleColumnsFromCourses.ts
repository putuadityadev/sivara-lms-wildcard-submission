import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropLegacyScheduleColumnsFromCourses1776700000000
  implements MigrationInterface
{
  name = 'DropLegacyScheduleColumnsFromCourses1776700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" DROP COLUMN IF EXISTS "schedule"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" DROP COLUMN IF EXISTS "time_start"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" DROP COLUMN IF EXISTS "time_end"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" ADD COLUMN "schedule" varchar(50)`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD COLUMN "time_start" time`,
    );
    await queryRunner.query(`ALTER TABLE "courses" ADD COLUMN "time_end" time`);
  }
}
