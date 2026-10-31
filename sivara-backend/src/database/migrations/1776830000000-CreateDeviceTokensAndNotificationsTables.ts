import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDeviceTokensAndNotificationsTables1776830000000 implements MigrationInterface {
  name = 'CreateDeviceTokensAndNotificationsTables1776830000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create device_tokens table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "device_tokens" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "fcm_token" character varying(500) NOT NULL,
        "platform" character varying(20) NOT NULL DEFAULT 'android',
        "device_model" character varying(100),
        "os_version" character varying(50),
        "app_version" character varying(30),
        "is_active" boolean NOT NULL DEFAULT true,
        "last_active_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_device_tokens_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_device_tokens_user_fcm" UNIQUE ("user_id", "fcm_token")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_device_tokens_user_id" ON "device_tokens" ("user_id");
      CREATE INDEX IF NOT EXISTS "IDX_device_tokens_fcm_token" ON "device_tokens" ("fcm_token");
      CREATE INDEX IF NOT EXISTS "IDX_device_tokens_is_active" ON "device_tokens" ("is_active");
    `);

    // 2. Add FK to users for device_tokens
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_device_tokens_user_id'
          ) THEN
            ALTER TABLE "device_tokens" 
            ADD CONSTRAINT "FK_device_tokens_user_id" 
            FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
          END IF;
        END IF;
      END $$;
    `);

    // 3. Create NotificationType enum
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'notifications_type_enum') THEN
          CREATE TYPE "notifications_type_enum" AS ENUM (
            'ASSIGNMENT_NEW',
            'ASSIGNMENT_GRADED',
            'ASSIGNMENT_DUE_SOON',
            'MATERIAL_NEW',
            'EXAM_SCHEDULED',
            'SCHEDULE_TODAY',
            'GENERAL'
          );
        END IF;
      END $$;
    `);

    // 4. Create notifications table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "notifications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "type" "notifications_type_enum" NOT NULL DEFAULT 'GENERAL',
        "title" character varying(255) NOT NULL,
        "body" text NOT NULL,
        "data" jsonb,
        "is_read" boolean NOT NULL DEFAULT false,
        "read_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_notifications_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_notifications_user_id" ON "notifications" ("user_id");
      CREATE INDEX IF NOT EXISTS "IDX_notifications_user_is_read" ON "notifications" ("user_id", "is_read");
      CREATE INDEX IF NOT EXISTS "IDX_notifications_created_at" ON "notifications" ("created_at");
    `);

    // 5. Add FK to users for notifications
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_notifications_user_id'
          ) THEN
            ALTER TABLE "notifications" 
            ADD CONSTRAINT "FK_notifications_user_id" 
            FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
          END IF;
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "notifications";`);
    await queryRunner.query(`DROP TYPE IF EXISTS "notifications_type_enum";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "device_tokens";`);
  }
}

