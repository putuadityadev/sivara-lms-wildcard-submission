import { DataSource } from 'typeorm';

export async function seedCourseSchedules(
  ds: DataSource,
  courseMap: Map<string, string>,
) {
  const scheduleDefs = [
    { courseName: 'PJOK Kelas 7A', day: 'MONDAY', start: '07:30:00', end: '09:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7B', day: 'MONDAY', start: '09:30:00', end: '11:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7C', day: 'TUESDAY', start: '07:30:00', end: '09:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7D', day: 'TUESDAY', start: '09:30:00', end: '11:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7E', day: 'WEDNESDAY', start: '07:30:00', end: '09:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7F', day: 'WEDNESDAY', start: '09:30:00', end: '11:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7G', day: 'THURSDAY', start: '07:30:00', end: '09:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7H', day: 'THURSDAY', start: '09:30:00', end: '11:00:00', room: 'Lapangan' },
    { courseName: 'PJOK Kelas 7I', day: 'FRIDAY', start: '07:30:00', end: '09:00:00', room: 'Lapangan' },
    { courseName: 'IPA Terpadu Kelas 7A', day: 'MONDAY', start: '09:30:00', end: '11:00:00', room: 'Lab IPA 1' },
    { courseName: 'Matematika Kelas 7A', day: 'TUESDAY', start: '07:30:00', end: '09:00:00', room: 'R. Kelas 7A' },
  ];

  for (const s of scheduleDefs) {
    const courseId = courseMap.get(s.courseName);
    if (!courseId) continue;

    const existing = await ds.query(
      `SELECT id FROM course_schedules 
       WHERE course_id = $1 AND day_of_week = $2`,
      [courseId, s.day],
    );

    if (existing.length === 0) {
      await ds.query(
        `INSERT INTO course_schedules (course_id, day_of_week, start_time, end_time, room, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())`,
        [courseId, s.day, s.start, s.end, s.room],
      );
    } else {
      await ds.query(
        `UPDATE course_schedules 
         SET start_time = $1, end_time = $2, room = $3, is_active = true, updated_at = NOW() 
         WHERE id = $4`,
        [s.start, s.end, s.room, existing[0].id],
      );
    }
  }
}
