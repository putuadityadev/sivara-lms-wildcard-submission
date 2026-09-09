// ==============================|| SIVARA LMS — SUPERVISION ADAPTER ||============================== //

import discussionImg from 'assets/images/supervision/kbm_discussion.jpg';
import experimentImg from 'assets/images/supervision/kbm_experiment.jpg';
import presentationImg from 'assets/images/supervision/kbm_presentation.jpg';

/**
 * Maps backend Supervision entity to UI view model
 * @param {object} s - Backend Supervision object
 * @returns {object} Adapted UI model
 */
export function adaptSupervision(s) {
  if (!s) return null;

  const auto = s.autoCheckData || {};
  const rawStatus = (s.status || 'SCHEDULED').toUpperCase();

  let uiStatus = 'draft';
  if (rawStatus === 'COMPLETED') uiStatus = 'completed';
  else if (rawStatus === 'IN_PROGRESS') uiStatus = 'waiting_feedback';
  else if (rawStatus === 'SCHEDULED') uiStatus = 'scheduled';

  const teacherName = s.teacher?.name || s.teacher?.fullName || 'Guru SIVARA';
  const nameParts = teacherName.split(' ').filter(Boolean);
  const initials = nameParts.length >= 2 
    ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
    : (nameParts[0]?.slice(0, 2) || 'GR').toUpperCase();

  const subjectName = s.course?.subjectName || s.course?.name || s.title?.split('(')[1]?.split(')')[0] || 'Mata Pelajaran';
  const className = s.course?.className || 'Kelas 7-A';

  const planningScore = auto.has_rpp ? 92 : 80;
  const observationScore = uiStatus === 'completed'
    ? Math.round(auto.attendance_percentage ? (auto.attendance_percentage * 0.92) : 88)
    : null;
  const finalScore = uiStatus === 'completed' && observationScore != null
    ? Math.round((planningScore + observationScore) / 2)
    : null;

  let predicate = 'Menunggu Observasi';
  if (finalScore != null) {
    if (finalScore >= 90) predicate = 'Sangat Baik';
    else if (finalScore >= 80) predicate = 'Baik';
    else if (finalScore >= 70) predicate = 'Cukup';
    else predicate = 'Perlu Bimbingan';
  }

  const dateStr = s.scheduledDate || s.scheduled_date || '2026-09-08';
  const formattedDate = typeof dateStr === 'string' ? dateStr.slice(0, 10) : new Date(dateStr).toISOString().slice(0, 10);

  return {
    id: s.id,
    teacherId: s.teacher?.id || s.teacher_id || 'tch-01',
    teacherName,
    nip: s.teacher?.employee_number || s.teacher?.nip || '19880415 201201 1 004',
    avatar: initials,
    subject: subjectName,
    classId: className.replace('Kelas ', ''),
    className,
    topic: s.title || s.description || 'Klasifikasi Makhluk Hidup & Interaksi Ekosistem',
    scheduledDate: formattedDate,
    scheduledTime: '08:00 - 09:20 WITA (2 JP)',
    status: uiStatus,
    planningScore,
    observationScore,
    finalScore,
    predicate,
    aspects: {
      planning: {
        modulAjar: auto.has_rpp ? 'Lengkap & Sesuai CP' : 'Dalam Proses Penyusunan',
        atp: 'Sesuai Fase D Kurikulum Merdeka',
        kktp: 'Tersedia dengan Rubrik Asesmen',
        asesmenDiagnostik: auto.has_assignment ? 'Dilakukan di awal materi' : 'Belum terjadwal'
      },
      observation: {
        fokusPerilaku: 'Penerapan Pembelajaran Berdiferensiasi & Integrasi LMS SIVARA',
        apersepsiScore: auto.has_material ? 4 : 3,
        diferensiasiScore: 4,
        interaksiScore: 4,
        refleksiScore: 3,
        catatanFaktual: s.description || 'Guru memanfaatkan fasilitas LMS dan laboratorium secara optimal. Siswa sangat antusias dan interaktif.'
      },
      feedback: {
        kekuatan: `Ketersediaan materi digital terstruktur (${auto.material_count || 3} modul/video) serta presensi kelas tertib (${auto.attendance_percentage || 95}%).`,
        areaPengembangan: 'Alokasi waktu refleksi akhir pembelajaran perlu dimaksimalkan agar siswa dapat menyimpulkan capaian mandiri.',
        rencanaTindakLanjut: 'Berbagi praktik baik inovasi media ajar dalam Komunitas Belajar (Kombel) Guru tingkat sekolah.',
        targetPenyelesaian: '25 September 2026'
      }
    },
    evidence: {
      documents: s.lessonPlan ? [
        {
          id: s.lessonPlan.id || 'doc-lp',
          title: s.lessonPlan.fileName || s.lessonPlan.title || 'Modul_Ajar_KBM.pdf',
          type: 'PDF',
          size: s.lessonPlan.fileSize ? `${(s.lessonPlan.fileSize / (1024 * 1024)).toFixed(1)} MB` : '2.1 MB',
          uploadDate: formattedDate,
          description: s.lessonPlan.title || 'Modul Ajar Pembelajaran Berdiferensiasi Fase D',
          downloadUrl: s.lessonPlan.filePath || '#'
        },
        {
          id: 'doc-auto-02',
          title: 'Alur_Tujuan_Pembelajaran_FaseD.docx',
          type: 'DOCX',
          size: '1.1 MB',
          uploadDate: formattedDate,
          description: 'Pemetaan Capaian Pembelajaran (CP) & Alur Tujuan Pembelajaran',
          downloadUrl: '#'
        }
      ] : [
        {
          id: 'doc-default-01',
          title: 'Modul_Ajar_Digital_Sivara.pdf',
          type: 'PDF',
          size: '2.4 MB',
          uploadDate: formattedDate,
          description: 'Modul Ajar Pembelajaran Kurikulum Merdeka',
          downloadUrl: '#'
        }
      ],
      photos: [
        {
          id: 'photo-01',
          title: 'Apersepsi & Diskusi Kelompok',
          caption: 'Guru mendampingi siswa berdiskusi aktif menggunakan materi LMS.',
          src: discussionImg,
          phase: 'Kegiatan Inti',
          time: '08:15 WITA'
        },
        {
          id: 'photo-02',
          title: 'Eksperimen & Praktik Mandiri',
          caption: 'Siswa mempraktikkan materi ajar secara kolaboratif.',
          src: experimentImg,
          phase: 'Eksplorasi',
          time: '08:45 WITA'
        },
        {
          id: 'photo-03',
          title: 'Presentasi & Refleksi Kelas',
          caption: 'Perwakilan kelompok mempresentasikan hasil belajar.',
          src: presentationImg,
          phase: 'Penutup & Refleksi',
          time: '09:10 WITA'
        }
      ]
    },
    raw: s
  };
}
