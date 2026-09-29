import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLateSubmissionAndScorePublishingFields1776580000000
  implements MigrationInterface
{
  name = 'AddLateSubmissionAndScorePublishingFields1776580000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add late_submission_allowed_minutes to exams table
    await queryRunner.query(
      `ALTER TABLE "exams" ADD COLUMN "late_submission_allowed_minutes" integer NOT NULL DEFAULT 1440`,
    );

    // Add score_published to exams table
    await queryRunner.query(
      `ALTER TABLE "exams" ADD COLUMN "score_published" boolean NOT NULL DEFAULT false`,
    );

    // Add is_late_submission to exam_sessions table
    await queryRunner.query(
      `ALTER TABLE "exam_sessions" ADD COLUMN "is_late_submission" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "exam_sessions" DROP COLUMN "is_late_submission"`,
    );

    await queryRunner.query(
      `ALTER TABLE "exams" DROP COLUMN "score_published"`,
    );

    await queryRunner.query(
      `ALTER TABLE "exams" DROP COLUMN "late_submission_allowed_minutes"`,
    );
  }
}
