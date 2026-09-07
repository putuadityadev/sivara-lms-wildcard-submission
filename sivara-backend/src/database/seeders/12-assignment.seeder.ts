import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';
import { TEACHER_IDS } from './05-teacher.seeder';
import { STUDENTS_7A } from './06-student.seeder';
import { SESSION_1_PJOK_7A_ID } from './10-course-session.seeder';

export async function seedAssignments(
  ds: DataSource,
  courseMap: Map<string, string>,
  sessionMap: Map<string, string[]>,
) {
  const course7AId = courseMap.get('PJOK Kelas 7A');
  if (!course7AId) return;

  const sessions7A = sessionMap.get('PJOK Kelas 7A') || [];
  const session6Id = sessions7A[5] || null;

  // 1. Assignment 1 (Session 1 - Kebugaran Jasmani - Graded)
  const ass1Id = '33333333-0001-4000-8000-000000000001';
  const existingAss1 = await ds.query('SELECT id FROM assignments WHERE id = $1', [ass1Id]);
  if (existingAss1.length === 0) {
    await ds.query(
      `INSERT INTO assignments (id, title, description, instructions, due_date, submission_type, course_id, session_id, max_score, academic_year_id, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, '2026-09-14 23:59:00', 'FILE_UPLOAD', $5, $6, 100, $7, true, NOW(), NOW())`,
      [
        ass1Id,
        'Tugas Praktik: Rangkaian Latihan Kebugaran Jasmani Mandiri',
        'Peserta didik membuat dokumentasi video latihan kebugaran jasmani (push-up, sit-up, plank, squat) 2 set x 10 repetisi.',
        '1. Lakukan pemanasan 5 menit\n2. Rekam gerakan dengan posisi kamera stabil\n3. Format video MP4 (maks 50MB)\n4. Kumpulkan sebelum batas waktu',
        course7AId,
        SESSION_1_PJOK_7A_ID,
        AY_ID,
      ],
    );
  } else {
    await ds.query(
      `UPDATE assignments 
       SET title = $1, session_id = $2, course_id = $3, academic_year_id = $4, is_active = true, updated_at = NOW() 
       WHERE id = $5`,
      [
        'Tugas Praktik: Rangkaian Latihan Kebugaran Jasmani Mandiri',
        SESSION_1_PJOK_7A_ID,
        course7AId,
        AY_ID,
        ass1Id,
      ],
    );
  }

  // 2. Assignment 2 (Session 6 - Senam Lantai - In Progress)
  const ass2Id = '33333333-0002-4000-8000-000000000002';
  const existingAss2 = await ds.query('SELECT id FROM assignments WHERE id = $1', [ass2Id]);
  if (existingAss2.length === 0) {
    await ds.query(
      `INSERT INTO assignments (id, title, description, instructions, due_date, submission_type, course_id, session_id, max_score, academic_year_id, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, '2026-09-21 23:59:00', 'FILE_UPLOAD', $5, $6, 100, $7, true, NOW(), NOW())`,
      [
        ass2Id,
        'Tugas Praktik: Video Rangkaian Senam Lantai Guling Depan',
        'Praktik mandiri di bawah pengawasan orang tua atau di sekolah menggunakan matras yang aman.',
        '1. Utamakan keselamatan dan gunakan matras busa tebal\n2. Lakukan guling depan 3 kali berturut-turut\n3. Upload video ke LMS',
        course7AId,
        session6Id,
        AY_ID,
      ],
    );
  }

  // Auto-enroll all 32 students with realistic submissions for Assignment 1
  for (let i = 0; i < STUDENTS_7A.length; i++) {
    const student = STUDENTS_7A[i];
    const subExisting = await ds.query(
      'SELECT id FROM assignment_submissions WHERE assignment_id = $1 AND student_id = $2',
      [ass1Id, student.id],
    );

    let status = 'graded';
    let score: number | null = 80 + (i % 18); // 80 - 97
    let feedback: string | null = 'Gerakan sudah baik, posisi tumpuan dan pernapasan perlu dipertahankan.';
    let gradedAt: string | null = '2026-09-08 10:30:00';
    let gradedBy: string | null = TEACHER_IDS.DODI_PJOK_7;

    // Last 2 students not submitted yet, 2 students submitted awaiting review
    if (i >= 30) {
      status = 'not_submitted';
      score = null;
      feedback = null;
      gradedAt = null;
      gradedBy = null;
    } else if (i >= 28) {
      status = 'submitted';
      score = null;
      feedback = null;
      gradedAt = null;
      gradedBy = null;
    }

    if (subExisting.length === 0) {
      await ds.query(
        `INSERT INTO assignment_submissions (assignment_id, student_id, status, file_path, file_name, score, feedback, graded_at, graded_by, submitted_at, created_at, updated_at)
         VALUES ($1, $2, $3, 'https://cdn.spensix.sch.id/submissions/video_praktik.mp4', 'video_praktik_kebugaran.mp4', $4, $5, $6, $7, NOW(), NOW(), NOW())`,
        [ass1Id, student.id, status, score, feedback, gradedAt, gradedBy],
      );
    } else {
      await ds.query(
        `UPDATE assignment_submissions 
         SET status = $1, score = $2, feedback = $3, graded_at = $4, graded_by = $5, file_name = 'video_praktik_kebugaran.mp4', updated_at = NOW() 
         WHERE id = $6`,
        [status, score, feedback, gradedAt, gradedBy, subExisting[0].id],
      );
    }

    // Auto-enroll Assignment 2 with not_submitted
    const sub2Existing = await ds.query(
      'SELECT id FROM assignment_submissions WHERE assignment_id = $1 AND student_id = $2',
      [ass2Id, student.id],
    );
    if (sub2Existing.length === 0) {
      await ds.query(
        `INSERT INTO assignment_submissions (assignment_id, student_id, status, created_at, updated_at)
         VALUES ($1, $2, 'not_submitted', NOW(), NOW())`,
        [ass2Id, student.id],
      );
    }
  }
}
