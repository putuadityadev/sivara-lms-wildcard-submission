import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';
import { SUBJECT_IDS } from './02-subject.seeder';
import { TEACHER_IDS } from './05-teacher.seeder';

export const COURSE_PJOK_7A_ID = '19eef423-357b-4153-bedc-bd958cada90d';
export const COURSE_PJOK_7B_ID = '0fed60da-385d-48c8-8c78-a1bd30e56d55';

export async function seedCourses(
  ds: DataSource,
  classMap: Map<string, string>,
): Promise<Map<string, string>> {
  const courseMap = new Map<string, string>();
  const sections = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  // 1. PJOK Kelas 7 (A-I) -> Pak Dodi
  for (const sec of sections) {
    const className = `Kelas 7${sec}`;
    const courseName = `PJOK Kelas 7${sec}`;
    const classId = classMap.get(className);
    if (!classId) continue;

    let fixedId: string | undefined;
    if (sec === 'A') fixedId = COURSE_PJOK_7A_ID;
    if (sec === 'B') fixedId = COURSE_PJOK_7B_ID;

    const existing = fixedId
      ? await ds.query(
          `SELECT id FROM courses 
           WHERE id = $1 OR (academic_year_id = $2 AND subject_id = $3 AND class_id = $4)`,
          [fixedId, AY_ID, SUBJECT_IDS.PJOK_7, classId],
        )
      : await ds.query(
          `SELECT id FROM courses 
           WHERE academic_year_id = $1 AND subject_id = $2 AND class_id = $3`,
          [AY_ID, SUBJECT_IDS.PJOK_7, classId],
        );

    let courseId: string;
    if (existing.length > 0) {
      courseId = existing[0].id;
      await ds.query(
        `UPDATE courses 
         SET name = $1, teacher_id = $2, academic_year_id = $3, subject_id = $4, class_id = $5, status = 'ACTIVE', is_active = true, updated_at = NOW() 
         WHERE id = $6`,
        [courseName, TEACHER_IDS.DODI_PJOK_7, AY_ID, SUBJECT_IDS.PJOK_7, classId, courseId],
      );
    } else {
      const idToUse = fixedId || undefined;
      const res = idToUse
        ? await ds.query(
            `INSERT INTO courses (id, name, description, room, status, is_active, academic_year_id, subject_id, class_id, teacher_id, created_at, updated_at)
             VALUES ($1, $2, 'PJOK Kurikulum Merdeka SMP Kelas VII', 'Lapangan', 'ACTIVE', true, $3, $4, $5, $6, NOW(), NOW())
             RETURNING id`,
            [idToUse, courseName, AY_ID, SUBJECT_IDS.PJOK_7, classId, TEACHER_IDS.DODI_PJOK_7],
          )
        : await ds.query(
            `INSERT INTO courses (name, description, room, status, is_active, academic_year_id, subject_id, class_id, teacher_id, created_at, updated_at)
             VALUES ($1, 'PJOK Kurikulum Merdeka SMP Kelas VII', 'Lapangan', 'ACTIVE', true, $2, $3, $4, $5, NOW(), NOW())
             RETURNING id`,
            [courseName, AY_ID, SUBJECT_IDS.PJOK_7, classId, TEACHER_IDS.DODI_PJOK_7],
          );
      courseId = res[0].id;
    }
    courseMap.set(courseName, courseId);
  }

  // 2. PJOK Kelas 8 (A-I) -> Bu Yeni
  for (const sec of sections) {
    const className = `Kelas 8${sec}`;
    const courseName = `PJOK Kelas 8${sec}`;
    const classId = classMap.get(className);
    if (!classId) continue;

    const existing = await ds.query(
      `SELECT id FROM courses 
       WHERE academic_year_id = $1 AND subject_id = $2 AND class_id = $3`,
      [AY_ID, SUBJECT_IDS.PJOK_8, classId],
    );

    let courseId: string;
    if (existing.length > 0) {
      courseId = existing[0].id;
      await ds.query(
        `UPDATE courses 
         SET name = $1, teacher_id = $2, status = 'ACTIVE', is_active = true, updated_at = NOW() 
         WHERE id = $3`,
        [courseName, TEACHER_IDS.YENI_PJOK_8, courseId],
      );
    } else {
      const res = await ds.query(
        `INSERT INTO courses (name, description, room, status, is_active, academic_year_id, subject_id, class_id, teacher_id, created_at, updated_at)
         VALUES ($1, 'PJOK Kurikulum Merdeka SMP Kelas VIII', 'Lapangan', 'ACTIVE', true, $2, $3, $4, $5, NOW(), NOW())
         RETURNING id`,
        [courseName, AY_ID, SUBJECT_IDS.PJOK_8, classId, TEACHER_IDS.YENI_PJOK_8],
      );
      courseId = res[0].id;
    }
    courseMap.set(courseName, courseId);
  }

  // 3. PJOK Kelas 9 (A-I) -> Pak Dedy
  for (const sec of sections) {
    const className = `Kelas 9${sec}`;
    const courseName = `PJOK Kelas 9${sec}`;
    const classId = classMap.get(className);
    if (!classId) continue;

    const existing = await ds.query(
      `SELECT id FROM courses 
       WHERE academic_year_id = $1 AND subject_id = $2 AND class_id = $3`,
      [AY_ID, SUBJECT_IDS.PJOK_9, classId],
    );

    let courseId: string;
    if (existing.length > 0) {
      courseId = existing[0].id;
      await ds.query(
        `UPDATE courses 
         SET name = $1, teacher_id = $2, status = 'ACTIVE', is_active = true, updated_at = NOW() 
         WHERE id = $3`,
        [courseName, TEACHER_IDS.DEDY_PJOK_9, courseId],
      );
    } else {
      const res = await ds.query(
        `INSERT INTO courses (name, description, room, status, is_active, academic_year_id, subject_id, class_id, teacher_id, created_at, updated_at)
         VALUES ($1, 'PJOK Kurikulum Merdeka SMP Kelas IX', 'Lapangan', 'ACTIVE', true, $2, $3, $4, $5, NOW(), NOW())
         RETURNING id`,
        [courseName, AY_ID, SUBJECT_IDS.PJOK_9, classId, TEACHER_IDS.DEDY_PJOK_9],
      );
      courseId = res[0].id;
    }
    courseMap.set(courseName, courseId);
  }

    // 4. IPA Kelas 7A -> Pak Aditya
  const class7AId = classMap.get('Kelas 7A');
  if (class7AId) {
    const existingIpa = await ds.query(
      `SELECT id FROM courses WHERE academic_year_id = $1 AND subject_id = $2 AND class_id = $3`,
      [AY_ID, SUBJECT_IDS.IPA_7, class7AId],
    );
    let ipaCourseId: string;
    if (existingIpa.length > 0) {
      ipaCourseId = existingIpa[0].id;
      await ds.query(
        `UPDATE courses SET name = 'IPA Terpadu Kelas 7A', teacher_id = $1, is_active = true WHERE id = $2`,
        [TEACHER_IDS.ADITYA_IPA_7, ipaCourseId],
      );
    } else {
      const res = await ds.query(
        `INSERT INTO courses (name, description, room, status, is_active, academic_year_id, subject_id, class_id, teacher_id, created_at, updated_at)
         VALUES ('IPA Terpadu Kelas 7A', 'IPA Terpadu Fisika dan Biologi', 'Lab IPA', 'ACTIVE', true, $1, $2, $3, $4, NOW(), NOW())
         RETURNING id`,
        [AY_ID, SUBJECT_IDS.IPA_7, class7AId, TEACHER_IDS.ADITYA_IPA_7],
      );
      ipaCourseId = res[0].id;
    }
    courseMap.set('IPA Terpadu Kelas 7A', ipaCourseId);

    // 5. Matematika Kelas 7A -> Bu Eka Dewi
    const existingMat = await ds.query(
      `SELECT id FROM courses WHERE academic_year_id = $1 AND subject_id = $2 AND class_id = $3`,
      [AY_ID, SUBJECT_IDS.MAT_7, class7AId],
    );
    let matCourseId: string;
    if (existingMat.length > 0) {
      matCourseId = existingMat[0].id;
      await ds.query(
        `UPDATE courses SET name = 'Matematika Kelas 7A', teacher_id = $1, is_active = true WHERE id = $2`,
        [TEACHER_IDS.EKA_MAT_7, matCourseId],
      );
    } else {
      const res = await ds.query(
        `INSERT INTO courses (name, description, room, status, is_active, academic_year_id, subject_id, class_id, teacher_id, created_at, updated_at)
         VALUES ('Matematika Kelas 7A', 'Matematika Aljabar & Geometri Kelas VII', 'R7A', 'ACTIVE', true, $1, $2, $3, $4, NOW(), NOW())
         RETURNING id`,
        [AY_ID, SUBJECT_IDS.MAT_7, class7AId, TEACHER_IDS.EKA_MAT_7],
      );
      matCourseId = res[0].id;
    }
    courseMap.set('Matematika Kelas 7A', matCourseId);
  }

  return courseMap;
}
