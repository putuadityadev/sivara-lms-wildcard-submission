import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';

export interface ClassSeedInfo {
  id: string;
  name: string;
  level: string;
}

export async function seedClasses(ds: DataSource): Promise<Map<string, string>> {
  const classMap = new Map<string, string>(); // name -> id
  const grades = [
    { level: '7', prefix: 'Kelas 7' },
    { level: '8', prefix: 'Kelas 8' },
    { level: '9', prefix: 'Kelas 9' },
  ];
  const sections = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  for (const g of grades) {
    for (const sec of sections) {
      const name = `${g.prefix}${sec}`;
      const existing = await ds.query(
        'SELECT id FROM classes WHERE academic_year_id = $1 AND name = $2',
        [AY_ID, name],
      );

      let classId: string;
      if (existing.length > 0) {
        classId = existing[0].id;
        await ds.query(
          `UPDATE classes 
           SET level = $1, max_students = 32, is_active = true, updated_at = NOW() 
           WHERE id = $2`,
          [g.level, classId],
        );
      } else {
        const res = await ds.query(
          `INSERT INTO classes (name, level, max_students, current_students, is_active, academic_year_id, created_at, updated_at)
           VALUES ($1, $2, 32, 32, true, $3, NOW(), NOW())
           RETURNING id`,
          [name, g.level, AY_ID],
        );
        classId = res[0].id;
      }
      classMap.set(name, classId);
    }
  }

  return classMap;
}
