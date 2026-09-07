import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSupervisionTables1759700000000
  implements MigrationInterface
{
  name = 'CreateSupervisionTables1759700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enums with existence checks
    const enumsToCreate = [
      {
        name: 'supervision_status_enum',
        values: [
          'SCHEDULED',
          'IN_PROGRESS',
          'COMPLETED',
          'CANCELLED',
          'RESCHEDULED',
        ],
      },
      {
        name: 'supervision_type_enum',
        values: [
          'ADMINISTRATIVE',
          'ACADEMIC',
          'CLASSROOM_OBSERVATION',
          'DOCUMENT_REVIEW',
          'FOLLOW_UP',
        ],
      },
      {
        name: 'document_type_enum',
        values: [
          'ATP',
          'MODULE',
          'ADMINISTRATION',
          'OBSERVATION_NOTES',
          'OTHER',
        ],
      },
      {
        name: 'document_status_enum',
        values: [
          'UPLOADED',
          'UNDER_REVIEW',
          'APPROVED',
          'NEEDS_REVISION',
          'REJECTED',
        ],
      },
      {
        name: 'rubric_category_enum',
        values: [
          'PLANNING',
          'IMPLEMENTATION',
          'EVALUATION',
          'PROFESSIONAL_DEVELOPMENT',
          'CLASSROOM_MANAGEMENT',
          'STUDENT_ENGAGEMENT',
        ],
      },
      {
        name: 'rubric_score_enum',
        values: [
          'EXCELLENT',
          'GOOD',
          'SATISFACTORY',
          'NEEDS_IMPROVEMENT',
          'UNSATISFACTORY',
        ],
      },
      {
        name: 'follow_up_type_enum',
        values: [
          'TRAINING',
          'MENTORING',
          'DOCUMENTATION',
          'IMPROVEMENT_PLAN',
          'MEETING',
          'OBSERVATION',
        ],
      },
      {
        name: 'follow_up_status_enum',
        values: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
      },
      {
        name: 'follow_up_priority_enum',
        values: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      },
    ];

    for (const enumDef of enumsToCreate) {
      const enumExists = await queryRunner.query(`
                SELECT 1 FROM pg_type WHERE typname = '${enumDef.name}'
            `);

      if (!enumExists || enumExists.length === 0) {
        const valuesString = enumDef.values.map((v) => `'${v}'`).join(', ');
        await queryRunner.query(
          `CREATE TYPE "public"."${enumDef.name}" AS ENUM(${valuesString})`,
        );
      }
    }

    // Check if supervisions table exists
    const supervisionsTableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_name = 'supervisions'
        `);

    if (!supervisionsTableExists || supervisionsTableExists.length === 0) {
      // Create supervisions table
      await queryRunner.query(`
                CREATE TABLE "supervisions" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "title" character varying NOT NULL,
                    "description" text,
                    "type" "public"."supervision_type_enum" NOT NULL,
                    "status" "public"."supervision_status_enum" NOT NULL DEFAULT 'SCHEDULED',
                    "scheduledDate" TIMESTAMP NOT NULL,
                    "completedDate" TIMESTAMP,
                    "notes" text,
                    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "principalId" uuid NOT NULL,
                    "teacherId" uuid NOT NULL,
                    "academicYearId" uuid NOT NULL,
                    CONSTRAINT "PK_supervisions" PRIMARY KEY ("id")
                )
            `);
    }

    // Check if supervision_documents table exists
    const documentsTableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_name = 'supervision_documents'
        `);

    if (!documentsTableExists || documentsTableExists.length === 0) {
      // Create supervision_documents table
      await queryRunner.query(`
                CREATE TABLE "supervision_documents" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "fileName" character varying NOT NULL,
                    "originalName" character varying NOT NULL,
                    "filePath" character varying NOT NULL,
                    "mimeType" character varying NOT NULL,
                    "fileSize" integer NOT NULL,
                    "type" "public"."document_type_enum" NOT NULL,
                    "status" "public"."document_status_enum" NOT NULL DEFAULT 'UPLOADED',
                    "reviewNotes" text,
                    "reviewedAt" TIMESTAMP,
                    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "supervisionId" uuid NOT NULL,
                    CONSTRAINT "PK_supervision_documents" PRIMARY KEY ("id")
                )
            `);
    }

    // Check if supervision_rubrics table exists
    const rubricsTableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_name = 'supervision_rubrics'
        `);

    if (!rubricsTableExists || rubricsTableExists.length === 0) {
      // Create supervision_rubrics table
      await queryRunner.query(`
                CREATE TABLE "supervision_rubrics" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "category" "public"."rubric_category_enum" NOT NULL,
                    "criterion" character varying NOT NULL,
                    "description" text,
                    "score" "public"."rubric_score_enum",
                    "notes" text,
                    "recommendations" text,
                    "isCompleted" boolean NOT NULL DEFAULT false,
                    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "supervisionId" uuid NOT NULL,
                    CONSTRAINT "PK_supervision_rubrics" PRIMARY KEY ("id")
                )
            `);
    }

    // Check if supervision_follow_ups table exists
    const followUpsTableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_name = 'supervision_follow_ups'
        `);

    if (!followUpsTableExists || followUpsTableExists.length === 0) {
      // Create supervision_follow_ups table
      await queryRunner.query(`
                CREATE TABLE "supervision_follow_ups" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "title" character varying NOT NULL,
                    "description" text,
                    "type" "public"."follow_up_type_enum" NOT NULL,
                    "status" "public"."follow_up_status_enum" NOT NULL DEFAULT 'PENDING',
                    "priority" "public"."follow_up_priority_enum" NOT NULL DEFAULT 'MEDIUM',
                    "dueDate" TIMESTAMP,
                    "completedDate" TIMESTAMP,
                    "actionTaken" text,
                    "results" text,
                    "notes" text,
                    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                    "supervisionId" uuid NOT NULL,
                    CONSTRAINT "PK_supervision_follow_ups" PRIMARY KEY ("id")
                )
            `);
    }

    // Add foreign key constraints (with existence checks)
    const constraints = [
      {
        table: 'supervisions',
        name: 'FK_supervisions_principal',
        column: 'principalId',
        references: '"user"("id")',
      },
      {
        table: 'supervisions',
        name: 'FK_supervisions_teacher',
        column: 'teacherId',
        references: '"teachers"("id")',
      },
      {
        table: 'supervisions',
        name: 'FK_supervisions_academic_year',
        column: 'academicYearId',
        references: '"academic_years"("id")',
      },
      {
        table: 'supervision_documents',
        name: 'FK_supervision_documents_supervision',
        column: 'supervisionId',
        references: '"supervisions"("id")',
      },
      {
        table: 'supervision_rubrics',
        name: 'FK_supervision_rubrics_supervision',
        column: 'supervisionId',
        references: '"supervisions"("id")',
      },
      {
        table: 'supervision_follow_ups',
        name: 'FK_supervision_follow_ups_supervision',
        column: 'supervisionId',
        references: '"supervisions"("id")',
      },
    ];

    for (const constraint of constraints) {
      const constraintExists = await queryRunner.query(`
                SELECT 1 FROM information_schema.table_constraints 
                WHERE constraint_name = '${constraint.name}' AND table_name = '${constraint.table}'
            `);

      if (!constraintExists || constraintExists.length === 0) {
        const deleteAction =
          constraint.table === 'supervisions' ? 'NO ACTION' : 'CASCADE';
        await queryRunner.query(
          `ALTER TABLE "${constraint.table}" ADD CONSTRAINT "${constraint.name}" FOREIGN KEY ("${constraint.column}") REFERENCES ${constraint.references} ON DELETE ${deleteAction} ON UPDATE NO ACTION`,
        );
      }
    }

    // Create indexes for better performance (with existence checks)
    const indexes = [
      {
        table: 'supervisions',
        name: 'IDX_supervisions_principal',
        column: 'principalId',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_teacher',
        column: 'teacherId',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_academic_year',
        column: 'academicYearId',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_status',
        column: 'status',
      },
      { table: 'supervisions', name: 'IDX_supervisions_type', column: 'type' },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_scheduled_date',
        column: 'scheduledDate',
      },
      {
        table: 'supervision_documents',
        name: 'IDX_supervision_documents_supervision',
        column: 'supervisionId',
      },
      {
        table: 'supervision_documents',
        name: 'IDX_supervision_documents_type',
        column: 'type',
      },
      {
        table: 'supervision_documents',
        name: 'IDX_supervision_documents_status',
        column: 'status',
      },
      {
        table: 'supervision_rubrics',
        name: 'IDX_supervision_rubrics_supervision',
        column: 'supervisionId',
      },
      {
        table: 'supervision_rubrics',
        name: 'IDX_supervision_rubrics_category',
        column: 'category',
      },
      {
        table: 'supervision_follow_ups',
        name: 'IDX_supervision_follow_ups_supervision',
        column: 'supervisionId',
      },
      {
        table: 'supervision_follow_ups',
        name: 'IDX_supervision_follow_ups_status',
        column: 'status',
      },
      {
        table: 'supervision_follow_ups',
        name: 'IDX_supervision_follow_ups_due_date',
        column: 'dueDate',
      },
    ];

    for (const index of indexes) {
      const indexExists = await queryRunner.query(`
                SELECT 1 FROM pg_indexes 
                WHERE indexname = '${index.name}'
            `);

      if (!indexExists || indexExists.length === 0) {
        await queryRunner.query(
          `CREATE INDEX "${index.name}" ON "${index.table}" ("${index.column}")`,
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_follow_ups_due_date"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_follow_ups_status"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_follow_ups_supervision"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_rubrics_category"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_rubrics_supervision"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_documents_status"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_documents_type"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_documents_supervision"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_scheduled_date"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_type"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_status"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_academic_year"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_teacher"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_principal"`,
    );

    // Drop foreign key constraints
    await queryRunner.query(
      `ALTER TABLE "supervision_follow_ups" DROP CONSTRAINT IF EXISTS "FK_supervision_follow_ups_supervision"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervision_rubrics" DROP CONSTRAINT IF EXISTS "FK_supervision_rubrics_supervision"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervision_documents" DROP CONSTRAINT IF EXISTS "FK_supervision_documents_supervision"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "FK_supervisions_academic_year"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "FK_supervisions_teacher"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "FK_supervisions_principal"`,
    );

    // Drop tables
    await queryRunner.query(`DROP TABLE IF EXISTS "supervision_follow_ups"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "supervision_rubrics"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "supervision_documents"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "supervisions"`);

    // Drop enums
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."follow_up_priority_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."follow_up_status_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."follow_up_type_enum"`,
    );
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."rubric_score_enum"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."rubric_category_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."document_status_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."document_type_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."supervision_type_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."supervision_status_enum"`,
    );
  }
}
