import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsFlaggedToExamResponses1776570000000
  implements MigrationInterface
{
  name = 'AddIsFlaggedToExamResponses1776570000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "exam_responses" ADD COLUMN "is_flagged" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "exam_responses" DROP COLUMN "is_flagged"`,
    );
  }
}
