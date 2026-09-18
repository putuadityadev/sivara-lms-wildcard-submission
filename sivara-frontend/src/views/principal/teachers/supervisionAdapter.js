// ==============================|| SIVARA LMS — SUPERVISION ADAPTER ||============================== //

export const SUPERVISION_STATUS_OPTIONS = [
  { value: 'all', label: 'Semua Status' },
  { value: 'completed', label: 'Selesai Supervisi' },
  { value: 'waiting_feedback', label: 'Menunggu Tindak Lanjut' },
  { value: 'scheduled', label: 'Terjadwal' },
  { value: 'draft', label: 'Belum Terjadwal' }
];

/**
 * Maps backend Supervision entity to UI view model
 * @param {object} s - Backend Supervision object
 * @returns {object} Adapted UI model
 */
export function adaptSupervision(s) {
  if (!s) return null;

  const auto = s.autoCheckData || s.auto_check_data || {};
  const rawStatus = (s.status || 'SCHEDULED').toUpperCase();

  let uiStatus = 'draft';
  if (rawStatus === 'COMPLETED') uiStatus = 'completed';
  else if (rawStatus === 'IN_PROGRESS') uiStatus = 'waiting_feedback';
  else if (rawStatus === 'SCHEDULED') uiStatus = 'scheduled';

  const teacherName = s.teacher?.fullName || s.teacher?.name || 'Guru SIVARA';
  const nameParts = teacherName.split(' ').filter(Boolean);
  const initials = nameParts.length >= 2
    ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
    : (nameParts[0]?.slice(0, 2) || 'GR').toUpperCase();

  const subjectName = s.course?.subjectName || s.course?.name || s.title?.split('(')[1]?.split(')')[0] || s.subject || 'Mata Pelajaran';
  const className = s.course?.className || s.course?.name || s.className || 'Kelas';

  let parsedNotes = null;
  if (s.notes) {
    try {
      if (typeof s.notes === 'string' && s.notes.trim().startsWith('{')) {
        parsedNotes = JSON.parse(s.notes);
      } else if (typeof s.notes === 'object') {
        parsedNotes = s.notes;
      }
    } catch {
      // not JSON, keep as raw text
    }
  }

  const planningScore = parsedNotes?.planningScore ?? (auto.has_rpp ? 90 : (s.planningScore || null));
  const observationScore = parsedNotes?.observationScore ?? (uiStatus === 'completed'
    ? (s.observationScore ?? (auto.attendance_percentage ? Math.round(auto.attendance_percentage * 0.9) : 85))
    : null);
  const finalScore = parsedNotes?.finalScore ?? s.finalScore ?? (uiStatus === 'completed' && observationScore != null && planningScore != null
    ? Math.round((planningScore + observationScore) / 2)
    : null);

  let predicate = parsedNotes?.predicate || s.predicate || (uiStatus === 'completed' ? 'Baik' : 'Menunggu Observasi');
  if (!parsedNotes?.predicate && !s.predicate && finalScore != null) {
    if (finalScore >= 90) predicate = 'Sangat Baik';
    else if (finalScore >= 80) predicate = 'Baik';
    else if (finalScore >= 70) predicate = 'Cukup';
    else predicate = 'Perlu Bimbingan';
  }

  const dateStr = s.scheduledDate || s.scheduled_date || s.createdAt;
  const formattedDate = dateStr
    ? (typeof dateStr === 'string' ? dateStr.slice(0, 10) : new Date(dateStr).toISOString().slice(0, 10))
    : '-';

  const scheduleTime = s.scheduledTime || s.scheduled_time || (s.course?.schedule ? `${s.course.schedule.startTime || '07:30'} - ${s.course.schedule.endTime || '09:00'} WITA` : 'Waktu Terjadwal');

  // Real evidence documents (lesson plans / attachments)
  const realDocuments = [];
  if (s.lessonPlan) {
    realDocuments.push({
      id: s.lessonPlan.id || 'doc-lp',
      title: s.lessonPlan.fileName || s.lessonPlan.title || 'Modul_Ajar.pdf',
      type: s.lessonPlan.fileType || 'PDF',
      size: s.lessonPlan.fileSize ? `${(s.lessonPlan.fileSize / (1024 * 1024)).toFixed(1)} MB` : '-',
      uploadDate: s.lessonPlan.createdAt ? new Date(s.lessonPlan.createdAt).toLocaleDateString('id-ID') : formattedDate,
      description: s.lessonPlan.title || 'Modul Ajar Pembelajaran Kurikulum Merdeka',
      downloadUrl: s.lessonPlan.filePath || '#'
    });
  }

  // Real evidence photos from storage bucket (R2/R3)
  const realPhotos = Array.isArray(s.evidence)
    ? s.evidence
        .filter((ev) => ev.evidenceType === 'PHOTO' || ev.evidence_type === 'PHOTO' || ev.type === 'PHOTO' || ev.url?.match(/\.(jpg|jpeg|png|webp|gif)$/i))
        .map((ev, idx) => ({
          id: ev.id || `ev-photo-${idx}`,
          title: ev.description || `Dokumentasi KBM ${idx + 1}`,
          caption: ev.description || 'Dokumentasi pelaksanaan pembelajaran di kelas.',
          src: ev.url,
          phase: ev.phase || 'Observasi Kelas',
          time: ev.createdAt ? new Date(ev.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''
        }))
    : [];

  return {
    id: s.id,
    teacherId: s.teacher?.id || s.teacher_id || '-',
    teacherName,
    nip: s.teacher?.employee_number || s.teacher?.IDNumber || s.teacher?.nip || '-',
    avatar: initials,
    subject: subjectName,
    classId: s.courseId || s.course_id || className.replace('Kelas ', ''),
    className,
    topic: s.title || s.description || s.topic || 'Supervisi Pembelajaran',
    scheduledDate: formattedDate,
    scheduledTime: scheduleTime,
    status: uiStatus,
    planningScore,
    observationScore,
    finalScore,
    predicate,
    aspects: {
      planning: {
        modulAjar: auto.has_rpp ? 'Lengkap & Sesuai CP' : 'Dalam Proses Penyusunan',
        atp: auto.has_rpp ? 'Sesuai Fase Pembelajaran' : 'Belum Terverifikasi',
        kktp: auto.has_rpp ? 'Tersedia dengan Rubrik Asesmen' : 'Belum Ditentukan',
        asesmenDiagnostik: auto.has_assignment ? 'Dilakukan di awal materi' : 'Belum terjadwal',
        ...(parsedNotes?.aspects?.planning || {})
      },
      observation: {
        fokusPerilaku: parsedNotes?.aspects?.observation?.fokusPerilaku || 'Penerapan Pembelajaran Aktif & Pemanfaatan LMS SIVARA',
        apersepsiScore: auto.has_material ? 4 : 3,
        diferensiasiScore: 4,
        interaksiScore: 4,
        refleksiScore: 3,
        catatanFaktual: s.description || (typeof s.notes === 'string' && !parsedNotes ? s.notes : (uiStatus === 'completed' ? 'Pelaksanaan pembelajaran berjalan tertib sesuai rencana pembelajaran.' : 'Observasi belum dilaksanakan.')),
        ...(parsedNotes?.aspects?.observation || {})
      },
      feedback: {
        kekuatan: parsedNotes?.aspects?.feedback?.kekuatan || (uiStatus === 'completed' ? 'Penguasaan materi ajar dan ketertiban administrasi kelas sangat baik.' : '-'),
        areaPengembangan: parsedNotes?.aspects?.feedback?.areaPengembangan || (uiStatus === 'completed' ? 'Optimalisasi waktu refleksi mandiri bagi peserta didik.' : '-'),
        rencanaTindakLanjut: parsedNotes?.aspects?.feedback?.rencanaTindakLanjut || s.followUp || (uiStatus === 'completed' ? 'Pembahasan praktik baik dalam Komunitas Belajar (Kombel) Guru.' : '-'),
        targetPenyelesaian: parsedNotes?.aspects?.feedback?.targetPenyelesaian || formattedDate,
        ...(parsedNotes?.aspects?.feedback || {})
      }
    },
    evidence: {
      documents: realDocuments,
      photos: realPhotos
    },
    raw: s
  };
}

