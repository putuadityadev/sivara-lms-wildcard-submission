import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSuperAdminsTable1760200100000 implements MigrationInterface {
  name = 'CreateSuperAdminsTable1760200100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Ensure uuid-ossp extension is available
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Check if table exists, if not create it
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'super_admins'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create super_admins table
      await queryRunner.query(`
        CREATE TABLE "super_admins" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "full_name" character varying(100) NOT NULL,
          "email" character varying(255) NOT NULL,
          "password" character varying(255) NOT NULL,
          "is_active" boolean NOT NULL DEFAULT true,
          "created_at" TIMESTAMP NOT NULL DEFAULT now(),
          "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
          CONSTRAINT "UQ_super_admins_email" UNIQUE ("email"),
          CONSTRAINT "PK_super_admins_id" PRIMARY KEY ("id")
        )
      `);

      // Create index for email lookups
      await queryRunner.query(
        `CREATE UNIQUE INDEX "IDX_super_admins_email" ON "super_admins" ("email")`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_super_admins_email"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "super_admins"`);
  }
}
