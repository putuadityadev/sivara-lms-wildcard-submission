// ==============================|| SIVARA LMS — ADMIN ACADEMIC MANAGEMENT (UNIFIED GRID MATRIX) ||============================== //

import { useState, useEffect, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// sub-components
import AcademicPeriodBanner from './AcademicPeriodBanner';
import AcademicMatrixView from './AcademicMatrixView';

// modals
import AcademicPeriodModal from './AcademicPeriodModal';
import AssignTeacherCellModal from './AssignTeacherCellModal';
import ClassFormModal from './ClassFormModal';
import SubjectFormModal from './SubjectFormModal';
import DeleteAcademicDialog from './DeleteAcademicDialog';
import ClassGradebookModal from './ClassGradebookModal';
import PromotionWizardModal from './PromotionWizardModal';

// API services
import {
  getAcademicYearsApi,
  getActiveAcademicYearApi,
  createAcademicYearApi,
  updateAcademicYearApi,
  activateAcademicYearApi,
  getClassesApi,
  createClassApi,
  updateClassApi,
  deleteClassApi,
  getSubjectsApi,
  createSubjectApi,
  updateSubjectApi,
  deleteSubjectApi,
  seedKurikulumMerdekaApi,
  getCoursesByAcademicYearApi,
  assignCoursePlottingApi,
  batchAssignPlottingApi,
  deleteCourseApi
} from 'api/adminAcademic';
import { getTeachersApi } from 'api/adminUsers';
import { ACADEMIC_YEAR_EVENTS } from 'contexts/AcademicYearContext';
import { DAY_NAMES_INDO } from 'utils/courseScheduleUtils';

export default function AdminAcademic() {
  const theme = useTheme();

  // Core States
  const [academicPeriod, setAcademicPeriod] = useState({
    id: '',
    year: '2026/2027',
    semester: 'Ganjil',
    status: 'active',
    startDate: '',
    endDate: '',
    curriculumName: 'Kurikulum Merdeka (Fase D)'
  });

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [plottings, setPlottings] = useState([]);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Modals state
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
  const [isGradebookOpen, setIsGradebookOpen] = useState(false);
  const [isPromotionOpen, setIsPromotionOpen] = useState(false);

  // Quick Cell Assign Modal
  const [isCellModalOpen, setIsCellModalOpen] = useState(false);
  const [cellSubject, setCellSubject] = useState(null);
  const [cellClass, setCellClass] = useState(null);
  const [cellExistingPlot, setCellExistingPlot] = useState(null);
  const [currentCellTeacherId, setCurrentCellTeacherId] = useState('');

  // Class Form Modal
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [classToEdit, setClassToEdit] = useState(null);

  // Subject Form Modal
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectToEdit, setSubjectToEdit] = useState(null);

  // Delete Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState('class');

  // Toast feedback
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

  // 0. Primary Data Loader
  const loadAcademicData = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      let activeYear = await getActiveAcademicYearApi();
      if (activeYear?.data && typeof activeYear.data === 'object' && activeYear.data.id) {
        activeYear = activeYear.data;
      }
      if (!activeYear || !activeYear.id) {
        const allYears = await getAcademicYearsApi();
        const list = Array.isArray(allYears) ? allYears : allYears?.data || [];
        activeYear = list[0] || null;
      }

      if (activeYear) {
        setAcademicPeriod({
          id: activeYear.id,
          year: activeYear.year || '2026/2027',
          semester: activeYear.semester === 2 ? 'Genap' : 'Ganjil',
          status: activeYear.is_active ? 'active' : 'inactive',
          startDate: activeYear.start_date || '',
          endDate: activeYear.end_date || '',
          curriculumName: 'Kurikulum Merdeka (Fase D)'
        });
      }

      // 2. Load classes, subjects, teachers in parallel
      const [classesRes, subjectsRes, teachersRes] = await Promise.allSettled([
        getClassesApi(),
        getSubjectsApi(),
        getTeachersApi()
      ]);

      const rawClasses = classesRes.status === 'fulfilled' ? classesRes.value : [];
      const rawSubjects = subjectsRes.status === 'fulfilled' ? subjectsRes.value : [];
      const rawTeachers = teachersRes.status === 'fulfilled' ? teachersRes.value : [];

      // Teacher Map for fallback lookup
      const teacherMap = {};
      (rawTeachers || []).forEach((t) => {
        teacherMap[t.id] = t;
      });

      // Normalize Classes
      const normalizedClasses = (rawClasses || []).map((c) => {
        const nameParts = (c.name || '').split('-');
        const suffix = nameParts.length > 1 ? nameParts[1] : (c.name || '').replace(/[^A-Za-z]/g, '') || 'A';
        const matchedTeacher = c.homeroom_teacher?.fullName
          ? c.homeroom_teacher
          : c.homeroom_teacher_id
          ? teacherMap[c.homeroom_teacher_id]
          : null;

        return {
          id: c.id,
          name: c.name,
          grade: Number(c.level) || 7,
          suffix: suffix.toUpperCase(),
          room: c.room || 'Ruang Kelas',
          homeroomTeacher: matchedTeacher?.fullName || matchedTeacher?.name || null,
          homeroomTeacherId: c.homeroom_teacher_id || '',
          studentCount: c.current_students || 0,
          maxCapacity: c.max_students || 34
        };
      });

      // Normalize Subjects
      const normalizedSubjects = (rawSubjects || []).map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        category: s.type === 'CORE' ? 'Wajib Nasional' : s.type === 'ELECTIVE' ? 'Muatan Lokal' : 'Pilihan',
        weeklyHours: s.weeklyHours || 4,
        kktp: 75,
        curriculum: 'Kurikulum Merdeka'
      }));

      // Normalize Teachers
      const normalizedTeachers = (rawTeachers || []).map((t) => ({
        id: t.id,
        name: t.fullName || t.name,
        subject: t.teacherProfile?.specialization || t.specialization || '',
        nip: t.IDNumber || t.id_number || '-'
      }));

      setClasses(normalizedClasses);
      setSubjects(normalizedSubjects);
      setTeachers(normalizedTeachers);

      const normalizePlottingsList = (rawCourses) => {
        return (rawCourses || [])
          .filter((course) => Boolean(course.teacher_id))
          .map((course) => {
            const primarySchedule = course.schedules?.[0];
            const scheduleDisplay = primarySchedule
              ? `${DAY_NAMES_INDO[primarySchedule.dayOfWeek] || primarySchedule.dayOfWeek} • ${primarySchedule.startTime?.substring(0, 5)} - ${primarySchedule.endTime?.substring(0, 5)}`
              : course.schedule || '';

            return {
              id: course.id,
              teacherId: course.teacher_id,
              teacherName: course.teacher?.fullName || '',
              subjectId: course.subject_id,
              subjectName: course.subject?.name || '',
              classId: course.class_id,
              className: course.class?.name || '',
              weeklyHours: 4,
              schedules: course.schedules || [],
              schedule: scheduleDisplay,
              dayOfWeek: primarySchedule?.dayOfWeek || '',
              startTime: primarySchedule?.startTime?.substring(0, 5) || course.time_start?.substring(0, 5) || '',
              endTime: primarySchedule?.endTime?.substring(0, 5) || course.time_end?.substring(0, 5) || '',
              room: primarySchedule?.room || course.room || ''
            };
          });
      };

      // 3. Load plottings (courses) for this academic year
      if (activeYear?.id) {
        const rawCourses = await getCoursesByAcademicYearApi(activeYear.id);
        setPlottings(normalizePlottingsList(rawCourses));
      }
    } catch (err) {
      console.error('Error loading academic data:', err);
      setFetchError(err?.message || 'Gagal memuat konfigurasi akademik dari server.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAcademicData();

    const handleYearUpdate = () => {
      loadAcademicData();
    };

    window.addEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleYearUpdate);
    return () => {
      window.removeEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleYearUpdate);
    };
  }, [loadAcademicData]);

  // 1. Period Save Handler
  const handleSavePeriod = async (updatedPeriod) => {
    try {
      const semesterNum = updatedPeriod.semester === 'Genap' ? 2 : 1;
      let periodId = academicPeriod.id;

      if (periodId) {
        await updateAcademicYearApi(periodId, {
          year: updatedPeriod.year,
          semester: semesterNum,
          name: `Tahun Ajaran ${updatedPeriod.year} Semester ${updatedPeriod.semester}`,
          start_date: updatedPeriod.startDate,
          end_date: updatedPeriod.endDate
        });
      } else {
        const created = await createAcademicYearApi({
          year: updatedPeriod.year,
          semester: semesterNum,
          name: `Tahun Ajaran ${updatedPeriod.year} Semester ${updatedPeriod.semester}`,
          start_date: updatedPeriod.startDate,
          end_date: updatedPeriod.endDate
        });
        const createdObj = created?.data !== undefined ? created.data : created;
        periodId = createdObj?.id;
      }

      if (periodId) {
        await activateAcademicYearApi(periodId);
        window.dispatchEvent(
          new CustomEvent(ACADEMIC_YEAR_EVENTS.UPDATED, { detail: { id: periodId } })
        );
      }

      showToast(`Periode aktif diperbarui: ${updatedPeriod.year} Semester ${updatedPeriod.semester}`);
      await loadAcademicData();
    } catch (err) {
      console.error('Error saving period:', err);
      showToast(err?.message || 'Gagal menyimpan periode akademik.', 'error');
    }
  };

  // 2. Cell Matrix Click: Open Quick Assign Modal
  const handleCellClick = (subject, classItem, existingPlot) => {
    if (!subject || !classItem) return;
    setCellSubject(subject);
    setCellClass(classItem);
    setCellExistingPlot(existingPlot || null);
    setCurrentCellTeacherId(existingPlot ? existingPlot.teacherId : '');
    setIsCellModalOpen(true);
  };

  // 3. Save Cell Assignment (supports single cell and apply to all classes in grade)
  const handleSaveCellAssignment = async ({ subjectId, classId, teacherId, applyToAllInGrade, schedule }) => {
    if (!academicPeriod.id) {
      showToast('Silakan pilih atau buat Tahun Ajaran aktif terlebih dahulu.', 'warning');
      return;
    }

    const teacherObj = teachers.find((t) => t.id === teacherId);
    const subjectObj = subjects.find((s) => s.id === subjectId);
    const classObj = classes.find((c) => c.id === classId);

    if (!teacherObj || !subjectObj) return;

    try {
      const schedulePayload = {
        day_of_week: schedule?.dayOfWeek || null,
        start_time: schedule?.startTime || null,
        end_time: schedule?.endTime || null,
        room: schedule?.room || null
      };

      if (applyToAllInGrade && classObj) {
        const targetClasses = classes.filter((c) => c.grade === classObj.grade);
        await batchAssignPlottingApi({
          academic_year_id: academicPeriod.id,
          subject_id: subjectId,
          class_ids: targetClasses.map((c) => c.id),
          teacher_id: teacherId,
          ...schedulePayload
        });

        showToast(
          `Berhasil menugaskan ${teacherObj.name} untuk ${subjectObj.name} di seluruh Tingkat ${classObj.grade}.`
        );
      } else {
        await assignCoursePlottingApi({
          academic_year_id: academicPeriod.id,
          subject_id: subjectId,
          class_id: classId,
          teacher_id: teacherId,
          ...schedulePayload
        });

        const schedInfo = schedule?.dayOfWeek
          ? ` (${DAY_NAMES_INDO[schedule.dayOfWeek] || schedule.dayOfWeek} ${schedule.startTime || ''})`
          : '';
        showToast(`Penugasan ${teacherObj.name} pada ${classObj?.name}${schedInfo} berhasil disimpan.`);
      }

      // Reload courses
      const rawCourses = await getCoursesByAcademicYearApi(academicPeriod.id);
      const normalizedPlottings = (rawCourses || [])
        .filter((c) => Boolean(c.teacher_id))
        .map((c) => {
          const primarySchedule = c.schedules?.[0];
          const scheduleDisplay = primarySchedule
            ? `${DAY_NAMES_INDO[primarySchedule.dayOfWeek] || primarySchedule.dayOfWeek} • ${primarySchedule.startTime?.substring(0, 5)} - ${primarySchedule.endTime?.substring(0, 5)}`
            : c.schedule || '';

          return {
            id: c.id,
            teacherId: c.teacher_id,
            teacherName: c.teacher?.fullName || '',
            subjectId: c.subject_id,
            subjectName: c.subject?.name || '',
            classId: c.class_id,
            className: c.class?.name || '',
            weeklyHours: 4,
            schedules: c.schedules || [],
            schedule: scheduleDisplay,
            dayOfWeek: primarySchedule?.dayOfWeek || '',
            startTime: primarySchedule?.startTime?.substring(0, 5) || c.time_start?.substring(0, 5) || '',
            endTime: primarySchedule?.endTime?.substring(0, 5) || c.time_end?.substring(0, 5) || '',
            room: primarySchedule?.room || c.room || ''
          };
        });
      setPlottings(normalizedPlottings);
    } catch (err) {
      console.error('Error saving cell assignment:', err);
      showToast(err?.message || 'Gagal menyimpan penugasan guru & jadwal.', 'error');
    }
  };

  // 4. Unassign Cell
  const handleUnassignCell = async ({ subjectId, classId }) => {
    if (!academicPeriod.id) return;

    try {
      // Find course
      const existingCourse = plottings.find((p) => p.subjectId === subjectId && p.classId === classId);
      if (existingCourse?.id) {
        await deleteCourseApi(existingCourse.id);
      } else {
        await assignCoursePlottingApi({
          academic_year_id: academicPeriod.id,
          subject_id: subjectId,
          class_id: classId,
          teacher_id: null
        });
      }

      setPlottings((prev) => prev.filter((p) => !(p.subjectId === subjectId && p.classId === classId)));
      showToast('Penugasan guru pada rombel ini berhasil dilepaskan.', 'info');
    } catch (err) {
      console.error('Error unassigning cell:', err);
      showToast(err?.message || 'Gagal melepaskan penugasan guru.', 'error');
    }
  };

  // 5. 1-Click Kurikulum Merdeka Starter Pack
  const handleApplyKurikulumMerdeka = async () => {
    try {
      await seedKurikulumMerdekaApi();
      const rawSubjects = await getSubjectsApi();
      const normalizedSubjects = (rawSubjects || []).map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        category: s.type === 'CORE' ? 'Wajib Nasional' : s.type === 'ELECTIVE' ? 'Muatan Lokal' : 'Pilihan',
        weeklyHours: s.weeklyHours || 4,
        kktp: 75,
        curriculum: 'Kurikulum Merdeka'
      }));
      setSubjects(normalizedSubjects);
      showToast('10 Mata Pelajaran Standar Kurikulum Merdeka (Fase D) berhasil dimuat dan disimpan!');
    } catch (err) {
      console.error('Error seeding Kurikulum Merdeka:', err);
      showToast(err?.message || 'Gagal memuat preset Kurikulum Merdeka.', 'error');
    }
  };

  // 6. Class CRUD Handlers
  const handleOpenAddClass = () => {
    setClassToEdit(null);
    setIsClassModalOpen(true);
  };

  const handleOpenEditClass = (cls) => {
    setClassToEdit(cls);
    setIsClassModalOpen(true);
  };

  const handleOpenDeleteClass = (cls) => {
    setItemToDelete(cls);
    setDeleteType('class');
    setIsDeleteDialogOpen(true);
  };

  const handleSaveClass = async (payload) => {
    try {
      if (classToEdit?.id) {
        await updateClassApi(classToEdit.id, {
          name: payload.name,
          level: payload.level,
          room: payload.room,
          max_students: payload.max_students,
          homeroom_teacher_id: payload.homeroom_teacher_id || null
        });
        showToast(`Rombel ${payload.name} berhasil diperbarui.`);
      } else {
        await createClassApi({
          name: payload.name,
          level: payload.level,
          room: payload.room,
          academic_year_id: academicPeriod.id,
          max_students: payload.max_students,
          homeroom_teacher_id: payload.homeroom_teacher_id || null
        });
        showToast(`Rombel ${payload.name} berhasil ditambahkan.`);
      }

      await loadAcademicData();
    } catch (err) {
      console.error('Error saving class:', err);
      showToast(err?.message || 'Gagal menyimpan rombel kelas.', 'error');
    }
  };

  // 7. Subject CRUD Handlers
  const handleOpenAddSubject = () => {
    setSubjectToEdit(null);
    setIsSubjectModalOpen(true);
  };

  const handleOpenEditSubject = (sub) => {
    setSubjectToEdit(sub);
    setIsSubjectModalOpen(true);
  };

  const handleOpenDeleteSubject = (sub) => {
    setItemToDelete(sub);
    setDeleteType('subject');
    setIsDeleteDialogOpen(true);
  };

  const handleSaveSubject = async (payload) => {
    try {
      if (subjectToEdit?.id) {
        await updateSubjectApi(subjectToEdit.id, {
          name: payload.name,
          code: payload.code,
          description: payload.description,
          type: payload.type
        });
        showToast(`Mata pelajaran ${payload.name} berhasil diperbarui.`);
      } else {
        await createSubjectApi({
          name: payload.name,
          code: payload.code,
          description: payload.description,
          type: payload.type
        });
        showToast(`Mata pelajaran ${payload.name} berhasil ditambahkan.`);
      }

      await loadAcademicData();
    } catch (err) {
      console.error('Error saving subject:', err);
      showToast(err?.message || 'Gagal menyimpan mata pelajaran.', 'error');
    }
  };

  // 8. Delete Confirmation
  const handleConfirmDelete = async (item) => {
    try {
      if (deleteType === 'class') {
        await deleteClassApi(item.id);
        showToast(`Rombel ${item.name} berhasil dihapus.`, 'info');
      } else if (deleteType === 'subject') {
        await deleteSubjectApi(item.id);
        showToast(`Mata pelajaran ${item.name} berhasil dihapus.`, 'info');
      }

      await loadAcademicData();
    } catch (err) {
      console.error('Error deleting item:', err);
      showToast(err?.message || 'Gagal menghapus data.', 'error');
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <CircularProgress color="secondary" />
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Memuat matriks KBM, rombel, dan mata pelajaran...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* 1. Sleek Header Title & Active Academic Period */}
      <AcademicPeriodBanner
        period={academicPeriod}
        onOpenPeriodModal={() => setIsPeriodModalOpen(true)}
        onOpenGradebook={() => setIsGradebookOpen(true)}
        onOpenPromotion={() => setIsPromotionOpen(true)}
      />

      {/* Fetch Error Warning Banner */}
      {fetchError && (
        <Alert severity="warning" sx={{ mb: 2.5, borderRadius: '8px' }}>
          {fetchError} Data di bawah mungkin belum ter-sinkronisasi penuh dengan database.
        </Alert>
      )}

      {/* 2. Main Spreadsheet Matrix Grid View (Unified 1-Portal Experience) */}
      <AcademicMatrixView
        classes={classes}
        subjects={subjects}
        plottings={plottings}
        teachers={teachers}
        onCellClick={handleCellClick}
        onApplyKurikulumMerdeka={handleApplyKurikulumMerdeka}
        onAddClass={handleOpenAddClass}
        onEditClass={handleOpenEditClass}
        onDeleteClass={handleOpenDeleteClass}
        onAddSubject={handleOpenAddSubject}
        onEditSubject={handleOpenEditSubject}
        onDeleteSubject={handleOpenDeleteSubject}
      />

      {/* 3. Modals & Dialogs */}
      <AcademicPeriodModal
        open={isPeriodModalOpen}
        onClose={() => setIsPeriodModalOpen(false)}
        period={academicPeriod}
        onSavePeriod={handleSavePeriod}
      />

      {isCellModalOpen && cellSubject && cellClass && (
        <AssignTeacherCellModal
          open={isCellModalOpen}
          onClose={() => setIsCellModalOpen(false)}
          subject={cellSubject}
          classItem={cellClass}
          currentTeacherId={currentCellTeacherId}
          existingPlot={cellExistingPlot}
          teachers={teachers}
          availableClassesInGrade={
            classes.filter((c) => c.grade === cellClass.grade)
          }
          onSave={handleSaveCellAssignment}
          onUnassign={handleUnassignCell}
        />
      )}

      <ClassFormModal
        open={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        classToEdit={classToEdit}
        teachers={teachers}
        onSaveClass={handleSaveClass}
      />

      <SubjectFormModal
        open={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        subjectToEdit={subjectToEdit}
        onSaveSubject={handleSaveSubject}
      />

      <DeleteAcademicDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        item={itemToDelete}
        type={deleteType}
        onConfirmDelete={handleConfirmDelete}
      />

      {/* Gradebook & Rapor Modal */}
      <ClassGradebookModal
        open={isGradebookOpen}
        onClose={() => setIsGradebookOpen(false)}
        academicYear={academicPeriod}
        classes={classes}
        onRefreshPeriod={loadAcademicData}
      />

      {/* Promotion Wizard Modal */}
      <PromotionWizardModal
        open={isPromotionOpen}
        onClose={() => setIsPromotionOpen(false)}
        academicYear={academicPeriod}
        onSuccess={() => {
          showToast('Kenaikan kelas berhasil diproses!', 'success');
          loadAcademicData();
        }}
      />

      {/* Snackbar Toast Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
