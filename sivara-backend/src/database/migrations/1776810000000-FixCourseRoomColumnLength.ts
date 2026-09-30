import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Fix: The courses.room column was created as varchar(10) in the initial
 * migration (CreatePhase1Tables) but the entity defines it as varchar(50).
 * This mismatch causes "value too long for type character varying(10)" errors
 * when inserting room names like "Ruang Teori 101" (15 chars).
 *
 * This migration aligns the DB schema with the entity definition.
 */
export class FixCourseRoomColumnLength1776810000000
  implements MigrationInterface
{
  name = 'FixCourseRoomColumnLength1776810000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" ALTER COLUMN "room" TYPE character varying(50)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" ALTER COLUMN "room" TYPE character varying(10)`,
    );
  }
}
