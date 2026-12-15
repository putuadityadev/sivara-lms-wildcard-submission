// ==============================|| EXAMS PAGE (PENGELOLAAN UJIAN & PENILAIAN) ||============================== //

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import CircularProgress from '@mui/material/CircularProgress';

// project imports
import ActiveClassBanner from 'ui-component/cards/ActiveClassBanner';
import Modal from 'ui-component/extended/Modal';
import ClassGrid from 'ui-component/cards/ClassGrid';
import useConfig from 'hooks/useConfig';
import { getMyCoursesApi } from 'api/courses';
import {
  getTeacherExamsApi,
  getTeacherExamByIdApi,
  createTeacherExamApi,
  createTeacherExamBatchApi,
  updateTeacherExamApi,
  deleteTeacherExamApi,
  publishExamApi
} from 'api/exams';
import { adaptTeacherExam } from './examAdapter';
import { formatCourseScheduleTime, isCourseScheduledToday } from 'utils/courseScheduleUtils';
import { getErrorMessage } from 'utils/errorMessage';

// exam components
import ExamSummaryCards from './ExamSummaryCards';
import ExamListTable from './ExamListTable';
import ExamBuilderView from './ExamBuilderView';
import DeleteExamDialog from './DeleteExamDialog';
import ExamReviewView from './ExamReviewView';
import CreateExamWizardModal from './CreateExamWizardModal';

export default function ExamsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams, setSearchParams] = useSearchParams();
  const classParam = searchParams.get('class');
  const reviewParam = searchParams.get('review');

  // Master Classes State
  const [classesData, setClassesData] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingExams, setIsLoadingExams] = useState(true);

  // Selected Class State
  const [selectedClassId, setSelectedClassId] = useState(classParam || '');
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);

  // Exams Data State (keyed by classId)
  const [examsMap, setExamsMap] = useState({});

  // Fetch Teacher Courses
  useEffect(() => {
    async function loadCourses() {
      setIsLoadingCourses(true);
      try {
        const res = await getMyCoursesApi();
        const rawList = Array.isArray(res) ? res : res?.data || [];
        if (rawList && rawList.length > 0) {
          const mapped = rawList.map((c) => ({
            id: c.id,
            name: c.name || 'Kelas',
            subject: c.subject?.name || c.name || 'Mata Pelajaran',
            grade: c.class?.name || 'Kelas 7',
            studentsCount: c.class?.current_students || 0,
            academicYearId: c.academic_year_id,
            subjectId: c.subject_id,
            classId: c.class_id,
            schedule: formatCourseScheduleTime(c.schedules, c.schedule),
            time: formatCourseScheduleTime(c.schedules, c.schedule),
            hasScheduleToday: isCourseScheduledToday(c.schedules, c.schedule),
            room: c.room || c.schedules?.[0]?.room || 'Ruang Kelas',
            totalPlannedSessions: c.total_planned_sessions || c.totalPlannedSessions || 14
          }));
          setClassesData(mapped);
          if (!classParam || !mapped.some((m) => m.id === classParam)) {
            setSelectedClassId(mapped[0].id);
          }
        }
      } catch (err) {
        console.warn('Could not load courses from backend, using default:', err);
      } finally {
        setIsLoadingCourses(false);
      }
    }
    loadCourses();
  }, [classParam]);

  // Fetch Teacher Exams
  const loadExams = useCallback(async () => {
    setIsLoadingExams(true);
    try {
      const res = await getTeacherExamsApi();
      const rawList = Array.isArray(res) ? res : res?.data || [];
      const newMap = {};
      if (rawList && rawList.length > 0) {
        const adapted = rawList.map(adaptTeacherExam).filter(Boolean);
        adapted.forEach((ex) => {
          const cId = ex.classId;
          if (!newMap[cId]) newMap[cId] = [];
          newMap[cId].push(ex);
        });
      }
      setExamsMap(newMap);
    } catch (err) {
      console.warn('Could not load teacher exams from backend:', err);
    } finally {
      setIsLoadingExams(false);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  // Sub-view Review State
  const [selectedExamForReview, setSelectedExamForReview] = useState(null);

  // Sync Review State from URL query (?review=:examId)
  useEffect(() => {
    if (!reviewParam) {
      setSelectedExamForReview(null);
      return;
    }
    let found = null;
    Object.values(examsMap).forEach((list) => {
      const match = list.find((e) => String(e.id) === String(reviewParam));
      if (match) found = match;
    });

    if (found) {
      setSelectedExamForReview(found);
    } else {
      getTeacherExamByIdApi(reviewParam)
        .then((res) => {
          const examData = res?.data || res;
          if (examData?.id) {
            setSelectedExamForReview(adaptTeacherExam(examData) || examData);
          }
        })
        .catch(() => {});
    }
  }, [reviewParam, examsMap]);

  const handleBackFromReview = () => {
    setSelectedExamForReview(null);
    const newParams = {};
    if (selectedClassId) newParams.class = selectedClassId;
    setSearchParams(newParams);
  };

  // Search State for Table
  const [searchQuery, setSearchQuery] = useState('');

  // Builder View State (Create / Edit as full detail page)
  const [isBuilderViewActive, setIsBuilderViewActive] = useState(false);
  const [examToEdit, setExamToEdit] = useState(null);

  // Wizard Modal State for Creation Popup
  const [isWizardModalOpen, setIsWizardModalOpen] = useState(false);
  const [wizardInitialData, setWizardInitialData] = useState(null);

  // Delete Dialog State
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState(null);

  const location = useLocation();

  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity });
  }, []);

  const handleCloseToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  // Toast from route transitions (e.g. from grading detail page)
  useEffect(() => {
    if (location.state?.toastMessage) {
      showToast(location.state.toastMessage, location.state.toastSeverity || 'success');
      window.history.replaceState({}, document.title);
    }
  }, [location.state, showToast]);

  // Sync URL search params
  useEffect(() => {
    if (classParam && classesData.some((c) => c.id === classParam)) {
      setSelectedClassId(classParam);
    }
  }, [classParam, classesData]);

  // Current active class object
  const currentClass = useMemo(() => {
    return classesData.find((c) => c.id === selectedClassId) || classesData[0] || null;
  }, [classesData, selectedClassId]);

  // Current class exams list
  const currentExams = useMemo(() => {
    return examsMap[selectedClassId] || [];
  }, [examsMap, selectedClassId]);

  // Handle Class Switch
  const handleSelectClass = (cls) => {
    setSelectedClassId(cls.id);
    setSelectedExamForReview(null);
    setSearchQuery('');
    setSearchParams({ class: cls.id });
    setIsClassModalOpen(false);
    showToast(`Beralih ke ujian kelas ${cls.name}`, 'info');
  };

  // Create Handlers: Opens 2-step Wizard Modal first
  const handleOpenCreate = () => {
    setExamToEdit(null);
    setWizardInitialData(null);
    setIsWizardModalOpen(true);
  };

  // Proceed from Wizard Modal to Full ExamBuilderView
  const handleProceedToBuilder = (wizardMeta) => {
    setWizardInitialData(wizardMeta);
    setExamToEdit(null);
    setIsWizardModalOpen(false);
    setIsBuilderViewActive(true);
  };

  const handleOpenEdit = (exam) => {
    setWizardInitialData(null);
    setExamToEdit(exam);
    setIsBuilderViewActive(true);
  };

  const [isSavingExam, setIsSavingExam] = useState(false);
  const [isDeletingExam, setIsDeletingExam] = useState(false);

  // Save / Update Handler (with multi-rombel simultaneous distribution)
  const handleSaveExam = async (payload, isEdit, shouldPublish) => {
    setIsSavingExam(true);
    try {
      const targetCourseIds =
        payload.target_course_ids && payload.target_course_ids.length > 0 ? payload.target_course_ids : [selectedClassId];

      if (!isEdit && targetCourseIds.length > 1) {
        // Multi-Rombel Creation: simultaneously create for each targeted class using atomic batch API
        const courseObj = classesData.find((c) => targetCourseIds.includes(c.id));
        const batchPayload = {
          title: payload.title,
          description: payload.description,
          type: payload.type || wizardInitialData?.presetType || 'uh',
          date: payload.date,
          start_time: payload.start_time,
          end_time: payload.end_time,
          duration_minutes: payload.duration_minutes,
          kkm: payload.kkm,
          status: shouldPublish ? 'PUBLISHED' : 'DRAFT',
          is_published: shouldPublish,
          course_ids: targetCourseIds,
          target_course_ids: targetCourseIds,
          academic_year_id: courseObj?.academicYearId || currentClass?.academicYearId,
          share_token: payload.share_token !== false,
          questions: payload.questions || []
        };
        const batchResult = await createTeacherExamBatchApi(batchPayload);
        const resolvedToken =
          batchResult?.token || batchResult?.group?.token || batchResult?.data?.token || batchResult?.data?.group?.token || '';
        const tokenMsg = resolvedToken ? ` (Token: ${resolvedToken})` : '';
        showToast(
          shouldPublish
            ? `Ujian "${payload.title}" berhasil diterbitkan serentak untuk ${targetCourseIds.length} rombel kelas!${tokenMsg}`
            : `Draf ujian "${payload.title}" berhasil disimpan untuk ${targetCourseIds.length} rombel kelas!`,
          'success'
        );
      } else {
        const singlePayload = {
          ...payload,
          course_id: targetCourseIds[0] || selectedClassId,
          status: shouldPublish ? 'PUBLISHED' : 'DRAFT',
          is_published: shouldPublish,
          ...(currentClass?.academicYearId ? { academic_year_id: currentClass.academicYearId } : {})
        };
        delete singlePayload.target_course_ids;

        let saved;
        if (isEdit) {
          saved = await updateTeacherExamApi(payload.id, singlePayload);
          showToast(
            shouldPublish
              ? `Ujian "${payload.title}" berhasil diperbarui dan diterbitkan! Token: ${saved.token || ''}`
              : `Pengaturan ujian "${payload.title}" berhasil diperbarui!`,
            'success'
          );
        } else {
          saved = await createTeacherExamApi(singlePayload);
          showToast(
            shouldPublish
              ? `Ujian "${payload.title}" berhasil diterbitkan! Token: ${saved.token || ''}`
              : `Draf ujian "${payload.title}" berhasil disimpan!`,
            'success'
          );
        }
      }

      setIsBuilderViewActive(false);
      setExamToEdit(null);
      setWizardInitialData(null);
      await loadExams();
    } catch (err) {
      console.error('Failed to save exam:', err);
      const msg = getErrorMessage(err, 'Gagal menyimpan ujian. Periksa kembali form ujian.');
      showToast(msg, 'error');
    } finally {
      setIsSavingExam(false);
    }
  };

  // Delete Handlers
  const handleOpenDelete = (exam) => {
    setExamToDelete(exam);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async (exam) => {
    setIsDeletingExam(true);
    try {
      await deleteTeacherExamApi(exam.id);
      showToast(`Ujian "${exam.title}" telah dihapus.`, 'info');
      setIsDeleteDialogOpen(false);

      if (selectedExamForReview && selectedExamForReview.id === exam.id) {
        setSelectedExamForReview(null);
      }
      await loadExams();
    } catch (err) {
      console.error('Failed to delete exam:', err);
      const msg = getErrorMessage(err, 'Gagal menghapus ujian.');
      showToast(msg, 'error');
    } finally {
      setIsDeletingExam(false);
    }
  };

  // Publish Handler directly from table
  const handlePublishExam = async (exam) => {
    try {
      const res = await publishExamApi(exam.id);
      showToast(`Ujian "${exam.title}" berhasil diterbitkan! Token: ${res.token || ''}`, 'success');
      await loadExams();
    } catch (err) {
      console.error('Failed to publish exam:', err);
      const msg = getErrorMessage(err, 'Gagal menerbitkan ujian.');
      showToast(msg, 'error');
    }
  };

  if (isLoadingCourses && !currentClass) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100%' }}>
      {/* 1. Full-Page Exam Builder View (Create / Edit) */}
      {isBuilderViewActive ? (
        <ExamBuilderView
          examToEdit={examToEdit}
          initialWizardData={wizardInitialData}
          classInfo={currentClass}
          availableClasses={classesData}
          onBack={() => {
            setIsBuilderViewActive(false);
            setExamToEdit(null);
            setWizardInitialData(null);
          }}
          onSave={handleSaveExam}
          isSaving={isSavingExam}
        />
      ) : selectedExamForReview ? (
        /* 2. Full-Page Exam Review View */
        <ExamReviewView exam={selectedExamForReview} classInfo={currentClass} onBack={handleBackFromReview} showToast={showToast} />
      ) : (
        /* 3. Default Exam Management View */
        <>
          {/* Active Class Header Banner (Standardized with Ubah Kelas) */}
          <ActiveClassBanner currentClass={currentClass} onChangeClass={() => setIsClassModalOpen(true)} />

          {/* Top Metric KPI Summary */}
          {isLoadingExams ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} variant="rectangular" height={100} sx={{ borderRadius: `${borderRadius}px` }} />
              ))}
            </Box>
          ) : (
            <ExamSummaryCards exams={currentExams} className={currentClass?.name || ''} />
          )}

          {/* Main Exams List Table */}
          <Card
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            {isLoadingExams ? (
              <Box sx={{ p: 2 }}>
                <Skeleton variant="text" width="40%" height={36} sx={{ mb: 2 }} />
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rectangular" height={56} sx={{ mb: 1.5, borderRadius: '6px' }} />
                ))}
              </Box>
            ) : (
              <ExamListTable
                exams={currentExams}
                onOpenCreateExam={handleOpenCreate}
                onOpenEditExam={handleOpenEdit}
                onOpenDeleteExam={handleOpenDelete}
                onPublishExam={handlePublishExam}
                onSelectReviewExam={(ex) => {
                  setSelectedExamForReview(ex);
                  setSearchParams({ class: selectedClassId, review: ex.id });
                }}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                showToast={showToast}
              />
            )}
          </Card>
        </>
      )}

      {/* Class Selection Modal (Consistent with Attendance & Materials) */}
      <Modal
        open={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        title="Pilih Kelas"
        subtitle="Silakan pilih salah satu kelas di bawah ini untuk mengelola lembar ujian dan evaluasi."
        maxWidth="md"
        sx={{ borderRadius: `${borderRadius}px` }}
      >
        <Box sx={{ pt: 1, pb: 1 }}>
          <ClassGrid
            classes={classesData}
            selectedId={selectedClassId}
            onSelect={handleSelectClass}
            actionText="Pilih Kelas"
            actionActiveText="Kelas Aktif"
            showActiveState={true}
            showCoverImage={true}
          />
        </Box>
      </Modal>

      {/* 6. Delete Exam Confirmation Dialog */}
      <DeleteExamDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        exam={examToDelete}
        isDeleting={isDeletingExam}
      />

      {/* 7. Create Exam 2-Step Wizard Modal */}
      <CreateExamWizardModal
        open={isWizardModalOpen}
        onClose={() => setIsWizardModalOpen(false)}
        currentClass={currentClass}
        availableClasses={classesData}
        onProceedToBuilder={handleProceedToBuilder}
      />

      {/* 7. Toast Feedback Notifications */}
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
