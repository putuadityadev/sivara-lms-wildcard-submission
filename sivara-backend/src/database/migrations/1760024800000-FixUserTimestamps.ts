import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixUserTimestamps1760024800000 implements MigrationInterface {
  name = 'FixUserTimestamps1760024800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Update existing records with null timestamps
    await queryRunner.query(`
      UPDATE "user" 
      SET "createdAt" = CURRENT_TIMESTAMP 
      WHERE "createdAt" IS NULL
    `);

    await queryRunner.query(`
      UPDATE "user" 
      SET "updatedAt" = CURRENT_TIMESTAMP 
      WHERE "updatedAt" IS NULL
    `);

    // Alter columns to add default values and NOT NULL constraints
    await queryRunner.query(`
      ALTER TABLE "user" 
      ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP,
      ALTER COLUMN "createdAt" SET NOT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "user" 
      ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
      ALTER COLUMN "updatedAt" SET NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove default values and NOT NULL constraints
    await queryRunner.query(`
      ALTER TABLE "user" 
      ALTER COLUMN "createdAt" DROP DEFAULT,
      ALTER COLUMN "createdAt" DROP NOT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "user" 
      ALTER COLUMN "updatedAt" DROP DEFAULT,
      ALTER COLUMN "updatedAt" DROP NOT NULL
    `);
  }
}
