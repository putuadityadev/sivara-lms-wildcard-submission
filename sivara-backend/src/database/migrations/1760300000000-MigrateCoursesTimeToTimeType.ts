import { MigrationInterface, QueryRunner } from 'typeorm';

export class MigrateCoursesTimeToTimeType1760300000000
  implements MigrationInterface
{
  name = 'MigrateCoursesTimeToTimeType1760300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" ADD "recurring_time_start" TIME`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD "recurring_time_end" TIME`,
    );

    await queryRunner.query(`
      UPDATE "courses" 
      SET 
        recurring_time_start = time_start::TIME,
        recurring_time_end = time_end::TIME
      WHERE time_start IS NOT NULL AND time_end IS NOT NULL
    `);

    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "time_start"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "time_end"`);

    await queryRunner.query(
      `ALTER TABLE "courses" RENAME COLUMN "recurring_time_start" TO "time_start"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" RENAME COLUMN "recurring_time_end" TO "time_end"`,
    );

    await queryRunner.query(`
      COMMENT ON COLUMN "courses"."time_start" IS 
      'Recurring time (HH:MM:SS) when this course starts. Used with schedule field to determine when course is live.'
    `);
    await queryRunner.query(`
      COMMENT ON COLUMN "courses"."time_end" IS 
      'Recurring time (HH:MM:SS) when this course ends. Used with schedule field to determine when course is live.'
    `);
    await queryRunner.query(`
      COMMENT ON COLUMN "courses"."schedule" IS 
      'Day of week and optional time: SENIN, SELASA, RABU, KAMIS, JUMAT, SABTU, MINGGU. Can include time like "SENIN 08:00-10:00"'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverse migration: Convert TIME back to TIMESTAMP
    // We'll use current date + time for the timestamp

    await queryRunner.query(
      `ALTER TABLE "courses" ADD "timestamp_start" TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD "timestamp_end" TIMESTAMP`,
    );

    await queryRunner.query(`
      UPDATE "courses" 
      SET 
        timestamp_start = CURRENT_DATE + time_start,
        timestamp_end = CURRENT_DATE + time_end
      WHERE time_start IS NOT NULL AND time_end IS NOT NULL
    `);

    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "time_start"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "time_end"`);

    await queryRunner.query(
      `ALTER TABLE "courses" RENAME COLUMN "timestamp_start" TO "time_start"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" RENAME COLUMN "timestamp_end" TO "time_end"`,
    );

    await queryRunner.query(`COMMENT ON COLUMN "courses"."time_start" IS NULL`);
    await queryRunner.query(`COMMENT ON COLUMN "courses"."time_end" IS NULL`);
    await queryRunner.query(`COMMENT ON COLUMN "courses"."schedule" IS NULL`);
  }
}
