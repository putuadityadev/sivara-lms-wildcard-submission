import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTenantsTable1760200000000 implements MigrationInterface {
  name = 'CreateTenantsTable1760200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Ensure uuid-ossp extension is available
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Check if enum exists, if not create it
    const enumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'tenant_status_enum'
    `);

    if (!enumExists || enumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."tenant_status_enum" AS ENUM('pending', 'active', 'inactive', 'suspended')`,
      );
    }

    // Check if table exists, if not create it
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'tenants'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create tenants table
      await queryRunner.query(`
        CREATE TABLE "tenants" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "name" character varying(100) NOT NULL,
          "slug" character varying(50) NOT NULL,
          "domain" character varying(255) NOT NULL,
          "database_name" character varying(100) NOT NULL,
          "database_host" character varying(255) NOT NULL DEFAULT 'localhost',
          "database_port" integer NOT NULL DEFAULT 5432,
          "status" "public"."tenant_status_enum" NOT NULL DEFAULT 'pending',
          "admin_email" character varying(255) NOT NULL,
          "admin_name" character varying(100) NOT NULL,
          "created_at" TIMESTAMP NOT NULL DEFAULT now(),
          "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
          CONSTRAINT "UQ_tenants_slug" UNIQUE ("slug"),
          CONSTRAINT "UQ_tenants_domain" UNIQUE ("domain"),
          CONSTRAINT "PK_tenants_id" PRIMARY KEY ("id")
        )
      `);

      // Create indexes for faster lookups
      await queryRunner.query(
        `CREATE UNIQUE INDEX "IDX_tenants_slug" ON "tenants" ("slug")`,
      );
      await queryRunner.query(
        `CREATE UNIQUE INDEX "IDX_tenants_domain" ON "tenants" ("domain")`,
      );
      await queryRunner.query(
        `CREATE INDEX "IDX_tenants_status" ON "tenants" ("status")`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_tenants_status"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_tenants_domain"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_tenants_slug"`);

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "tenants"`);

    // Drop enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."tenant_status_enum"`,
    );
  }
}
