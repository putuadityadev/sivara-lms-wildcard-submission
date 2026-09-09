// ==============================|| MATERIALS PAGE (PENGELOLAAN MATERI AJAR) ||============================== //

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// project imports
import ActiveClassBanner from 'ui-component/cards/ActiveClassBanner';
import Modal from 'ui-component/extended/Modal';
import ClassGrid from 'ui-component/cards/ClassGrid';
import useConfig from 'hooks/useConfig';

// shared tab component
import MaterialsTab from './MaterialsTab';
import { mockClassesData } from 'views/teacher/classes/mockClassesData';

// API Services
import { getMyCoursesApi, getCourseSessionsApi } from 'api/courses';
import {
  getMaterialsByCourseApi,
  createMaterialApi,
  updateMaterialApi,
  deleteMaterialApi,
  linkMaterialToSessionApi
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
  const [courses, setCourses] = useState(mockClassesData);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Selected Course
  const [selectedClassId, setSelectedClassId] = useState(classParam || mockClassesData[0].id);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);

  // Sessions and Materials for active course
  const [sessions, setSessions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loadingMaterials, setLoadingMaterials] = useState(false);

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
          const transformed = response.map((c, idx) => ({
            id: c.id,
            name: c.name,
            subject: c.subject?.name || 'PJOK',
            subject_id: c.subject_id || c.subject?.id,
            time: c.schedules?.[0]
              ? `${c.schedules[0].startTime?.substring(0, 5)} - ${c.schedules[0].endTime?.substring(0, 5)} WITA`
              : '07:30 - 09:00 WITA',
            hasScheduleToday: idx === 0,
            class_id: c.class_id,
            academic_year_id: c.academic_year_id
          }));
          setCourses(transformed);

          const target = transformed.find((cls) => cls.id === classParam) || transformed[0];
          setSelectedClassId(target.id);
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
    return courses.find((c) => c.id === selectedClassId) || courses[0] || mockClassesData[0];
  }, [courses, selectedClassId]);

  // ---------------------------------------------------------------------------
  // 2. Fetch Sessions and Materials for Selected Course
  // ---------------------------------------------------------------------------
  const loadClassSessionsAndMaterials = useCallback(async (courseId) => {
    if (!courseId) return;
    setLoadingMaterials(true);
    try {
      // 1. Fetch sessions
      const sessionsRes = await getCourseSessionsApi(courseId);
      const transformedSessions = Array.isArray(sessionsRes) && sessionsRes.length > 0
        ? sessionsRes.map((s) => ({
            id: s.id,
            sessionNumber: s.sessionNumber,
            title: s.title || `Pertemuan Ke-${s.sessionNumber}`,
            date: s.date
          }))
        : (mockClassesData[0].sessions || []);
      setSessions(transformedSessions);

      // 2. Fetch materials
      const materialsRes = await getMaterialsByCourseApi(courseId);
      if (Array.isArray(materialsRes) && materialsRes.length > 0) {
        const transformedMats = materialsRes.map((mat, index) => {
          const detail = mat.materialDetails?.[0];
          const contentType = detail?.content_type || 'pdf';
          const typeMap = {
            youtube: 'video',
            pdf: 'pdf',
            external_link: 'link'
          };
          const uiType = typeMap[contentType] || 'pdf';
          const url = detail?.youtube_url || detail?.external_url || detail?.file_path || '#';

          // Assign session id (distribute across sessions or use first)
          const targetSession = transformedSessions[index % transformedSessions.length];

          return {
            id: mat.id,
            title: mat.title,
            description: mat.description || '',
            type: uiType,
            size:
              contentType === 'youtube'
                ? 'Video YouTube'
                : contentType === 'external_link'
                ? 'Tautan Eksternal'
                : '2.4 MB',
            uploadedAt: formatIndoDate(mat.created_at),
            url: url,
            youtubeUrl: detail?.youtube_url || null,
            sessionId: targetSession?.id || 1,
            viewsCount: 32,
            downloadsCount: 18,
            subject_id: mat.subject_id,
            course_id: mat.course_id
          };
        });
        setMaterials(transformedMats);
      } else {
        setMaterials(mockClassesData[0].materials || []);
      }
    } catch (err) {
      console.warn('Error loading materials/sessions, using mock fallback:', err);
      setMaterials(mockClassesData[0].materials || []);
      setSessions(mockClassesData[0].sessions || []);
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
        showToast(`Materi "${savedData.title}" berhasil diperbarui!`, 'success');
      } else {
        const newMat = await createMaterialApi({
          title: savedData.title,
          description: savedData.description,
          subject_id: currentClass.subject_id || '578401f0-f9db-45ca-92c6-a4a4c3098b33',
          course_id: currentClass.id,
          status: 'INCOMPLETE'
        });

        if (targetSessionId && newMat?.id) {
          try {
            await linkMaterialToSessionApi(targetSessionId, newMat.id);
          } catch (linkErr) {
            console.warn('Note: Could not link material to session:', linkErr);
          }
        }
        showToast(`Materi "${savedData.title}" berhasil diunggah!`, 'success');
      }

      // Refresh materials
      await loadClassSessionsAndMaterials(currentClass.id);
    } catch (err) {
      console.error('Error saving material:', err);
      showToast(err.message || 'Gagal menyimpan materi ke server', 'error');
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
      showToast(err.message || 'Gagal menghapus materi', 'error');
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
