import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';
import { SUBJECT_IDS } from './02-subject.seeder';
import { PRINCIPAL_ID } from './04-principal-admin.seeder';
import { TEACHER_IDS } from './05-teacher.seeder';
import { SESSION_1_PJOK_7A_ID } from './10-course-session.seeder';

export async function seedSupervisionAndExams(
  ds: DataSource,
  courseMap: Map<string, string>,
) {
  const course7AId = courseMap.get('PJOK Kelas 7A');

  // 1. Lesson Plan (RPP)
  const lpId = '44444444-0001-4000-8000-000000000001';
  const existingLp = await ds.query(
    'SELECT id FROM lesson_plans WHERE id = $1',
    [lpId],
  );
  if (existingLp.length === 0) {
    await ds.query(
      `INSERT INTO lesson_plans (id, title, description, file_path, file_name, file_size, mime_type, teacher_id, subject_id, academic_year_id, created_at, updated_at)
       VALUES ($1, $2, $3, 'https://cdn.spensix.sch.id/rpp/rpp_pjok_kelas7_merdeka.pdf', 'rpp_pjok_kelas7_merdeka.pdf', 2048576, 'application/pdf', $4, $5, $6, NOW(), NOW())`,
      [
        lpId,
        'Modul Ajar PJOK Kelas VII - Semester Genap 2025/2026',
        'Perangkat pembelajaran Kurikulum Merdeka Fase D mencakup Alur Tujuan Pembelajaran (ATP), Modul Ajar, dan Rubrik Asesmen.',
        TEACHER_IDS.DODI_PJOK_7,
        SUBJECT_IDS.PJOK_7,
        AY_ID,
      ],
    );
  }

  // 2. Supervision Template (Weekly Monitoring)
  const tmplId = '55555555-0001-4000-8000-000000000001';
  const existingTmpl = await ds.query(
    'SELECT id FROM supervision_templates WHERE id = $1',
    [tmplId],
  );

  const templateStructure = JSON.stringify({
    sections: [
      {
        id: 'sec-kbm-1',
        name: 'Keterlaksanaan KBM Digital',
        orderIndex: 1,
        indicators: [
          {
            id: 'ind-rpp',
            name: 'Ketersediaan Modul Ajar / RPP',
            scoringType: 'EXISTS',
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: 'ind-materi',
            name: 'Pemberian Bahan Ajar / Materi Digital',
            scoringType: 'EXISTS',
            orderIndex: 2,
            isRequired: true,
          },
          {
            id: 'ind-presensi',
            name: 'Presensi KBM Sesi Real-time',
            scoringType: 'EXISTS',
            orderIndex: 3,
            isRequired: true,
          },
          {
            id: 'ind-tugas',
            name: 'Penugasan & Asesmen Terjadwal',
            scoringType: 'EXISTS',
            orderIndex: 4,
            isRequired: true,
          },
        ],
      },
    ],
  });

  const scoringRules = JSON.stringify({
    rules: [
      {
        minPercentage: 85,
        maxPercentage: 100,
        categoryName: 'Amat Baik',
        categoryColor: '#10B981',
        orderIndex: 1,
      },
      {
        minPercentage: 70,
        maxPercentage: 84.99,
        categoryName: 'Baik',
        categoryColor: '#3B82F6',
        orderIndex: 2,
      },
    ],
  });

  if (existingTmpl.length === 0) {
    await ds.query(
      `INSERT INTO supervision_templates (id, name, description, type, structure, "scoringRules", "isActive", "evidenceRequired", "createdBy", "academicYearId", "createdAt", "updatedAt")
       VALUES ($1, 'Template Monitoring Mingguan KBM', 'Rubrik penilaian monitoring keterlaksanaan KBM mingguan', 'WEEKLY_MONITORING', $2::jsonb, $3::jsonb, true, false, $4, $5, NOW(), NOW())`,
      [tmplId, templateStructure, scoringRules, PRINCIPAL_ID, AY_ID],
    );
  }

  // 3. Weekly Supervision for Pak Dodi
  const supId = '66666666-0001-4000-8000-000000000001';
  const existingSup = await ds.query(
    'SELECT id FROM supervisions WHERE id = $1',
    [supId],
  );
  const autoCheckJson = JSON.stringify({
    has_rpp: true,
    has_material: true,
    has_attendance: true,
    has_assignment: true,
    material_count: 3,
    attendance_percentage: 96.9,
    assignment_count: 2,
  });

  if (existingSup.length === 0) {
    await ds.query(
      `INSERT INTO supervisions (id, title, description, type, status, scheduled_date, completed_date, week_number, week_start_date, week_end_date, auto_check_data, teacher_id, principal_id, course_id, template_id, lesson_plan_id, academic_year_id, created_at, updated_at)
       VALUES ($1, $2, $3, 'WEEKLY_MONITORING', 'COMPLETED', '2026-09-07', '2026-09-07', 36, '2026-09-07', '2026-09-11', $4::jsonb, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
      [
        supId,
        'Supervisi KBM Minggu ke-36 (PJOK Kelas 7A)',
        'Monitoring keterlaksanaan pembelajaran mandiri dan presensi digital PJOK.',
        autoCheckJson,
        TEACHER_IDS.DODI_PJOK_7,
        PRINCIPAL_ID,
        course7AId,
        tmplId,
        lpId,
        AY_ID,
      ],
    );
  }

  // 4. Exam (Quiz Session 1)
  const examId = '77777777-0001-4000-8000-000000000001';
  const existingExam = await ds.query('SELECT id FROM exams WHERE id = $1', [
    examId,
  ]);
  if (existingExam.length === 0) {
    await ds.query(
      `INSERT INTO exams (id, title, description, class_level, date, start_time, end_time, duration_minutes, token, status, is_active, subject_id, created_by_id, academic_year_id, course_id, session_id, late_submission_allowed_minutes, score_published, created_at, updated_at)
       VALUES ($1, $2, $3, '7', '2026-09-07', '08:30:00', '09:00:00', 30, 'SPX01', 'PUBLISHED', true, $4, $5, $6, $7, $8, 1440, false, NOW(), NOW())`,
      [
        examId,
        'Kuis Pemahaman: Konsep Kebugaran Jasmani',
        'Kuis pilihan ganda 2 soal untuk mengukur pemahaman teori kebugaran jasmani.',
        SUBJECT_IDS.PJOK_7,
        TEACHER_IDS.DODI_PJOK_7,
        AY_ID,
        course7AId,
        SESSION_1_PJOK_7A_ID,
      ],
    );

    // 5. Exam Questions
    const questions = [
      {
        text: 'Manakah dari komponen berikut yang termasuk kebugaran jasmani terkait kesehatan (health-related fitness)?',
        options: JSON.stringify([
          { id: 'a', text: 'Daya tahan kardiovaskular' },
          { id: 'b', text: 'Kecepatan' },
          { id: 'c', text: 'Kelincahan' },
          { id: 'd', text: 'Daya ledak otot' },
        ]),
        correct_answer: 'a',
      },
      {
        text: 'Kemampuan sendi untuk melakukan gerakan melalui rentang gerak penuh disebut...',
        options: JSON.stringify([
          { id: 'a', text: 'Kekuatan' },
          { id: 'b', text: 'Kelentukan (Flexibility)' },
          { id: 'c', text: 'Keseimbangan' },
          { id: 'd', text: 'Kecepatan' },
        ]),
        correct_answer: 'b',
      },
    ];

    for (let qIdx = 0; qIdx < questions.length; qIdx++) {
      const q = questions[qIdx];
      await ds.query(
        `INSERT INTO exam_questions (id, type, text, options, correct_answer, weight, "order", exam_id, created_at, updated_at)
         VALUES (gen_random_uuid(), 'multiple_choice', $1, $2::jsonb, $3, 50, $4, $5, NOW(), NOW())`,
        [q.text, q.options, q.correct_answer, qIdx + 1, examId],
      );
    }
  }
}

