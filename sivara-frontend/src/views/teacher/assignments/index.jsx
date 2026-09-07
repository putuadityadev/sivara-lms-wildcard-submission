// ==============================|| ASSIGNMENTS PAGE (PENGELOLAAN & PENILAIAN TUGAS) ||============================== //

import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import InputAdornment from '@mui/material/InputAdornment';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconFilter
} from '@tabler/icons-react';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

// sub-components
import AssignmentListTable from './AssignmentListTable';
import AssignmentDetailView from './AssignmentDetailView';
import AssignmentFormModal from './AssignmentFormModal';
import BulkGradingModal from './BulkGradingModal';
import SubmissionPreviewModal from './SubmissionPreviewModal';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import { mockAssignmentsData, mockAvailableClasses } from './mockAssignmentsData';

export default function AssignmentsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams] = useSearchParams();
  const classUrlParam = searchParams.get('class') || 'all';

  // Core Data State
  const [assignments, setAssignments] = useState(mockAssignmentsData);

  // Active View State: null = List View, object = Detail View
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Filters State for List View
  const [selectedClass, setSelectedClass] = useState(classUrlParam);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'need_grading', 'graded', 'draft'
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Dialogs State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [assignmentToEdit, setAssignmentToEdit] = useState(null);

  const [isGradingModalOpen, setIsGradingModalOpen] = useState(false);
  const [selectedAssignmentForGrading, setSelectedAssignmentForGrading] = useState(null);

  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [previewAssignmentContext, setPreviewAssignmentContext] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [assignmentToDelete, setAssignmentToDelete] = useState(null);

  // Toast Feedback State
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

  // Filtered assignments list
  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      const matchClass = selectedClass === 'all' || item.classId === selectedClass;

      const matchSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.className.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.sessionTitle && item.sessionTitle.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchStatus = true;
      if (statusFilter === 'need_grading') {
        matchStatus = item.status === 'need_grading' || (item.submittedCount > 0 && item.gradedCount < item.submittedCount);
      } else if (statusFilter === 'graded') {
        const isGradedAll = item.submittedCount > 0 && item.gradedCount >= item.submittedCount;
        matchStatus = item.status === 'graded' || isGradedAll;
      } else if (statusFilter === 'draft') {
        matchStatus = item.status === 'draft';
      }

      return matchClass && matchSearch && matchStatus;
    });
  }, [assignments, selectedClass, searchQuery, statusFilter]);

  // Counts for status tabs
  const counts = useMemo(() => {
    let needGrading = 0;
    let graded = 0;
    let draft = 0;

    assignments.forEach((item) => {
      if (item.status === 'draft') {
        draft += 1;
      } else if (item.submittedCount > 0 && item.gradedCount >= item.submittedCount) {
        graded += 1;
      } else if (item.submittedCount > 0 && item.gradedCount < item.submittedCount) {
        needGrading += 1;
      }
    });

    return { all: assignments.length, needGrading, graded, draft };
  }, [assignments]);

  // Handlers for Form Modal (Create / Edit)
  const handleOpenCreateModal = () => {
    setAssignmentToEdit(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (assignment) => {
    setAssignmentToEdit(assignment);
    setIsFormModalOpen(true);
  };

  const handleSaveAssignment = (savedData, isEdit) => {
    if (isEdit) {
      setAssignments((prev) =>
        prev.map((item) => (item.id === savedData.id ? savedData : item))
      );
      if (selectedAssignment && selectedAssignment.id === savedData.id) {
        setSelectedAssignment(savedData);
      }
      showToast(`Tugas "${savedData.title}" berhasil diperbarui.`);
    } else {
      setAssignments((prev) => [savedData, ...prev]);
      showToast(`Tugas "${savedData.title}" berhasil dibuat dan diterbitkan.`);
    }
  };

  // Handlers for Bulk Grading Modal
  const handleOpenGradingModal = (assignment) => {
    setSelectedAssignmentForGrading(assignment);
    setIsGradingModalOpen(true);
  };

  const handleSaveGrading = (updatedAssignment, isPublished) => {
    setAssignments((prev) =>
      prev.map((item) => (item.id === updatedAssignment.id ? updatedAssignment : item))
    );

    if (selectedAssignment && selectedAssignment.id === updatedAssignment.id) {
      setSelectedAssignment(updatedAssignment);
    }

    if (isPublished) {
      showToast(`Nilai tugas "${updatedAssignment.title}" berhasil disimpan dan dipublikasikan ke siswa! 🎉`);
    } else {
      showToast(`Draft penilaian tugas "${updatedAssignment.title}" berhasil disimpan.`, 'info');
    }
  };

  // Handlers for Submission Preview Modal
  const handleOpenSubmissionPreview = (submission, assignment) => {
    setActiveSubmission(submission);
    setPreviewAssignmentContext(assignment);
    setIsPreviewModalOpen(true);
  };

  const handleSaveSingleGrade = (updatedSubmission) => {
    if (!previewAssignmentContext) return;

    setAssignments((prev) =>
      prev.map((item) => {
        if (item.id === previewAssignmentContext.id) {
          const updatedSubmissions = item.submissions.map((sub) =>
            sub.studentId === updatedSubmission.studentId ? updatedSubmission : sub
          );
          const gradedCount = updatedSubmissions.filter((s) => s.isGraded).length;
          const updatedItem = {
            ...item,
            submissions: updatedSubmissions,
            gradedCount,
            status: gradedCount >= item.submittedCount ? 'graded' : 'need_grading'
          };
          if (selectedAssignment && selectedAssignment.id === updatedItem.id) {
            setSelectedAssignment(updatedItem);
          }
          return updatedItem;
        }
        return item;
      })
    );

    showToast(`Nilai untuk ${updatedSubmission.studentName} berhasil disimpan.`);
  };

  // Handlers for Delete Dialog
  const handleOpenDeleteDialog = (assignment) => {
    setAssignmentToDelete(assignment);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = (assignment) => {
    setAssignments((prev) => prev.filter((item) => item.id !== assignment.id));
    if (selectedAssignment && selectedAssignment.id === assignment.id) {
      setSelectedAssignment(null);
    }
    showToast(`Tugas "${assignment.title}" telah dihapus.`, 'info');
  };

  return (
    <Box sx={{ minHeight: '100%' }}>
      {selectedAssignment ? (
        /* DETAIL TUGAS VIEW */
        <AssignmentDetailView
          assignment={selectedAssignment}
          onBack={() => setSelectedAssignment(null)}
          onOpenGrading={handleOpenGradingModal}
          onOpenEdit={handleOpenEditModal}
          onOpenDelete={handleOpenDeleteDialog}
          onPreviewSubmission={handleOpenSubmissionPreview}
        />
      ) : (
        /* MAIN LIST VIEW */
        <Box>
          {/* Control Bar: Class Select, Status Tabs, Search & Action Button */}
          <Box
            sx={{
              p: 2,
              mb: 2.5,
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.grey[200]}`,
              borderRadius: `${borderRadius}px`,
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              gap: 2,
              alignItems: { xs: 'stretch', lg: 'center' },
              justifyContent: 'space-between'
            }}
          >
            {/* Left: Class Dropdown & Status Filter Tabs */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', sm: 'center' }}
              sx={{ flex: 1 }}
            >
              {/* Class Filter Dropdown */}
              <TextField
                select
                size="small"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconFilter size="16px" color={theme.palette.grey[500]} />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: '8px', minWidth: 200, height: 40 }
                }}
              >
                {mockAvailableClasses.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Status Tabs */}
              <Tabs
                value={statusFilter}
                onChange={(e, val) => setStatusFilter(val)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  minHeight: '40px',
                  '& .MuiTab-root': {
                    minHeight: '40px',
                    py: 0.5,
                    px: 1.75,
                    fontWeight: 600,
                    fontSize: '0.84rem',
                    textTransform: 'none'
                  }
                }}
              >
                <Tab label={`Semua (${counts.all})`} value="all" />
                <Tab label={`Perlu Dinilai (${counts.needGrading})`} value="need_grading" />
                <Tab label={`Selesai Dinilai (${counts.graded})`} value="graded" />
                <Tab label={`Draft (${counts.draft})`} value="draft" />
              </Tabs>
            </Stack>

            {/* Right: Search & Create Button */}
            <Stack direction="row" spacing={1.5} alignItems="center">
              <TextField
                size="small"
                placeholder="Cari tugas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size="16px" color={theme.palette.grey[500]} />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: '8px', width: { xs: '100%', sm: 200 }, height: 40 }
                }}
              />

              <AnimateButton>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<IconPlus size="18px" />}
                  onClick={handleOpenCreateModal}
                  sx={{
                    whiteSpace: 'nowrap'
                  }}
                >
                  Buat Tugas Baru
                </Button>
              </AnimateButton>
            </Stack>
          </Box>

          {/* Assignment Table List */}
          <AssignmentListTable
            assignments={filteredAssignments}
            onGrade={handleOpenGradingModal}
            onViewDetail={(item) => setSelectedAssignment(item)}
            onEdit={handleOpenEditModal}
            onDelete={handleOpenDeleteDialog}
            onAddNew={handleOpenCreateModal}
          />
        </Box>
      )}

      {/* 1. Modal Buat & Edit Tugas */}
      <AssignmentFormModal
        open={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        assignmentToEdit={assignmentToEdit}
        onSave={handleSaveAssignment}
      />

      {/* 2. Modal Penilaian Massal Siswa */}
      <BulkGradingModal
        open={isGradingModalOpen}
        onClose={() => setIsGradingModalOpen(false)}
        assignment={selectedAssignmentForGrading}
        onSaveGrading={handleSaveGrading}
        onPreviewSubmission={handleOpenSubmissionPreview}
      />

      {/* 3. Modal Preview Berkas Dokumen Siswa */}
      <SubmissionPreviewModal
        open={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        submission={activeSubmission}
        assignment={previewAssignmentContext}
        onSaveSingleGrade={handleSaveSingleGrade}
      />

      {/* 4. Dialog Konfirmasi Hapus Tugas */}
      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        assignment={assignmentToDelete}
        onConfirmDelete={handleConfirmDelete}
      />

      {/* 5. Feedback Snackbar Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: '10px', fontWeight: 600 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
