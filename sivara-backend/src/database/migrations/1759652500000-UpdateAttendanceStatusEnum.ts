import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateAttendanceStatusEnum1759652500000
  implements MigrationInterface
{
  name = 'UpdateAttendanceStatusEnum1759652500000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if 'late' enum value already exists
    const lateEnumExists = await queryRunner.query(`
            SELECT 1 FROM pg_enum 
            WHERE enumlabel = 'late' 
            AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'live_course_attendances_status_enum')
        `);

    if (!lateEnumExists || lateEnumExists.length === 0) {
      // Add new enum value 'late' if it doesn't exist
      await queryRunner.query(
        `ALTER TYPE "public"."live_course_attendances_status_enum" ADD VALUE 'late'`,
      );
    }

    // Check if 'excused' enum value already exists
    const excusedEnumExists = await queryRunner.query(`
            SELECT 1 FROM pg_enum 
            WHERE enumlabel = 'excused' 
            AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'live_course_attendances_status_enum')
        `);

    if (!excusedEnumExists || excusedEnumExists.length === 0) {
      // Add new enum value 'excused' if it doesn't exist
      await queryRunner.query(
        `ALTER TYPE "public"."live_course_attendances_status_enum" ADD VALUE 'excused'`,
      );
    }
  }

  public down(queryRunner: QueryRunner): Promise<void> {
    // Note: PostgreSQL doesn't support removing enum values directly
    // This would require recreating the enum type and updating all references
    // For now, we'll leave the enum values in place
    console.error(
      'Warning: Cannot remove enum values in PostgreSQL. Manual intervention required if rollback is needed.',
    );
    return Promise.resolve();
  }
}
