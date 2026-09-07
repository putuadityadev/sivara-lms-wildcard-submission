import { DataSource } from 'typeorm';

export const AY_ID = '4ad9ca34-30c9-4d84-951e-a945732b1c29';

export async function seedAcademicYears(ds: DataSource): Promise<string> {
  const existing = await ds.query('SELECT id FROM academic_years WHERE id = $1', [AY_ID]);
  if (existing.length === 0) {
    await ds.query(
      `INSERT INTO academic_years (id, name, year, semester, start_date, end_date, is_active, description, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
      [
        AY_ID,
        'Tahun Ajaran 2025/2026 Genap',
        '2025/2026',
        'SEMESTER_2',
        '2026-01-05',
        '2026-06-30',
        true,
        'Tahun Ajaran Aktif 2025/2026 Semester Genap Kurikulum Merdeka SMP',
      ],
    );
  } else {
    await ds.query(
      `UPDATE academic_years 
       SET name = $2, is_active = true, updated_at = NOW() 
       WHERE id = $1`,
      [AY_ID, 'Tahun Ajaran 2025/2026 Genap'],
    );
  }
  return AY_ID;
}
