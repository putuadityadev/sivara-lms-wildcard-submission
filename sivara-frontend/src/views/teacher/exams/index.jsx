// ==============================|| EXAMS PAGE (PENGELOLAAN UJIAN & PENILAIAN) ||============================== //

import { useState, useMemo, useEffect } from 'react';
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
import { mockClassesData } from 'views/teacher/classes/mockClassesData';

// exam components & data
import ExamSummaryCards from './ExamSummaryCards';
import ExamListTable from './ExamListTable';
import ExamFormModal from './ExamFormModal';
import DeleteExamDialog from './DeleteExamDialog';
import ExamReviewView from './ExamReviewView';
import { getExamsForClass } from './mockExamsData';

export default function ExamsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams, setSearchParams] = useSearchParams();
  const classParam = searchParams.get('class');

  // Master Classes State
  const [classesData] = useState(mockClassesData);

  // Selected Class State
  const initialClassId = classParam && classesData.some((c) => c.id === classParam)
    ? classParam
    : classesData[0].id;

  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);

  // Exams Data State (keyed by classId)
  const [examsMap, setExamsMap] = useState({});

  // Sub-view Review State
  const [selectedExamForReview, setSelectedExamForReview] = useState(null);

  // Search State for Table
  const [searchQuery, setSearchQuery] = useState('');

  // Form Modal State (Create / Edit)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [examToEdit, setExamToEdit] = useState(null);

  // Delete Dialog State
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState(null);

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

  // Sync URL search params
  useEffect(() => {
    if (classParam && classesData.some((c) => c.id === classParam)) {
      setSelectedClassId(classParam);
    }
  }, [classParam, classesData]);

  // Current active class object
  const currentClass = useMemo(() => {
    return classesData.find((c) => c.id === selectedClassId) || classesData[0];
  }, [classesData, selectedClassId]);

  // Current class exams list
  const currentExams = useMemo(() => {
    if (examsMap[selectedClassId]) {
      return examsMap[selectedClassId];
    }
    return getExamsForClass(selectedClassId, currentClass.name, currentClass.subject);
  }, [examsMap, selectedClassId, currentClass]);

  // Handle Class Switch
  const handleSelectClass = (cls) => {
    setSelectedClassId(cls.id);
    setSelectedExamForReview(null);
    setSearchQuery('');
    setSearchParams({ class: cls.id });
    setIsClassModalOpen(false);
    showToast(`Beralih ke ujian kelas ${cls.name}`, 'info');
  };

  // Create / Edit Handlers
  const handleOpenCreate = () => {
    setExamToEdit(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (exam) => {
    setExamToEdit(exam);
    setIsFormModalOpen(true);
  };

  const handleSaveExam = (savedExam, isEdit) => {
    const existingList = currentExams;
    let updatedList;

    if (isEdit) {
      updatedList = existingList.map((e) => (e.id === savedExam.id ? savedExam : e));
    } else {
      updatedList = [savedExam, ...existingList];
    }

    setExamsMap((prev) => ({ ...prev, [selectedClassId]: updatedList }));

    if (selectedExamForReview && selectedExamForReview.id === savedExam.id) {
      setSelectedExamForReview(savedExam);
    }

    showToast(
      isEdit ? `Pengaturan ujian "${savedExam.title}" berhasil diperbarui!` : `Ujian "${savedExam.title}" berhasil diterbitkan!`,
      'success'
    );
  };

  // Delete Handlers
  const handleOpenDelete = (exam) => {
    setExamToDelete(exam);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = (exam) => {
    const updatedList = currentExams.filter((e) => e.id !== exam.id);
    setExamsMap((prev) => ({ ...prev, [selectedClassId]: updatedList }));
    setIsDeleteDialogOpen(false);

    if (selectedExamForReview && selectedExamForReview.id === exam.id) {
      setSelectedExamForReview(null);
    }

    showToast(`Ujian "${exam.title}" telah dihapus.`, 'info');
  };

  return (
    <Box sx={{ minHeight: '100%' }}>
      {/* If looking at full Exam Review sub-view */}
      {selectedExamForReview ? (
        <ExamReviewView
          exam={selectedExamForReview}
          classInfo={currentClass}
          onBack={() => setSelectedExamForReview(null)}
          showToast={showToast}
        />
      ) : (
        /* Default Exam Management View */
        <>
          {/* 1. Active Class Header Banner (Standardized with Ubah Kelas) */}
          <ActiveClassBanner
            currentClass={currentClass}
            onChangeClass={() => setIsClassModalOpen(true)}
          />

          {/* 2. Top Metric KPI Summary */}
          <ExamSummaryCards
            exams={currentExams}
            className={currentClass.name}
          />

          {/* 3. Main Exams List Table */}
          <Card
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <ExamListTable
              exams={currentExams}
              onOpenCreateExam={handleOpenCreate}
              onOpenEditExam={handleOpenEdit}
              onOpenDeleteExam={handleOpenDelete}
              onSelectReviewExam={(ex) => setSelectedExamForReview(ex)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </Card>
        </>
      )}

      {/* 4. Class Selection Modal (Consistent with Attendance & Materials) */}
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

      {/* 5. Exam Create / Edit Form Modal */}
      <ExamFormModal
        open={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveExam}
        examToEdit={examToEdit}
        currentClassName={currentClass.name}
      />

      {/* 6. Delete Exam Confirmation Dialog */}
      <DeleteExamDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        exam={examToDelete}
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
