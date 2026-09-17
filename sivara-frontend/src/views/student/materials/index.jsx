import { useState, useEffect, useMemo } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// assets
import {
  IconSearch,
  IconCheck,
  IconClockPlay
} from '@tabler/icons-react';

import { BookIllustration } from 'ui-component/illustrations/MetricIllustrations';
import useAuth from 'hooks/useAuth';

// student mobile components
import MaterialCard from '../components/MaterialCard';
import MaterialDetailModal from '../components/MaterialDetailModal';

// API
import {
  getAllMaterialsApi,
  toggleMaterialCompletionApi,
  getStudentMaterialProgressApi,
  updateMaterialProgressApi
} from 'api/materials';
import { getMyCoursesApi } from 'api/courses';

export default function StudentMaterials() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Per-student persistent learning progress key
  const progressStorageKey = useMemo(() => {
    return `sivara_student_mat_progress_${user?.id || 'guest'}`;
  }, [user?.id]);

  // Student progress state: { [materialId]: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' }
  const [studentProgress, setStudentProgress] = useState(() => {
    try {
      const saved = localStorage.getItem(`sivara_student_mat_progress_${user?.id || 'guest'}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'uncompleted' | 'in_progress' | 'completed' | 'video' | 'pdf'

  // Selected Material for Bottom Sheet
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // Snackbar Toast
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        // Fetch enrolled courses, all materials, and student DB progress in parallel
        const [coursesRes, materialsRes, progressRes] = await Promise.allSettled([
          getMyCoursesApi(),
          getAllMaterialsApi(),
          getStudentMaterialProgressApi()
        ]);

        if (!isMounted) return;

        // 1. Process Enrolled Courses
        let courseList = [];
        if (coursesRes.status === 'fulfilled') {
          const res = coursesRes.value;
          courseList = Array.isArray(res) ? res : res?.data || [];
          setCourses(courseList);
        }

        // Student's valid subjects and courses
        const enrolledSubjectIds = new Set(
          courseList.map((c) => c.subject_id || c.subject?.id).filter(Boolean)
        );
        const enrolledCourseIds = new Set(
          courseList.map((c) => c.id).filter(Boolean)
        );

        // Derive student grade level (e.g. "Kelas 9B" -> "9", "9A" -> "9", "Kelas 7A" -> "7")
        const classNameStr = String(user?.className || user?.class?.name || (courseList[0]?.class?.name || ''));
        const gradeMatch = classNameStr.match(/\b([7-9]|1[0-2])\b/);
        const studentGrade = gradeMatch ? gradeMatch[1] : null;

        // 2. Process Materials
        let rawMaterials = [];
        if (materialsRes.status === 'fulfilled') {
          const res = materialsRes.value;
          rawMaterials = Array.isArray(res) ? res : res?.data || [];
        }

        // Scope materials strictly to student's grade level and enrolled courses
        const scopedMaterials = rawMaterials.filter((m) => {
          // If student has active enrolled subjects, strictly filter by enrolled subjects/courses
          if (enrolledSubjectIds.size > 0) {
            const matchesSubject = m.subject_id && enrolledSubjectIds.has(m.subject_id);
            const matchesCourse = m.course_id && enrolledCourseIds.has(m.course_id);
            if (matchesSubject || matchesCourse) return true;
          }

          // Strict grade filter if grade level is known
          if (studentGrade) {
            const subjectName = (m.subject?.name || '').toLowerCase();
            const materialTitle = (m.title || '').toLowerCase();

            // Exclude if it mentions another grade explicitly
            const otherGrades = ['7', '8', '9', '10', '11', '12'].filter((g) => g !== studentGrade);
            const isForOtherGrade = otherGrades.some(
              (g) =>
                subjectName.includes(`kelas ${g}`) ||
                subjectName.includes(`kelas ${toRoman(g)}`) ||
                materialTitle.includes(`kelas ${g}`) ||
                materialTitle.includes(`kelas ${toRoman(g)}`)
            );
            if (isForOtherGrade) return false;

            // Include if it specifically mentions student's grade or has matching subject
            const isForCurrentGrade =
              subjectName.includes(`kelas ${studentGrade}`) ||
              subjectName.includes(`kelas ${toRoman(studentGrade)}`) ||
              materialTitle.includes(`kelas ${studentGrade}`) ||
              materialTitle.includes(`kelas ${toRoman(studentGrade)}`);

            if (isForCurrentGrade) return true;
          }

          // If no courses and no grade, default only show if enrolledSubjectIds is empty
          return enrolledSubjectIds.size === 0;
        });

        // Load personal student progress from database (with localStorage fallback)
        let savedProgress = {};
        try {
          const raw = localStorage.getItem(`sivara_student_mat_progress_${user?.id || 'guest'}`);
          if (raw) savedProgress = JSON.parse(raw);
        } catch {
          savedProgress = {};
        }

        let dbProgress = {};
        if (progressRes.status === 'fulfilled' && progressRes.value) {
          dbProgress = progressRes.value?.data || progressRes.value || {};
        }

        // Merge: DB is authoritative, local cache fills offline gaps
        const mergedProgress = { ...savedProgress, ...dbProgress };
        try {
          localStorage.setItem(progressStorageKey, JSON.stringify(mergedProgress));
        } catch {
          // ignore
        }
        setStudentProgress(mergedProgress);

        // Map materials into clean UI-compatible structure
        const mapped = scopedMaterials.map((m) => {
          const details = Array.isArray(m.materialDetails) ? m.materialDetails : [];
          const primaryDetail = details[0] || null;

          const hasVideo = details.some((d) => d.content_type === 'youtube' || d.youtube_url) || m.fileUrl?.endsWith('.mp4');
          const hasPdf = details.some((d) => d.content_type === 'pdf' || d.file_path?.endsWith('.pdf')) || m.fileUrl?.endsWith('.pdf');
          const hasExternal = details.some((d) => d.content_type === 'external_link' || d.external_url);

          let detectedType = 'pdf';
          let typeLabel = 'E-Book / PDF';
          if (hasVideo) {
            detectedType = 'video';
            typeLabel = 'Video Belajar';
          } else if (hasExternal) {
            detectedType = 'slides';
            typeLabel = 'Tautan Ajar';
          } else if (hasPdf) {
            detectedType = 'pdf';
            typeLabel = 'Dokumen PDF';
          }

          // Main accessible download or view URL
          let mainUrl = '#';
          let fileSizeText = null;
          if (primaryDetail) {
            if (primaryDetail.content_type === 'youtube' || primaryDetail.youtube_url) {
              mainUrl = primaryDetail.youtube_url || (primaryDetail.youtube_video_id ? `https://www.youtube.com/watch?v=${primaryDetail.youtube_video_id}` : '#');
              fileSizeText = 'Video YouTube HD';
            } else if (primaryDetail.content_type === 'external_link' || primaryDetail.external_url) {
              mainUrl = primaryDetail.external_url;
              fileSizeText = 'Modul Kemdikbud';
            } else if (primaryDetail.file_url || primaryDetail.file_path) {
              mainUrl = primaryDetail.file_url || primaryDetail.file_path;
              fileSizeText = primaryDetail.file_size
                ? `${(primaryDetail.file_size / (1024 * 1024)).toFixed(1)} MB`
                : 'Berkas Modul';
            }
          }

          if (!fileSizeText && m.fileSize) {
            fileSizeText = `${(m.fileSize / (1024 * 1024)).toFixed(1)} MB`;
          }

          const teacherName = m.creator?.fullName || m.course?.teacher?.fullName || 'Guru Pengampu';
          const subjectName = m.subject?.name || m.course?.subject?.name || 'Mata Pelajaran';
          const subjectCode = m.subject?.code || m.course?.subject?.code || 'KBM';

          // Personal learning status for this student: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'
          const currentProgress = savedProgress[m.id] || 'NOT_STARTED';

          return {
            id: m.id,
            title: m.title,
            subject: subjectName,
            subjectId: m.subject_id,
            courseId: m.course_id,
            shortCode: subjectCode.replace(/-\d+$/, '').replace(/\d+$/, ''),
            teacher: teacherName,
            teacherAvatar: (teacherName.replace(/^I\s+/i, '') || 'G').charAt(0).toUpperCase(),
            session: m.session ? `Pertemuan ${m.session.sessionNumber}` : (m.course?.name || 'Modul Pembelajaran'),
            type: detectedType,
            typeLabel: typeLabel,
            fileSize: fileSizeText || `${details.length || 1} Media Belajar`,
            pages: details.length > 1 ? `${details.length} Media` : '1 Media',
            fileName: primaryDetail?.title || m.title,
            downloadUrl: mainUrl,
            description: m.description || '',
            materialDetails: details,
            learningStatus: currentProgress,
            isCompleted: currentProgress === 'COMPLETED'
          };
        });

        setMaterials(mapped);
      } catch (err) {
        console.error('Failed to load student materials:', err);
        if (isMounted) {
          setError(err.message || 'Gagal memuat materi belajar.');
          setMaterials([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [user, progressStorageKey]);

  // Unique list of subjects for filtering
  const subjectsFilterList = useMemo(() => {
    const map = new Map();
    materials.forEach((m) => {
      if (m.subjectId && !map.has(m.subjectId)) {
        map.set(m.subjectId, m.subject);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [materials]);

  const completedCount = materials.filter((m) => m.learningStatus === 'COMPLETED').length;
  const inProgressCount = materials.filter((m) => m.learningStatus === 'IN_PROGRESS').length;
  const uncompletedCount = materials.length - completedCount;

  // Filter logic
  const filteredMaterials = useMemo(() => {
    return materials.filter((m) => {
      // 1. Subject Filter
      if (selectedSubjectId !== 'all' && m.subjectId !== selectedSubjectId) {
        return false;
      }

      // 2. Search Query Filter
      const matchesSearch =
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.teacher.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.session && m.session.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // 3. Status & Type Filter
      if (activeFilter === 'all') return true;
      if (activeFilter === 'completed') return m.learningStatus === 'COMPLETED';
      if (activeFilter === 'in_progress') return m.learningStatus === 'IN_PROGRESS';
      if (activeFilter === 'uncompleted') return m.learningStatus !== 'COMPLETED';
      if (activeFilter === 'video') return m.type === 'video';
      if (activeFilter === 'pdf') return m.type === 'pdf';
      if (activeFilter === 'slides') return m.type === 'slides';
      return true;
    });
  }, [materials, selectedSubjectId, searchQuery, activeFilter]);

  // Progress update handler (e.g. triggered when video starts playing)
  const handleProgressUpdate = (materialId, newStatus) => {
    setStudentProgress((prev) => {
      const updated = { ...prev, [materialId]: newStatus };
      try {
        localStorage.setItem(progressStorageKey, JSON.stringify(updated));
      } catch (err) {
        console.warn('Could not save progress to localStorage:', err);
      }
      return updated;
    });

    // Synchronize to Database (ISS-011)
    updateMaterialProgressApi(materialId, newStatus).catch((err) => {
      console.warn('Failed to sync progress to database:', err);
    });

    setMaterials((prev) =>
      prev.map((m) => {
        if (m.id === materialId) {
          return {
            ...m,
            learningStatus: newStatus,
            isCompleted: newStatus === 'COMPLETED'
          };
        }
        return m;
      })
    );

    setSelectedMaterial((prev) =>
      prev && prev.id === materialId
        ? { ...prev, learningStatus: newStatus, isCompleted: newStatus === 'COMPLETED' }
        : prev
    );
  };

  const handleToggleCompleted = async (materialId) => {
    const currentItem = materials.find((m) => m.id === materialId);
    if (!currentItem) return;

    const isCurrentlyDone = currentItem.learningStatus === 'COMPLETED';
    const nextStatus = isCurrentlyDone ? 'IN_PROGRESS' : 'COMPLETED';

    handleProgressUpdate(materialId, nextStatus);

    try {
      await toggleMaterialCompletionApi(materialId);
      setToastMessage(
        nextStatus === 'COMPLETED'
          ? 'Hebat! Materi telah ditandai selesai dipelajari.'
          : 'Status selesai dibatalkan. Materi kembali ke status sedang dipelajari.'
      );
    } catch (err) {
      console.warn('Backend completion toggle failed, preserved local progress:', err);
      setToastMessage(
        nextStatus === 'COMPLETED'
          ? 'Materi ditandai selesai dipelajari.'
          : 'Status belajar diperbarui.'
      );
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* 1. Header Row */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '1.05rem', color: 'grey.900' }}>
            Materi Belajar
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 400 }}>
            {user?.className ? `Kelas ${user.className}` : 'Siswa Sivara'} • Bahan Ajar & Modul KBM
          </Typography>
        </Box>

        <Chip
          icon={<IconCheck size="12px" color="#2e7d32" />}
          label={`${completedCount}/${materials.length} Selesai`}
          size="small"
          sx={{
            bgcolor: 'success.light',
            color: 'success.dark',
            fontWeight: 600,
            fontSize: '0.68rem',
            height: '24px',
            borderRadius: '6px'
          }}
        />
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <Stack spacing={1.75}>
          {/* 2. Search Input */}
          <TextField
            fullWidth
            size="small"
            placeholder="Cari materi, judul, atau pokok bahasan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconSearch size="18px" color="#9e9e9e" />
                  </InputAdornment>
                )
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '14px',
                bgcolor: 'background.paper',
                fontSize: '0.85rem'
              }
            }}
          />

          {/* 3. Subject Selector Tabs (if more than 1 subject exists) */}
          {subjectsFilterList.length > 1 && (
            <Box
              sx={{
                display: 'flex',
                overflowX: 'auto',
                gap: 1,
                py: 0.25,
                px: 0.25,
                flexWrap: 'nowrap',
                WebkitOverflowScrolling: 'touch',
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              <Chip
                label="Semua Mapel"
                onClick={() => setSelectedSubjectId('all')}
                sx={{
                  flexShrink: 0,
                  fontWeight: selectedSubjectId === 'all' ? 600 : 400,
                  fontSize: '0.74rem',
                  bgcolor: selectedSubjectId === 'all' ? 'primary.main' : 'background.paper',
                  color: selectedSubjectId === 'all' ? '#ffffff' : 'grey.700',
                  border: '1px solid',
                  borderColor: selectedSubjectId === 'all' ? 'primary.main' : 'grey.200',
                  borderRadius: '10px',
                  height: '30px',
                  px: 0.5,
                  cursor: 'pointer'
                }}
              />
              {subjectsFilterList.map((sub) => (
                <Chip
                  key={sub.id}
                  label={sub.name}
                  onClick={() => setSelectedSubjectId(sub.id)}
                  sx={{
                    flexShrink: 0,
                    fontWeight: selectedSubjectId === sub.id ? 600 : 400,
                    fontSize: '0.74rem',
                    bgcolor: selectedSubjectId === sub.id ? 'primary.main' : 'background.paper',
                    color: selectedSubjectId === sub.id ? '#ffffff' : 'grey.700',
                    border: '1px solid',
                    borderColor: selectedSubjectId === sub.id ? 'primary.main' : 'grey.200',
                    borderRadius: '10px',
                    height: '30px',
                    px: 0.5,
                    cursor: 'pointer'
                  }}
                />
              ))}
            </Box>
          )}

          {/* 4. Format & Status Filter Category Pills */}
          <Box
            sx={{
              display: 'flex',
              overflowX: 'auto',
              gap: 1,
              py: 0.25,
              px: 0.25,
              flexWrap: 'nowrap',
              WebkitOverflowScrolling: 'touch',
              '&::-webkit-scrollbar': { display: 'none' },
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            }}
          >
            {[
              { key: 'all', label: `Semua (${materials.length})` },
              { key: 'in_progress', label: `Sedang Ditonton (${inProgressCount})` },
              { key: 'uncompleted', label: `Belum Selesai (${uncompletedCount})` },
              { key: 'completed', label: `Selesai (${completedCount})` },
              { key: 'video', label: 'Video Belajar' },
              { key: 'pdf', label: 'E-Book / PDF' },
              { key: 'slides', label: 'Tautan Ajar' }
            ].map((cat) => (
              <Chip
                key={cat.key}
                label={cat.label}
                onClick={() => setActiveFilter(cat.key)}
                sx={{
                  flexShrink: 0,
                  fontWeight: activeFilter === cat.key ? 600 : 400,
                  fontSize: '0.74rem',
                  bgcolor: activeFilter === cat.key ? 'grey.800' : 'grey.100',
                  color: activeFilter === cat.key ? '#ffffff' : 'grey.700',
                  borderRadius: '10px',
                  height: '30px',
                  px: 0.75,
                  cursor: 'pointer',
                  transition: 'all 0.16s ease',
                  '&:hover': {
                    bgcolor: activeFilter === cat.key ? 'grey.900' : 'grey.200'
                  }
                }}
              />
            ))}
          </Box>

          {/* 5. Materials Cards Stream or Empty State */}
          {filteredMaterials.length === 0 ? (
            <Card
              elevation={0}
              sx={{
                p: 3.5,
                textAlign: 'center',
                borderRadius: '20px',
                bgcolor: 'grey.50',
                border: '1.5px dashed',
                borderColor: 'grey.300',
                mt: 1
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1.5
                }}
              >
                <BookIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />
              </Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.92rem', mb: 0.5 }}>
                Materi Tidak Ditemukan
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', maxWidth: 280, mx: 'auto', lineHeight: 1.5 }}>
                Tidak ada materi yang sesuai dengan kriteria pencarian atau filter yang dipilih.
              </Typography>
            </Card>
          ) : (
            <Stack spacing={1.5}>
              {filteredMaterials.map((material) => (
                <MaterialCard
                  key={material.id}
                  material={material}
                  onClick={() => setSelectedMaterial(material)}
                />
              ))}
            </Stack>
          )}
        </Stack>
      )}

      {/* 6. Material Detail Bottom Sheet with In-App YouTube Player & Status Tracking */}
      <MaterialDetailModal
        open={Boolean(selectedMaterial)}
        material={selectedMaterial}
        onClose={() => setSelectedMaterial(null)}
        onToggleCompleted={handleToggleCompleted}
        onProgressUpdate={handleProgressUpdate}
      />

      {/* 7. Feedback Toast */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 80, sm: 24 } }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity="success"
          variant="filled"
          sx={{ width: '100%', borderRadius: '12px', fontWeight: 600 }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function toRoman(numStr) {
  switch (String(numStr)) {
    case '7':
      return 'vii';
    case '8':
      return 'viii';
    case '9':
      return 'ix';
    case '10':
      return 'x';
    case '11':
      return 'xi';
    case '12':
      return 'xii';
    default:
      return '';
  }
}
