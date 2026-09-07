import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLiveFieldsToCourse1759652300000 implements MigrationInterface {
  name = 'AddLiveFieldsToCourse1759652300000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add time_start and time_end columns to courses table
    await queryRunner.query(`ALTER TABLE "courses" ADD "time_start" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "courses" ADD "time_end" TIMESTAMP`);

    // Add is_live column to track real-time live status
    await queryRunner.query(
      `ALTER TABLE "courses" ADD "is_live" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove the added columns
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "is_live"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "time_end"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "time_start"`);
  }
}
