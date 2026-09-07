import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUserTable1757700000000 implements MigrationInterface {
  name = 'CreateUserTable1757700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if enum exists, if not create it
    const enumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'user_role_enum'
    `);

    if (!enumExists || enumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."user_role_enum" AS ENUM('ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT')`,
      );
    }

    // Check if table exists, if not create it
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'user'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create user table
      await queryRunner.query(`
        CREATE TABLE "user" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(), 
          "fullName" character varying(50) NOT NULL, 
          "email" character varying NOT NULL, 
          "password" character varying NOT NULL, 
          "role" "public"."user_role_enum" NOT NULL, 
          "IDNumber" character varying NOT NULL, 
          "createdAt" TIMESTAMP NOT NULL DEFAULT now(), 
          "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), 
          CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), 
          CONSTRAINT "UQ_4b5c4c5c5c5c5c5c5c5c5c5c5c5" UNIQUE ("IDNumber"), 
          CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id")
        )
      `);

      // Create unique indexes
      await queryRunner.query(
        `CREATE UNIQUE INDEX "IDX_e12875dfb3b1d92d7d7c5377e2" ON "user" ("email")`,
      );
      await queryRunner.query(
        `CREATE UNIQUE INDEX "IDX_4b5c4c5c5c5c5c5c5c5c5c5c5c" ON "user" ("IDNumber")`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_4b5c4c5c5c5c5c5c5c5c5c5c5c"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_e12875dfb3b1d92d7d7c5377e2"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "user"`);

    // Drop enum
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."user_role_enum"`);
  }
}
