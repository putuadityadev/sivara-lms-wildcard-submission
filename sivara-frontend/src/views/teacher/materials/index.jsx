// ==============================|| MATERIALS PAGE (PENGELOLAAN MATERI AJAR) ||============================== //

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// project imports
import ActiveClassBanner from 'ui-component/cards/ActiveClassBanner';
import Modal from 'ui-component/extended/Modal';
import ClassGrid from 'ui-component/cards/ClassGrid';
import useConfig from 'hooks/useConfig';

// shared tab component
import { formatCourseScheduleTime, isCourseScheduledToday } from 'utils/courseScheduleUtils';
import MaterialsTab from './MaterialsTab';
import EmptyState from 'ui-component/cards/EmptyState';
import { getErrorMessage } from 'utils/errorMessage';

// API Services
import { getMyCoursesApi, getCourseSessionsApi } from 'api/courses';
import {
  getMaterialsByCourseApi,
  createMaterialApi,
  updateMaterialApi,
  deleteMaterialApi,
  linkMaterialToSessionApi,
  uploadMaterialPdfApi,
  createMaterialDetailApi
} from 'api/materials';

// Helper: Format Date
function formatIndoDate(dateStr) {
  if (!dateStr) return 'Hari ini';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

export default function MaterialsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams, setSearchParams] = useSearchParams();
  const classParam = searchParams.get('class');

  // Master Courses State
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Selected Course
  const [selectedClassId, setSelectedClassId] = useState(classParam || '');
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);

  // Sessions and Materials for active course
  const [sessions, setSessions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loadingMaterials, setLoadingMaterials] = useState(true);

  // Toast State
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  // ---------------------------------------------------------------------------
  // 1. Fetch Teacher Courses
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let isMounted = true;
    async function loadCourses() {
      setLoadingCourses(true);
      try {
        const response = await getMyCoursesApi();
        if (!isMounted) return;
        if (Array.isArray(response) && response.length > 0) {
          const transformed = response.map((c) => ({
            ...c,
            id: c.id,
            name: c.name,
            subject: c.subject?.name || 'PJOK',
            subject_id: c.subject_id || c.subject?.id,
            time: formatCourseScheduleTime(c.schedules, c.schedule),
            hasScheduleToday: isCourseScheduledToday(c.schedules, c.schedule),
            class_id: c.class_id,
            academic_year_id: c.academic_year_id,
            schedules: c.schedules,
            room: c.room
          }));
          setCourses(transformed);

          const target = transformed.find((cls) => cls.id === classParam) || transformed[0];
          setSelectedClassId(target.id);
          loadClassSessionsAndMaterials(target.id);
        }
      } catch (err) {
        console.warn('Using fallback courses in MaterialsPage:', err);
      } finally {
        if (isMounted) setLoadingCourses(false);
      }
    }

    loadCourses();
    return () => {
      isMounted = false;
    };
  }, [classParam]);

  // Current active class object
  const currentClass = useMemo(() => {
    return courses.find((c) => c.id === selectedClassId) || courses[0] || null;
  }, [courses, selectedClassId]);

  // ---------------------------------------------------------------------------
  // 2. Fetch Sessions and Materials for Selected Course
  // ---------------------------------------------------------------------------
  const loadClassSessionsAndMaterials = useCallback(async (courseId) => {
    if (!courseId) return;
    setLoadingMaterials(true);
    try {
      const [sessionsRes, materialsRes] = await Promise.allSettled([
        getCourseSessionsApi(courseId),
        getMaterialsByCourseApi(courseId)
      ]);

      // 1. Process sessions
      let transformedSessions = [];
      const matSessionMap = {};

      if (sessionsRes.status === 'fulfilled') {
        const rawSessions = Array.isArray(sessionsRes.value) ? sessionsRes.value : (sessionsRes.value?.data || []);
        transformedSessions = rawSessions.map((s, idx) => {
          const num = s.sessionNumber ?? s.session_number ?? s.number ?? (idx + 1);
          return {
            id: s.id,
            number: num,
            sessionNumber: num,
            title: s.topic || s.title || `Pertemuan Ke-${num}`,
            topic: s.topic,
            date: s.date,
            materials: s.materials || []
          };
        });

        // Build session-to-material lookup map from real session materials
        transformedSessions.forEach((s) => {
          (s.materials || []).forEach((sm) => {
            const mId = sm.materialId || sm.id;
            if (mId) {
              matSessionMap[mId] = s.id;
            }
          });
        });
      }
      setSessions(transformedSessions);

      // 2. Process materials
      let transformedMats = [];
      if (materialsRes.status === 'fulfilled') {
        const rawMaterials = Array.isArray(materialsRes.value) ? materialsRes.value : (materialsRes.value?.data || []);
        transformedMats = rawMaterials.map((mat) => {
          const detail = mat.materialDetails?.[0];
          const rawType = detail?.content_type || mat.type || 'pdf';
          const isYt = rawType === 'youtube' || Boolean(detail?.youtube_url);
          const isLink = rawType === 'external_link';
          const displayType = isYt ? 'YOUTUBE' : isLink ? 'EXTERNAL_LINK' : 'PDF';

          let formattedSize = '-';
          if (detail?.file_size) {
            formattedSize = `${(detail.file_size / (1024 * 1024)).toFixed(1)} MB`;
          } else if (isYt) {
            formattedSize = 'Video YouTube';
          } else if (isLink) {
            formattedSize = 'Tautan Eksternal';
          } else if (detail?.file_path) {
            formattedSize = 'Dokumen';
          }

          const fileUrl = detail?.file_url || (detail?.id ? `/api/material-details/${detail.id}/download` : '') || detail?.file_path || detail?.external_url || detail?.youtube_url || '';
          const url = detail?.youtube_url || detail?.external_url || fileUrl || '#';
          const resolvedSessionId = matSessionMap[mat.id] || mat.sessionId || mat.session_id || (mat.sessionMaterials?.[0]?.session_id) || null;

          return {
            id: mat.id,
            detailId: detail?.id,
            title: mat.title,
            description: mat.description || detail?.description || '',
            type: displayType,
            rawType: rawType,
            size: formattedSize,
            uploadedAt: formatIndoDate(mat.created_at),
            url: url,
            fileUrl: fileUrl,
            externalUrl: detail?.external_url || null,
            youtubeUrl: detail?.youtube_url || null,
            sessionId: resolvedSessionId,
            sessionNumber: mat.sessionNumber || mat.session?.sessionNumber || null,
            views: mat.views_count || mat.viewsCount || 0,
            downloads: mat.downloads_count || mat.downloadsCount || 0,
            viewsCount: mat.views_count || mat.viewsCount || 0,
            downloadsCount: mat.downloads_count || mat.downloadsCount || 0,
            subject_id: mat.subject_id,
            course_id: mat.course_id,
            materialDetails: mat.materialDetails || []
          };
        });
      }
      setMaterials(transformedMats);
    } catch (err) {
      console.warn('Error loading materials/sessions:', err);
      setMaterials([]);
      setSessions([]);
    } finally {
      setLoadingMaterials(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      loadClassSessionsAndMaterials(selectedClassId);
    }
  }, [selectedClassId, loadClassSessionsAndMaterials]);

  // Handle Class Switch
  const handleSelectClass = (cls) => {
    setSelectedClassId(cls.id);
    setSearchParams({ class: cls.id });
    setIsClassModalOpen(false);
    showToast(`Beralih ke kelas ${cls.name}`, 'info');
  };

  // Real Save Material: Create or Update via API
  const handleSaveMaterial = async (savedData, targetSessionId, isEdit) => {
    try {
      if (isEdit) {
        await updateMaterialApi(savedData.id, {
          title: savedData.title,
          description: savedData.description
        });
        if (targetSessionId) {
          try {
            await linkMaterialToSessionApi(targetSessionId, savedData.id, selectedClassId);
          } catch (linkErr) {
            console.warn('Link material to session warning on edit:', linkErr);
          }
        }
        showToast(`Materi "${savedData.title}" berhasil diperbarui!`, 'success');
      } else {
        const subjectId = currentClass?.subject_id || currentClass?.subject?.id;
        if (!subjectId) {
          throw new Error('Mata pelajaran kelas tidak valid atau belum diatur.');
        }

        const newMat = await createMaterialApi({
          title: savedData.title,
          description: savedData.description,
          subject_id: subjectId,
          course_id: currentClass.id,
          status: 'INCOMPLETE'
        });

        if (newMat?.id) {
          // If file was uploaded (PDF)
          if (savedData.rawFile) {
            try {
              const formData = new FormData();
              formData.append('file', savedData.rawFile);
              formData.append('material_id', newMat.id);
              formData.append('title', savedData.title);
              formData.append('description', savedData.description || '');
              formData.append('order_index', '0');
              await uploadMaterialPdfApi(formData);
            } catch (upErr) {
              console.warn('PDF upload warning:', upErr);
            }
          } else if (savedData.externalUrl) {
            // If URL or YouTube link was provided
            try {
              const isYoutube = savedData.type === 'video' || savedData.externalUrl.includes('youtube.com') || savedData.externalUrl.includes('youtu.be');
              await createMaterialDetailApi({
                material_id: newMat.id,
                content_type: isYoutube ? 'youtube' : 'external_link',
                title: savedData.title,
                description: savedData.description || '',
                external_url: savedData.externalUrl,
                youtube_url: isYoutube ? savedData.externalUrl : undefined,
                order_index: 0
              });
            } catch (detErr) {
              console.warn('Material detail creation warning:', detErr);
            }
          }

          if (targetSessionId) {
            try {
              await linkMaterialToSessionApi(targetSessionId, newMat.id, selectedClassId);
            } catch (linkErr) {
              console.warn('Link material to session warning:', linkErr);
            }
          }
        }
        showToast(`Materi "${savedData.title}" berhasil diunggah!`, 'success');
      }

      // Refresh materials
      await loadClassSessionsAndMaterials(currentClass.id);
    } catch (err) {
      console.error('Error saving material:', err);
      showToast(getErrorMessage(err, 'Gagal menyimpan materi ke server.'), 'error');
    }
  };

  // Real Delete Material: Delete via API
  const handleDeleteMaterial = async (material) => {
    try {
      await deleteMaterialApi(material.id);
      showToast(`Materi "${material.title}" berhasil dihapus.`, 'info');
      await loadClassSessionsAndMaterials(currentClass.id);
    } catch (err) {
      console.error('Error deleting material:', err);
      showToast(getErrorMessage(err, 'Gagal menghapus materi.'), 'error');
    }
  };

  // Compound classData object expected by MaterialsTab
  const composedClassData = useMemo(() => {
    return {
      ...currentClass,
      sessions: sessions,
      materials: materials
    };
  }, [currentClass, sessions, materials]);

  if (!loadingCourses && courses.length === 0) {
    return (
      <Box sx={{ minHeight: '100%' }}>
        <Card
          elevation={0}
          sx={{
            p: 4,
            bgcolor: 'background.paper',
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <EmptyState
            type="materials"
            title="Tidak Ada Kelas yang Diampu"
            description="Akun guru Anda belum memiliki rombel atau kelas mata pelajaran aktif pada semester ini."
          />
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100%' }}>
      {/* 1. Active Class Header Banner */}
      <ActiveClassBanner
        currentClass={currentClass}
        onChangeClass={() => setIsClassModalOpen(true)}
      />

      {/* 2. Materials Management Section */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <MaterialsTab
          classData={composedClassData}
          loading={loadingMaterials}
          onSaveMaterial={handleSaveMaterial}
          onDeleteMaterial={handleDeleteMaterial}
          showToast={showToast}
        />
      </Card>

      {/* 3. Class Selection Modal */}
      <Modal
        open={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        title="Pilih Kelas"
        subtitle="Silakan pilih salah satu kelas di bawah ini untuk mengelola dan menyiapkan materi pembelajaran."
        maxWidth="md"
        sx={{ borderRadius: `${borderRadius}px` }}
      >
        <Box sx={{ pt: 1, pb: 1 }}>
          <ClassGrid
            classes={courses}
            selectedId={selectedClassId}
            onSelect={handleSelectClass}
            actionText="Pilih Kelas"
            actionActiveText="Kelas Aktif"
            showActiveState={true}
            showCoverImage={true}
          />
        </Box>
      </Modal>

      {/* 4. Feedback Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{
            width: '100%',
            fontWeight: 600,
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
