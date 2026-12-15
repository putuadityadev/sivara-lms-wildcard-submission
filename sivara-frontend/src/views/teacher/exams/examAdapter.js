// ==============================|| SIVARA LMS — TEACHER EXAM ADAPTER ||============================== //

/**
 * Formats date into Indonesian locale string
 * @param {string} dateStr
 * @returns {string}
 */
export function formatIndonesianDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return String(dateStr);
  }
}

/**
 * Adapts backend Exam entity to the UI format expected by teacher exam views
 * @param {object} raw - Backend exam record
 * @returns {object} Formatted exam model
 */
export function adaptTeacherExam(raw) {
  if (!raw) return null;

  const rawStatus = (raw.status || 'DRAFT').toUpperCase();
  let status = 'upcoming';
  let statusLabel = 'Mendatang';

  if (rawStatus === 'PUBLISHED' || rawStatus === 'ACTIVE') {
    status = 'active';
    statusLabel = 'Aktif';
  } else if (rawStatus === 'COMPLETED' || rawStatus === 'EXPIRED') {
    status = 'completed';
    statusLabel = 'Selesai';
  }

  const startTimeStr = raw.start_time ? raw.start_time.slice(0, 5) : '';
  const endTimeStr = raw.end_time ? raw.end_time.slice(0, 5) : '';
  const timeRange = startTimeStr && endTimeStr ? `${startTimeStr} - ${endTimeStr} WITA` : startTimeStr ? `${startTimeStr} WITA` : '-';

  const mappedQuestions = (raw.questions || []).map((q, idx) => {
    const rawType = String(q.type || '').toLowerCase();
    const isEssay = rawType.includes('essay');

    const rawOpts = q.options || [];
    const options = rawOpts.map((opt) => (typeof opt === 'object' && opt !== null ? opt.text || '' : opt));

    // Find numeric index of correct answer if provided as 'a', 'b', 'c', 'd'
    let correctAnswerIdx = 0;
    if (typeof q.correct_answer === 'string') {
      const charCode = q.correct_answer.toLowerCase().charCodeAt(0);
      if (charCode >= 97 && charCode <= 102) {
        correctAnswerIdx = charCode - 97;
      }
    } else if (typeof q.correct_answer === 'number') {
      correctAnswerIdx = q.correct_answer;
    }

    // Extract essay rubric from options jsonb or correct_answer
    let rubric = '';
    if (isEssay) {
      if (Array.isArray(rawOpts) && rawOpts[0]?.rubric) {
        rubric = rawOpts[0].rubric;
      } else if (typeof q.correct_answer === 'string') {
        rubric = q.correct_answer;
      }
    }

    return {
      id: q.id || `q-${idx + 1}`,
      number: q.order || idx + 1,
      type: isEssay ? 'essay' : 'multiple_choice',
      text: q.text || 'Pertanyaan Ujian',
      options: isEssay ? [] : options.length > 0 ? options : ['', '', '', ''],
      correctAnswer: correctAnswerIdx,
      rubric,
      points: q.weight || 10
    };
  });

  const hasEssay = mappedQuestions.some((q) => q.type === 'essay');
  const hasMC = mappedQuestions.some((q) => q.type === 'multiple_choice');
  const examTypeDisplay = hasEssay && hasMC ? 'Campuran (PG & Esai)' : hasEssay ? 'Esai / Uraian' : 'Pilihan Ganda';

  return {
    id: raw.id,
    title: raw.title,
    classId: raw.course_id || raw.class_level || '',
    subject: raw.subject?.name || raw.course?.name || 'Mata Pelajaran',
    type: examTypeDisplay,
    date: formatIndonesianDate(raw.date),
    timeRange,
    durationMinutes: raw.duration_minutes || 30,
    totalQuestions: raw.total_questions !== undefined ? raw.total_questions : mappedQuestions.length,
    kkm: raw.kkm || 75,
    status,
    statusLabel,
    token: raw.token || raw.group?.token || '-',
    exam_group_id: raw.exam_group_id || raw.group?.id || null,
    group: raw.group || null,
    instructions: raw.description || 'Pilihlah salah satu jawaban yang paling tepat.',
    submittedCount: raw.submitted_count || 0,
    totalStudents: raw.total_students || raw.course?.class?.current_students || 0,
    avgScore: raw.avg_score || 0,
    highestScore: raw.highest_score || 0,
    lowestScore: raw.lowest_score || 0,
    passedCount: raw.passed_count || 0,
    remedialCount: raw.remedial_count || 0,
    questions: mappedQuestions,
    results: raw.results || [],
    raw
  };
}
