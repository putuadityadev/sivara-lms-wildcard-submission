import { DataSource } from 'typeorm';
import { config } from 'dotenv';
config();

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5434'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'root',
  database: 'sivara_tenant_spensixkita',
  synchronize: false,
});

async function audit() {
  await ds.initialize();
  console.log('=== DATABASE ROW COUNTS ===');
  const tables = [
    'academic_years', 'classes', 'subjects', 'users', 'teacher_profiles', 'student_profiles',
    'class_enrollments', 'courses', 'course_schedules', 'course_sessions', 'attendances',
    'materials', 'material_details', 'assignments', 'assignment_submissions',
    'lesson_plans', 'supervision_templates', 'supervisions', 'supervision_scores', 'supervision_responses',
    'exams', 'exam_questions', 'exam_sessions', 'exam_responses'
  ];

  const counts: Record<string, number> = {};
  for (const t of tables) {
    const [{ count }] = await ds.query(`SELECT count(*)::int as count FROM ${t}`);
    counts[t] = count;
  }
  console.log(JSON.stringify(counts, null, 2));

  console.log('\n=== USERS SUMMARY ===');
  const users = await ds.query(`
    SELECT role, count(*)::int as total,
           count(CASE WHEN is_active = true THEN 1 END)::int as active
    FROM users GROUP BY role
  `);
  console.table(users);

  console.log('\n=== SUPERVISIONS WITH COURSE & SCORES ===');
  const supsWithScores = await ds.query(`
    SELECT s.id, s.title, s.type, s.status, s.scheduled_date, s.completed_date,
           u.full_name as teacher_name,
           c.name as course_name, sub.name as subject_name, cl.name as class_name,
           sc."totalScore", sc."maxScore", sc.percentage, sc.category
    FROM supervisions s
    LEFT JOIN users u ON u.id = s.teacher_id
    LEFT JOIN courses c ON c.id = s.course_id
    LEFT JOIN subjects sub ON sub.id = c.subject_id
    LEFT JOIN classes cl ON cl.id = c.class_id
    LEFT JOIN supervision_scores sc ON sc."supervisionId" = s.id
    LIMIT 10
  `);
  console.table(supsWithScores);

  console.log('\n=== EXAMS WITH COURSE, QUESTIONS, SESSIONS ===');
  const examsDetailed = await ds.query(`
    SELECT e.id, e.title, e.status, e.date, e.start_time, e.end_time, e.token,
           c.name as course_name, sub.name as subject_name,
           (SELECT count(*)::int FROM exam_questions eq WHERE eq.exam_id = e.id) as question_count,
           (SELECT count(*)::int FROM exam_sessions es WHERE es.exam_id = e.id) as session_count
    FROM exams e
    LEFT JOIN courses c ON c.id = e.course_id
    LEFT JOIN subjects sub ON sub.id = e.subject_id
  `);
  console.table(examsDetailed);

  console.log('\n=== EXAM SESSIONS WITH STUDENTS ===');
  const examSessionsDetailed = await ds.query(`
    SELECT es.id, es.exam_id, u.full_name as student_name, u.id_number as nis,
           es.status, es.final_score, es.started_at, es.submitted_at
    FROM exam_sessions es
    LEFT JOIN users u ON u.id = es.student_id
  `);
  console.table(examSessionsDetailed);

  console.log('\n=== COURSE SESSIONS DISTRIBUTION ===');
  const sessDist = await ds.query(`
    SELECT c.name as course_name, count(DISTINCT cs.id)::int as total_sessions,
           count(DISTINCT CASE WHEN cs.status = 'COMPLETED' THEN cs.id END)::int as completed,
           count(DISTINCT CASE WHEN cs.status = 'IN_PROGRESS' THEN cs.id END)::int as in_progress,
           count(DISTINCT CASE WHEN cs.status = 'PLANNED' THEN cs.id END)::int as planned,
           count(a.id)::int as total_attendances
    FROM courses c
    LEFT JOIN course_sessions cs ON cs.course_id = c.id
    LEFT JOIN attendances a ON a.session_id = cs.id
    GROUP BY c.id, c.name
    HAVING count(cs.id) > 0
    ORDER BY c.name
  `);
  console.table(sessDist);

  await ds.destroy();
}

audit().catch(console.error);
