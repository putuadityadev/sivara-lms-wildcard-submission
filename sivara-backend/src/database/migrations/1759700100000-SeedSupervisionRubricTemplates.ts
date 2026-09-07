import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedSupervisionRubricTemplates1759700100000
  implements MigrationInterface
{
  name = 'SeedSupervisionRubricTemplates1759700100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create rubric_templates table for storing default rubric templates
    await queryRunner.query(`
            CREATE TABLE "supervision_rubric_templates" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "supervisionType" "public"."supervision_type_enum" NOT NULL,
                "category" "public"."rubric_category_enum" NOT NULL,
                "criterion" character varying NOT NULL,
                "description" text,
                "order" integer NOT NULL DEFAULT 0,
                "isActive" boolean NOT NULL DEFAULT true,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_supervision_rubric_templates" PRIMARY KEY ("id")
            )
        `);

    // Create index for better performance
    await queryRunner.query(
      `CREATE INDEX "IDX_rubric_templates_supervision_type" ON "supervision_rubric_templates" ("supervisionType")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_rubric_templates_category" ON "supervision_rubric_templates" ("category")`,
    );

    // Insert template data for ADMINISTRATIVE supervision (based on INSTRUMEN SUPERVISI ADMINISTRASI PEMBELAJARAN.pdf)
    await queryRunner.query(`
            INSERT INTO "supervision_rubric_templates" ("supervisionType", "category", "criterion", "description", "order") VALUES
            ('ADMINISTRATIVE', 'PLANNING', 'Kelengkapan Perangkat Pembelajaran', 'Memiliki dan menyiapkan semua perangkat pembelajaran yang diperlukan (RPP, silabus, bahan ajar, media pembelajaran)', 1),
            ('ADMINISTRATIVE', 'PLANNING', 'Kesesuaian dengan Kurikulum', 'Perangkat pembelajaran sesuai dengan kurikulum yang berlaku dan standar kompetensi', 2),
            ('ADMINISTRATIVE', 'PLANNING', 'Kualitas Rencana Pelaksanaan Pembelajaran', 'RPP disusun dengan lengkap, sistematis, dan sesuai dengan format yang ditetapkan', 3),
            ('ADMINISTRATIVE', 'PLANNING', 'Penyiapan Media dan Alat Pembelajaran', 'Menyiapkan media pembelajaran dan alat bantu yang mendukung proses pembelajaran', 4),
            ('ADMINISTRATIVE', 'IMPLEMENTATION', 'Pelaksanaan Pembelajaran Sesuai RPP', 'Melaksanakan pembelajaran sesuai dengan RPP yang telah disusun', 5),
            ('ADMINISTRATIVE', 'IMPLEMENTATION', 'Penggunaan Media Pembelajaran', 'Menggunakan media pembelajaran secara efektif untuk mendukung pencapaian tujuan pembelajaran', 6),
            ('ADMINISTRATIVE', 'IMPLEMENTATION', 'Pengelolaan Waktu Pembelajaran', 'Mengelola waktu pembelajaran dengan baik sesuai alokasi yang ditetapkan', 7),
            ('ADMINISTRATIVE', 'EVALUATION', 'Pelaksanaan Penilaian', 'Melaksanakan penilaian sesuai dengan rencana dan teknik penilaian yang tepat', 8),
            ('ADMINISTRATIVE', 'EVALUATION', 'Dokumentasi Hasil Penilaian', 'Mendokumentasikan hasil penilaian dengan baik dan sistematis', 9),
            ('ADMINISTRATIVE', 'EVALUATION', 'Tindak Lanjut Hasil Penilaian', 'Melakukan tindak lanjut berdasarkan hasil penilaian untuk perbaikan pembelajaran', 10)
        `);

    // Insert template data for ACADEMIC supervision (based on INSTRUMEN SUPERVISI PENELAAHAN ATP.pdf)
    await queryRunner.query(`
            INSERT INTO "supervision_rubric_templates" ("supervisionType", "category", "criterion", "description", "order") VALUES
            ('ACADEMIC', 'PLANNING', 'Analisis Capaian Pembelajaran', 'Melakukan analisis capaian pembelajaran (CP) dengan tepat dan komprehensif', 1),
            ('ACADEMIC', 'PLANNING', 'Pemetaan Tujuan Pembelajaran', 'Memetakan tujuan pembelajaran sesuai dengan capaian pembelajaran yang ditetapkan', 2),
            ('ACADEMIC', 'PLANNING', 'Alur Tujuan Pembelajaran (ATP)', 'Menyusun ATP yang logis, sistematis, dan sesuai dengan karakteristik peserta didik', 3),
            ('ACADEMIC', 'PLANNING', 'Kesesuaian dengan Fase Pembelajaran', 'ATP sesuai dengan fase pembelajaran dan tingkat perkembangan peserta didik', 4),
            ('ACADEMIC', 'IMPLEMENTATION', 'Implementasi ATP dalam Pembelajaran', 'Mengimplementasikan ATP dalam proses pembelajaran secara konsisten', 5),
            ('ACADEMIC', 'IMPLEMENTATION', 'Diferensiasi Pembelajaran', 'Menerapkan diferensiasi pembelajaran sesuai dengan kebutuhan peserta didik', 6),
            ('ACADEMIC', 'EVALUATION', 'Evaluasi Ketercapaian ATP', 'Melakukan evaluasi terhadap ketercapaian ATP secara berkala', 7),
            ('ACADEMIC', 'EVALUATION', 'Refleksi dan Perbaikan ATP', 'Melakukan refleksi dan perbaikan ATP berdasarkan hasil evaluasi', 8)
        `);

    // Insert template data for CLASSROOM_OBSERVATION supervision (based on INSTRUMEN SUPERVISI PENELAAHAN MODUL AJAR.pdf)
    await queryRunner.query(`
            INSERT INTO "supervision_rubric_templates" ("supervisionType", "category", "criterion", "description", "order") VALUES
            ('CLASSROOM_OBSERVATION', 'PLANNING', 'Kualitas Modul Ajar', 'Modul ajar disusun dengan lengkap, sistematis, dan sesuai dengan ATP', 1),
            ('CLASSROOM_OBSERVATION', 'PLANNING', 'Kesesuaian Tujuan Pembelajaran', 'Tujuan pembelajaran dalam modul ajar sesuai dengan capaian pembelajaran', 2),
            ('CLASSROOM_OBSERVATION', 'PLANNING', 'Pemilihan Strategi Pembelajaran', 'Strategi pembelajaran dipilih sesuai dengan karakteristik materi dan peserta didik', 3),
            ('CLASSROOM_OBSERVATION', 'IMPLEMENTATION', 'Pembukaan Pembelajaran', 'Melakukan pembukaan pembelajaran dengan baik (apersepsi, motivasi, tujuan)', 4),
            ('CLASSROOM_OBSERVATION', 'IMPLEMENTATION', 'Penguasaan Materi', 'Menguasai materi pembelajaran dengan baik dan menyampaikan dengan jelas', 5),
            ('CLASSROOM_OBSERVATION', 'IMPLEMENTATION', 'Penggunaan Metode Pembelajaran', 'Menggunakan metode pembelajaran yang bervariasi dan sesuai dengan tujuan', 6),
            ('CLASSROOM_OBSERVATION', 'STUDENT_ENGAGEMENT', 'Interaksi dengan Peserta Didik', 'Melakukan interaksi yang baik dengan peserta didik selama pembelajaran', 7),
            ('CLASSROOM_OBSERVATION', 'STUDENT_ENGAGEMENT', 'Pengelolaan Kelas', 'Mengelola kelas dengan baik untuk menciptakan suasana pembelajaran yang kondusif', 8),
            ('CLASSROOM_OBSERVATION', 'STUDENT_ENGAGEMENT', 'Motivasi Peserta Didik', 'Memberikan motivasi dan mendorong partisipasi aktif peserta didik', 9),
            ('CLASSROOM_OBSERVATION', 'EVALUATION', 'Penutupan Pembelajaran', 'Melakukan penutupan pembelajaran dengan baik (kesimpulan, refleksi, tindak lanjut)', 10),
            ('CLASSROOM_OBSERVATION', 'EVALUATION', 'Penilaian Proses', 'Melakukan penilaian proses pembelajaran secara berkelanjutan', 11)
        `);

    // Insert template data for DOCUMENT_REVIEW supervision
    await queryRunner.query(`
            INSERT INTO "supervision_rubric_templates" ("supervisionType", "category", "criterion", "description", "order") VALUES
            ('DOCUMENT_REVIEW', 'PLANNING', 'Kelengkapan Dokumen', 'Semua dokumen pembelajaran tersedia dan lengkap', 1),
            ('DOCUMENT_REVIEW', 'PLANNING', 'Kualitas Dokumen', 'Dokumen disusun dengan baik, sistematis, dan sesuai format', 2),
            ('DOCUMENT_REVIEW', 'PLANNING', 'Kesesuaian dengan Standar', 'Dokumen sesuai dengan standar dan ketentuan yang berlaku', 3),
            ('DOCUMENT_REVIEW', 'IMPLEMENTATION', 'Konsistensi Dokumen', 'Konsistensi antara dokumen perencanaan dengan pelaksanaan', 4),
            ('DOCUMENT_REVIEW', 'EVALUATION', 'Dokumentasi Penilaian', 'Dokumentasi penilaian lengkap dan tertata dengan baik', 5),
            ('DOCUMENT_REVIEW', 'EVALUATION', 'Analisis Hasil', 'Terdapat analisis hasil pembelajaran dan tindak lanjut', 6)
        `);

    // Insert template data for FOLLOW_UP supervision
    await queryRunner.query(`
            INSERT INTO "supervision_rubric_templates" ("supervisionType", "category", "criterion", "description", "order") VALUES
            ('FOLLOW_UP', 'PROFESSIONAL_DEVELOPMENT', 'Implementasi Saran', 'Mengimplementasikan saran dan rekomendasi dari supervisi sebelumnya', 1),
            ('FOLLOW_UP', 'PROFESSIONAL_DEVELOPMENT', 'Perbaikan Pembelajaran', 'Melakukan perbaikan dalam proses pembelajaran berdasarkan hasil supervisi', 2),
            ('FOLLOW_UP', 'PROFESSIONAL_DEVELOPMENT', 'Pengembangan Kompetensi', 'Menunjukkan upaya pengembangan kompetensi profesional', 3),
            ('FOLLOW_UP', 'EVALUATION', 'Refleksi Diri', 'Melakukan refleksi diri terhadap kinerja dan proses pembelajaran', 4),
            ('FOLLOW_UP', 'EVALUATION', 'Rencana Tindak Lanjut', 'Menyusun rencana tindak lanjut untuk perbaikan berkelanjutan', 5)
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX "public"."IDX_rubric_templates_category"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_rubric_templates_supervision_type"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE "supervision_rubric_templates"`);
  }
}
