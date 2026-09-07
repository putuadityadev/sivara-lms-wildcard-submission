import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditLogsTable1760200200000 implements MigrationInterface {
  name = 'CreateAuditLogsTable1760200200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Ensure uuid-ossp extension is available
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Check if table exists, if not create it
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'audit_logs'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create audit_logs table
      await queryRunner.query(`
        CREATE TABLE "audit_logs" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "tenant_id" uuid,
          "admin_id" uuid NOT NULL,
          "action" character varying(50) NOT NULL,
          "details" jsonb,
          "created_at" TIMESTAMP NOT NULL DEFAULT now(),
          CONSTRAINT "PK_audit_logs_id" PRIMARY KEY ("id")
        )
      `);

      // Create indexes for efficient querying
      await queryRunner.query(
        `CREATE INDEX "IDX_audit_logs_tenant_id" ON "audit_logs" ("tenant_id")`,
      );
      await queryRunner.query(
        `CREATE INDEX "IDX_audit_logs_admin_id" ON "audit_logs" ("admin_id")`,
      );
      await queryRunner.query(
        `CREATE INDEX "IDX_audit_logs_action" ON "audit_logs" ("action")`,
      );
      await queryRunner.query(
        `CREATE INDEX "IDX_audit_logs_created_at" ON "audit_logs" ("created_at")`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_audit_logs_created_at"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_audit_logs_action"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_audit_logs_admin_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_audit_logs_tenant_id"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "audit_logs"`);
  }
}
