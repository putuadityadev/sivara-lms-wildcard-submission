import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';
import { SUBJECT_IDS } from './02-subject.seeder';
import { PRINCIPAL_ID } from './04-principal-admin.seeder';
import { TEACHER_IDS } from './05-teacher.seeder';
import { STUDENTS_7A } from './06-student.seeder';
import { SESSION_1_PJOK_7A_ID } from './10-course-session.seeder';

export async function seedSupervisionAndExams(
  ds: DataSource,
  courseMap: Map<string, string>,
) {
  const course7AId = courseMap.get('PJOK Kelas 7A');
  const courseMat7AId = courseMap.get('Matematika Kelas 7A');
  const courseIpa7AId = courseMap.get('IPA Terpadu Kelas 7A');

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

  // 3. Supervisions & Scores
  const supervisionsToSeed = [
    {
      id: '66666666-0001-4000-8000-000000000001',
      title: 'Supervisi KBM Minggu ke-36 (PJOK Kelas 7A)',
      desc: 'Monitoring keterlaksanaan pembelajaran mandiri dan presensi digital PJOK.',
      type: 'WEEKLY_MONITORING',
      status: 'COMPLETED',
      sched: '2026-09-07',
      comp: '2026-09-07',
      weekNum: 36,
      teacherId: TEACHER_IDS.DODI_PJOK_7,
      courseId: course7AId,
      lpId: lpId,
      score: 96.9,
      cat: 'Amat Baik',
      color: '#10B981',
    },
    {
      id: '66666666-0002-4000-8000-000000000002',
      title: 'Supervisi Klinis: Pembelajaran Praktik Kebugaran Jasmani Kelas 7A',
      desc: 'Supervisi observasi kelas tatap muka langsung: penguasaan materi senam dan keselamatan.',
      type: 'FORMAL_SUPERVISION',
      status: 'COMPLETED',
      sched: '2026-09-14',
      comp: '2026-09-14',
      weekNum: 37,
      teacherId: TEACHER_IDS.DODI_PJOK_7,
      courseId: course7AId,
      lpId: lpId,
      score: 92.5,
      cat: 'Amat Baik',
      color: '#10B981',
    },
    {
      id: '66666666-0003-4000-8000-000000000003',
      title: 'Supervisi Klinis: Pembelajaran Bentuk Aljabar & PLSV Kelas 7A',
      desc: 'Supervisi pembelajaran matematika konsep aljabar dan penerapan kontekstual.',
      type: 'FORMAL_SUPERVISION',
      status: 'IN_PROGRESS',
      sched: '2026-09-08',
      comp: null,
      weekNum: 36,
      teacherId: TEACHER_IDS.EKA_MAT_7,
      courseId: courseMat7AId,
      lpId: null,
      score: null,
      cat: null,
      color: null,
    },
    {
      id: '66666666-0004-4000-8000-000000000004',
      title: 'Supervisi Klinis: Praktikum Pemisahan Campuran & Suhu Kalor Kelas 7A',
      desc: 'Supervisi praktikum laboratorium IPA Terpadu dan penerapan metode ilmiah.',
      type: 'FORMAL_SUPERVISION',
      status: 'COMPLETED',
      sched: '2026-09-22',
      comp: '2026-09-22',
      weekNum: 38,
      teacherId: TEACHER_IDS.ADITYA_IPA_7,
      courseId: courseIpa7AId,
      lpId: null,
      score: 88.0,
      cat: 'Baik',
      color: '#3B82F6',
    },
  ];

  for (const s of supervisionsToSeed) {
    const existingSup = await ds.query(
      `SELECT id FROM supervisions 
       WHERE id = $1 OR (teacher_id = $2 AND course_id = $3 AND week_number = $4 AND academic_year_id = $5)`,
      [s.id, s.teacherId, s.courseId || null, s.weekNum, AY_ID],
    );
    const autoCheckJson = JSON.stringify({
      has_rpp: !!s.lpId,
      has_material: true,
      has_attendance: true,
      has_assignment: true,
      material_count: 3,
      attendance_percentage: s.score || 90.0,
      assignment_count: 2,
    });

    let supIdToUse = s.id;
    if (existingSup.length === 0) {
      await ds.query(
        `INSERT INTO supervisions (id, title, description, type, status, scheduled_date, completed_date, week_number, week_start_date, week_end_date, auto_check_data, teacher_id, principal_id, course_id, template_id, lesson_plan_id, academic_year_id, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, '2026-09-07', '2026-09-11', $9::jsonb, $10, $11, $12, $13, $14, $15, NOW(), NOW())`,
        [
          s.id, s.title, s.desc, s.type, s.status, s.sched, s.comp, s.weekNum,
          autoCheckJson, s.teacherId, PRINCIPAL_ID, s.courseId || null, tmplId, s.lpId, AY_ID,
        ],
      );
    } else {
      supIdToUse = existingSup[0].id;
      await ds.query(
        `UPDATE supervisions 
         SET title = $1, description = $2, type = $3, status = $4, scheduled_date = $5, completed_date = $6, course_id = $7, lesson_plan_id = $8, updated_at = NOW()
         WHERE id = $9`,
        [s.title, s.desc, s.type, s.status, s.sched, s.comp, s.courseId || null, s.lpId, supIdToUse],
      );
    }

    // Supervision Score
    if (s.score !== null) {
      const existingScore = await ds.query('SELECT id FROM supervision_scores WHERE "supervisionId" = $1', [supIdToUse]);
      if (existingScore.length === 0) {
        await ds.query(
          `INSERT INTO supervision_scores (id, "supervisionId", "totalScore", "maxScore", percentage, category, "categoryColor", "calculatedAt")
           VALUES (gen_random_uuid(), $1, $2, 100, $2, $3, $4, NOW())`,
          [supIdToUse, s.score, s.cat, s.color],
        );
      } else {
        await ds.query(
          `UPDATE supervision_scores 
           SET "totalScore" = $1, percentage = $1, category = $2, "categoryColor" = $3, "calculatedAt" = NOW()
           WHERE "supervisionId" = $4`,
          [s.score, s.cat, s.color, supIdToUse],
        );
      }
    }
  }

  // 4. Exam 1 (PJOK Kelas 7A)
  const examId = '77777777-0001-4000-8000-000000000001';
  const existingExam = await ds.query('SELECT id FROM exams WHERE id = $1', [examId]);
  if (existingExam.length === 0) {
    await ds.query(
      `INSERT INTO exams (id, title, description, class_level, date, start_time, end_time, duration_minutes, token, status, is_active, subject_id, created_by_id, academic_year_id, course_id, session_id, late_submission_allowed_minutes, score_published, created_at, updated_at)
       VALUES ($1, $2, $3, '7', '2026-09-07', '08:30:00', '09:00:00', 30, 'SPX01', 'PUBLISHED', true, $4, $5, $6, $7, $8, 1440, false, NOW(), NOW())`,
      [
        examId,
        'Kuis Pemahaman: Konsep Kebugaran Jasmani',
        'Kuis pilihan ganda untuk mengukur pemahaman teori kebugaran jasmani.',
        SUBJECT_IDS.PJOK_7,
        TEACHER_IDS.DODI_PJOK_7,
        AY_ID,
        course7AId,
        SESSION_1_PJOK_7A_ID,
      ],
    );
  }

  // Exam 1 Questions
  const questions1 = [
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

  const q1Existing = await ds.query('SELECT id FROM exam_questions WHERE exam_id = $1', [examId]);
  if (q1Existing.length === 0) {
    for (let qIdx = 0; qIdx < questions1.length; qIdx++) {
      const q = questions1[qIdx];
      await ds.query(
        `INSERT INTO exam_questions (id, type, text, options, correct_answer, weight, "order", exam_id, created_at, updated_at)
         VALUES (gen_random_uuid(), 'multiple_choice', $1, $2::jsonb, $3, 50, $4, $5, NOW(), NOW())`,
        [q.text, q.options, q.correct_answer, qIdx + 1, examId],
      );
    }
  }

  // 5. Exam 2 (Matematika Kelas 7A)
  const exam2Id = '77777777-0002-4000-8000-000000000002';
  const existingExam2 = await ds.query('SELECT id FROM exams WHERE id = $1', [exam2Id]);
  if (existingExam2.length === 0) {
    await ds.query(
      `INSERT INTO exams (id, title, description, class_level, date, start_time, end_time, duration_minutes, token, status, is_active, subject_id, created_by_id, academic_year_id, course_id, late_submission_allowed_minutes, score_published, created_at, updated_at)
       VALUES ($1, $2, $3, '7', '2026-09-08', '07:30:00', '09:00:00', 60, 'MAT7A', 'PUBLISHED', true, $4, $5, $6, $7, 1440, false, NOW(), NOW())`,
      [
        exam2Id,
        'Asesmen Tengah Semester: Bentuk Aljabar & PLSV',
        'Asesmen pemahaman operasi aljabar dan persamaan linear satu variabel.',
        SUBJECT_IDS.MAT_7,
        TEACHER_IDS.EKA_MAT_7,
        AY_ID,
        courseMat7AId,
      ],
    );

    const questions2 = [
      {
        text: 'Bentuk paling sederhana dari ekspresi 3x + 5y - 2x + y adalah...',
        options: JSON.stringify([
          { id: 'a', text: 'x + 6y' },
          { id: 'b', text: '5x + 6y' },
          { id: 'c', text: 'x + 4y' },
          { id: 'd', text: '5x + 4y' },
        ]),
        correct_answer: 'a',
      },
      {
        text: 'Penyelesaian dari persamaan linear 2x + 4 = 10 adalah...',
        options: JSON.stringify([
          { id: 'a', text: 'x = 2' },
          { id: 'b', text: 'x = 3' },
          { id: 'c', text: 'x = 4' },
          { id: 'd', text: 'x = 5' },
        ]),
        correct_answer: 'b',
      },
      {
        text: 'Koefisien x dari bentuk aljabar 5x^2 - 7x + 9 adalah...',
        options: JSON.stringify([
          { id: 'a', text: '5' },
          { id: 'b', text: '-7' },
          { id: 'c', text: '7' },
          { id: 'd', text: '9' },
        ]),
        correct_answer: 'b',
      },
    ];

    for (let qIdx = 0; qIdx < questions2.length; qIdx++) {
      const q = questions2[qIdx];
      await ds.query(
        `INSERT INTO exam_questions (id, type, text, options, correct_answer, weight, "order", exam_id, created_at, updated_at)
         VALUES (gen_random_uuid(), 'multiple_choice', $1, $2::jsonb, $3, 33.33, $4, $5, NOW(), NOW())`,
        [q.text, q.options, q.correct_answer, qIdx + 1, exam2Id],
      );
    }
  }

  // 6. Seed Realistic Exam Sessions & Responses for Exam 1 & Exam 2
  const examList = [
    { id: examId, passCut: 12, ongoingCut: 20 },
    { id: exam2Id, passCut: 10, ongoingCut: 18 },
  ];

  for (const ex of examList) {
    const qList = await ds.query('SELECT id, correct_answer, weight FROM exam_questions WHERE exam_id = $1 ORDER BY "order" ASC', [ex.id]);

    for (let i = 0; i < STUDENTS_7A.length; i++) {
      const student = STUDENTS_7A[i];
      let status: string;
      let startedAt: string | null = null;
      let submittedAt: string | null = null;
      let finalScore: number | null = null;

      if (i < ex.passCut) {
        status = 'completed';
        startedAt = '2026-09-07 08:31:00';
        submittedAt = '2026-09-07 08:52:00';
        finalScore = i % 3 === 0 ? 100 : 75;
      } else if (i < ex.ongoingCut) {
        status = 'ongoing';
        startedAt = '2026-09-07 08:35:00';
        submittedAt = null;
        finalScore = null;
      } else {
        status = 'not_started';
        startedAt = null;
        submittedAt = null;
        finalScore = null;
      }

      const existingSess = await ds.query(
        'SELECT id FROM exam_sessions WHERE exam_id = $1 AND student_id = $2',
        [ex.id, student.id],
      );

      let sessId: string;
      if (existingSess.length === 0) {
        const [res] = await ds.query(
          `INSERT INTO exam_sessions (id, exam_id, student_id, status, started_at, submitted_at, final_score, is_late_submission, created_at, updated_at)
           VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, false, NOW(), NOW())
           RETURNING id`,
          [ex.id, student.id, status, startedAt, submittedAt, finalScore],
        );
        sessId = res.id;
      } else {
        sessId = existingSess[0].id;
        await ds.query(
          `UPDATE exam_sessions 
           SET status = $1, started_at = $2, submitted_at = $3, final_score = $4, updated_at = NOW()
           WHERE id = $5`,
          [status, startedAt, submittedAt, finalScore, sessId],
        );
      }

      // Populate responses for completed and ongoing sessions
      if (status === 'completed' && qList.length > 0) {
        for (const q of qList) {
          const isCorrect = finalScore === 100 ? true : false;
          const answer = isCorrect ? q.correct_answer : (q.correct_answer === 'a' ? 'b' : 'a');
          const score = isCorrect ? Number(q.weight) : 0;

          await ds.query(
            `INSERT INTO exam_responses (id, session_id, question_id, answer, is_correct, score, created_at, updated_at)
             VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
             ON CONFLICT (session_id, question_id) 
             DO UPDATE SET answer = $3, is_correct = $4, score = $5, updated_at = NOW()`,
            [sessId, q.id, answer, isCorrect, score],
          );
        }
      } else if (status === 'ongoing' && qList.length > 0) {
        // First question answered, second question pending
        const qFirst = qList[0];
        await ds.query(
          `INSERT INTO exam_responses (id, session_id, question_id, answer, is_correct, score, created_at, updated_at)
           VALUES (gen_random_uuid(), $1, $2, $3, true, $4, NOW(), NOW())
           ON CONFLICT (session_id, question_id) 
           DO UPDATE SET answer = $3, is_correct = true, score = $4, updated_at = NOW()`,
          [sessId, qFirst.id, qFirst.correct_answer, Number(qFirst.weight)],
        );
      }
    }
  }
}

