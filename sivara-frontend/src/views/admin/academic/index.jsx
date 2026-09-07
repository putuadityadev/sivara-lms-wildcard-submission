// ==============================|| SIVARA LMS — ADMIN ACADEMIC MANAGEMENT (UNIFIED GRID MATRIX) ||============================== //

import { useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// sub-components
import AcademicPeriodBanner from './AcademicPeriodBanner';
import AcademicMatrixView from './AcademicMatrixView';

// modals
import AcademicPeriodModal from './AcademicPeriodModal';
import AssignTeacherCellModal from './AssignTeacherCellModal';
import ClassFormModal from './ClassFormModal';
import SubjectFormModal from './SubjectFormModal';
import DeleteAcademicDialog from './DeleteAcademicDialog';

// mock data
import {
  INITIAL_ACADEMIC_PERIOD,
  INITIAL_CLASSES,
  INITIAL_SUBJECTS,
  INITIAL_PLOTTING
} from './mockAcademicData';
import { INITIAL_TEACHERS } from '../users/mockUsersData';

export default function AdminAcademic() {
  const theme = useTheme();

  // Core States
  const [academicPeriod, setAcademicPeriod] = useState(INITIAL_ACADEMIC_PERIOD);
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [plottings, setPlottings] = useState(INITIAL_PLOTTING);

  // Modals state
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);

  // Quick Cell Assign Modal
  const [isCellModalOpen, setIsCellModalOpen] = useState(false);
  const [cellSubject, setCellSubject] = useState(null);
  const [cellClass, setCellClass] = useState(null);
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

  // 1. Period Handler
  const handleSavePeriod = (updatedPeriod) => {
    setAcademicPeriod(updatedPeriod);
    showToast(`Periode aktif diperbarui: ${updatedPeriod.year} Semester ${updatedPeriod.semester}`);
  };

  // 2. Cell Matrix Click: Open Quick Assign Modal
  const handleCellClick = (subject, classItem, existingPlot) => {
    if (!subject || !classItem) return;
    setCellSubject(subject);
    setCellClass(classItem);
    setCurrentCellTeacherId(existingPlot ? existingPlot.teacherId : '');
    setIsCellModalOpen(true);
  };

  // 3. Save Cell Assignment (with power option: apply to all classes in grade)
  const handleSaveCellAssignment = ({ subjectId, classId, teacherId, applyToAllInGrade }) => {
    const teacherObj = INITIAL_TEACHERS.find((t) => t.id === teacherId);
    const subjectObj = subjects.find((s) => s.id === subjectId);
    const classObj = classes.find((c) => c.id === classId);

    if (!teacherObj || !subjectObj) return;

    if (applyToAllInGrade && classObj) {
      // Find all classes in this same grade level
      const targetClasses = classes.filter((c) => c.grade === classObj.grade);

      setPlottings((prev) => {
        // Remove existing plottings for this subject in these classes
        const filtered = prev.filter(
          (p) => !(p.subjectId === subjectId && targetClasses.some((tc) => tc.id === p.classId))
        );

        // Add new batch plottings
        const newBatch = targetClasses.map((tc) => ({
          id: `plt-${subjectId}-${tc.id}`,
          teacherId: teacherObj.id,
          teacherName: teacherObj.name,
          subjectId: subjectObj.id,
          subjectName: subjectObj.name,
          classId: tc.id,
          className: tc.name,
          weeklyHours: subjectObj.weeklyHours || 4
        }));

        return [...filtered, ...newBatch];
      });

      showToast(
        `Berhasil menugaskan ${teacherObj.name} untuk ${subjectObj.name} di seluruh Tingkat ${classObj.grade} (${targetClasses.map((c) => c.name).join(', ')}).`
      );
    } else {
      // Single class assign
      setPlottings((prev) => {
        const filtered = prev.filter((p) => !(p.subjectId === subjectId && p.classId === classId));
        return [
          ...filtered,
          {
            id: `plt-${subjectId}-${classId}`,
            teacherId: teacherObj.id,
            teacherName: teacherObj.name,
            subjectId: subjectObj.id,
            subjectName: subjectObj.name,
            classId: classId,
            className: classObj?.name || 'Kelas',
            weeklyHours: subjectObj.weeklyHours || 4
          }
        ];
      });

      showToast(`Penugasan ${teacherObj.name} pada ${classObj?.name} berhasil disimpan.`);
    }
  };

  // 4. Unassign Cell
  const handleUnassignCell = ({ subjectId, classId }) => {
    setPlottings((prev) => prev.filter((p) => !(p.subjectId === subjectId && p.classId === classId)));
    showToast('Penugasan guru pada rombel ini berhasil dilepaskan.', 'info');
  };

  // 5. 1-Click Kurikulum Merdeka Starter Pack
  const handleApplyKurikulumMerdeka = () => {
    setSubjects(INITIAL_SUBJECTS);
    showToast('10 Mata Pelajaran Standar Kurikulum Merdeka (Fase D) berhasil dimuat!');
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

  const handleSaveClass = (savedClass) => {
    setClasses((prev) => {
      const idx = prev.findIndex((c) => c.id === savedClass.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = savedClass;
        return updated;
      }
      return [...prev, savedClass];
    });
    showToast(`Rombel ${savedClass.name} berhasil disimpan.`);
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

  const handleSaveSubject = (savedSubject) => {
    setSubjects((prev) => {
      const idx = prev.findIndex((s) => s.id === savedSubject.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = savedSubject;
        return updated;
      }
      return [...prev, savedSubject];
    });
    showToast(`Mata pelajaran ${savedSubject.name} berhasil disimpan.`);
  };

  // 8. Delete Confirmation
  const handleConfirmDelete = (item) => {
    if (deleteType === 'class') {
      setClasses((prev) => prev.filter((c) => c.id !== item.id));
      setPlottings((prev) => prev.filter((p) => p.classId !== item.id));
      showToast(`Rombel ${item.name} berhasil dihapus.`, 'info');
    } else if (deleteType === 'subject') {
      setSubjects((prev) => prev.filter((s) => s.id !== item.id));
      setPlottings((prev) => prev.filter((p) => p.subjectId !== item.id));
      showToast(`Mata pelajaran ${item.name} berhasil dihapus.`, 'info');
    }
  };

  return (
    <Box>
      {/* 1. Sleek Header Title & Active Academic Period */}
      <AcademicPeriodBanner
        period={academicPeriod}
        onOpenPeriodModal={() => setIsPeriodModalOpen(true)}
      />

      {/* 2. Main Spreadsheet Matrix Grid View (Unified 1-Portal Experience) */}
      <AcademicMatrixView
        classes={classes}
        subjects={subjects}
        plottings={plottings}
        teachers={INITIAL_TEACHERS}
        onCellClick={handleCellClick}
        onApplyKurikulumMerdeka={handleApplyKurikulumMerdeka}
        onAddClass={handleOpenAddClass}
        onEditClass={handleOpenEditClass}
        onDeleteClass={handleOpenDeleteClass}
        onAddSubject={handleOpenAddSubject}
        onEditSubject={handleOpenEditSubject}
        onDeleteSubject={handleOpenDeleteSubject}
      />

      {/* 4. Modals & Dialogs */}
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
          teachers={INITIAL_TEACHERS}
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
