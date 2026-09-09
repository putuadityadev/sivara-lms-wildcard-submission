// ==============================|| SIVARA LMS — TEACHER EXAM ADAPTER ||============================== //

/**
 * Formats date into Indonesian locale string
 * @param {string} dateStr 
 * @returns {string}
 */
function formatIndonesianDate(dateStr) {
  if (!dateStr) return 'Senin, 07 September 2026';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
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

  const startTimeStr = raw.start_time ? raw.start_time.slice(0, 5) : '08:30';
  const endTimeStr = raw.end_time ? raw.end_time.slice(0, 5) : '09:00';

  const mappedQuestions = (raw.questions || []).map((q, idx) => {
    // Determine options array
    const rawOpts = q.options || [];
    const options = rawOpts.map((opt) => (typeof opt === 'object' ? opt.text : opt));
    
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

    return {
      id: q.id || `q-${idx + 1}`,
      number: q.order || idx + 1,
      text: q.text || 'Pertanyaan Ujian',
      options: options.length > 0 ? options : ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'],
      correctAnswer: correctAnswerIdx,
      points: q.weight || 10
    };
  });

  return {
    id: raw.id,
    title: raw.title,
    classId: raw.course_id || raw.class_level || '',
    subject: raw.subject?.name || raw.course?.name || 'Mata Pelajaran',
    type: 'Pilihan Ganda',
    date: formatIndonesianDate(raw.date),
    timeRange: `${startTimeStr} - ${endTimeStr} WITA`,
    durationMinutes: raw.duration_minutes || 30,
    totalQuestions: mappedQuestions.length,
    kkm: 75,
    status,
    statusLabel,
    token: raw.token || 'SPX01',
    instructions: raw.description || 'Pilihlah salah satu jawaban yang paling tepat.',
    submittedCount: 0,
    totalStudents: raw.course?.class?.current_students || 32,
    avgScore: 0,
    highestScore: 0,
    lowestScore: 0,
    passedCount: 0,
    remedialCount: 0,
    questions: mappedQuestions,
    results: [],
    raw
  };
}
