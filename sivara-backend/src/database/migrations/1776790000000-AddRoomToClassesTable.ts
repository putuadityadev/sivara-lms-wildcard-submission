import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRoomToClassesTable1776790000000 implements MigrationInterface {
  name = 'AddRoomToClassesTable1776790000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "classes" ADD COLUMN IF NOT EXISTS "room" VARCHAR(100);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "classes" DROP COLUMN IF EXISTS "room";
    `);
  }
}
