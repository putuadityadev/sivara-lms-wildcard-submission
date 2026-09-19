import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSchoolSettingsTable1776730000000 implements MigrationInterface {
  name = 'CreateSchoolSettingsTable1776730000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "school_settings" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "npsn" character varying(20) NOT NULL DEFAULT '50103456',
        "school_name" character varying(150) NOT NULL DEFAULT 'SMP Negeri 6 Denpasar',
        "education_level" character varying(50) NOT NULL DEFAULT 'Sekolah Menengah Pertama (SMP)',
        "school_status" character varying(30) NOT NULL DEFAULT 'Negeri',
        "accreditation" character varying(30) NOT NULL DEFAULT 'A (Unggul)',
        "headmaster_name" character varying(100) NOT NULL DEFAULT 'Dra. Hj. Sri Wahyuni, M.Pd.',
        "headmaster_nip" character varying(50) NOT NULL DEFAULT '196805121994032001',
        "address" text NOT NULL DEFAULT 'Jl. Pendidikan No. 45, Kompleks Pendidikan Terpadu',
        "village" character varying(100) NOT NULL DEFAULT 'Kertajaya',
        "district" character varying(100) NOT NULL DEFAULT 'Padalarang',
        "city" character varying(100) NOT NULL DEFAULT 'Kota Denpasar',
        "province" character varying(100) NOT NULL DEFAULT 'Bali',
        "postal_code" character varying(10) NOT NULL DEFAULT '80111',
        "phone" character varying(30) NOT NULL DEFAULT '(0361) 223456',
        "email" character varying(100) NOT NULL DEFAULT 'tatausaha@smpn6denpasar.sch.id',
        "website" character varying(150) NOT NULL DEFAULT 'https://smpn6denpasar.sch.id',
        "logo_url" character varying(500),
        "background_url" character varying(500),
        "created_at" timestamp with time zone NOT NULL DEFAULT now(),
        "updated_at" timestamp with time zone NOT NULL DEFAULT now()
      );
    `);

    // Ensure a default record exists if table was just created
    await queryRunner.query(`
      INSERT INTO "school_settings" ("school_name")
      SELECT 'SMP Negeri 6 Denpasar'
      WHERE NOT EXISTS (SELECT 1 FROM "school_settings");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "school_settings";`);
  }
}

