import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsActiveToAssignments1759571400000
  implements MigrationInterface
{
  name = 'AddIsActiveToAssignments1759571400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add isActive column to assignments table
    await queryRunner.query(
      `ALTER TABLE "assignments" ADD "isActive" boolean NOT NULL DEFAULT true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove isActive column
    await queryRunner.query(`ALTER TABLE "assignments" DROP COLUMN "isActive"`);
  }
}
