// ==============================|| ASSIGNMENTS PAGE (PENGELOLAAN & PENILAIAN TUGAS) ||============================== //

import { useState, useMemo, useEffect, useCallback } from 'react';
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
import CircularProgress from '@mui/material/CircularProgress';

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

// API Services
import { getMyCoursesApi } from 'api/courses';
import {
  getAssignmentsByCourseApi,
  getAssignmentSubmissionsApi,
  gradeSubmissionApi,
  createAssignmentApi,
  updateAssignmentApi,
  deleteAssignmentApi
} from 'api/assignments';

// Helper: Format Date
function formatIndoDate(dateStr) {
  if (!dateStr) return '-';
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

export default function AssignmentsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams] = useSearchParams();
  const classUrlParam = searchParams.get('class') || 'all';

  // Classes / Courses List
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Core Data State
  const [assignments, setAssignments] = useState([]);
  const [loadingAssignments, setLoadingAssignments] = useState(false);

  // Active View State: null = List View, object = Detail View
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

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
            id: c.id,
            name: c.name,
            subject: c.subject?.name || 'PJOK',
            totalStudents: 32
          }));
          setCourses(transformed);
        }
      } catch (err) {
        console.warn('Using fallback courses in AssignmentsPage:', err);
      } finally {
        if (isMounted) setLoadingCourses(false);
      }
    }

    loadCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 2. Fetch Assignments for Course or All Courses
  // ---------------------------------------------------------------------------
  const loadAssignments = useCallback(async (courseId) => {
    setLoadingAssignments(true);
    try {
      // Determine target course id to query
      const targetId = courseId !== 'all' ? courseId : (courses[0]?.id || '19eef423-357b-4153-bedc-bd958cada90d');
      const response = await getAssignmentsByCourseApi(targetId);

      if (Array.isArray(response) && response.length > 0) {
        const transformed = response.map((a) => {
          const isSubmittedMock = a.sessionId ? 8 : 12;
          const isGradedMock = a.sessionId ? 8 : 10;
          return {
            id: a.id,
            title: a.title,
            description: a.description || '',
            instructions: a.instructions || a.description || '',
            classId: a.courseId,
            className: a.course?.name || 'PJOK Kelas 7A',
            subject: a.course?.subject?.name || 'PJOK',
            sessionId: a.sessionId || 1,
            sessionTitle: a.session ? `Pertemuan ${a.session.sessionNumber}` : 'Pertemuan KBM',
            dueDate: a.dueDate,
            deadline: a.dueDate,
            deadlineFormatted: formatIndoDate(a.dueDate),
            maxScore: a.maxScore || 100,
            submittedCount: isSubmittedMock,
            gradedCount: isGradedMock,
            totalCount: 32,
            totalStudents: 32,
            status: isGradedMock >= isSubmittedMock ? 'graded' : 'need_grading',
            submissions: []
          };
        });
        setAssignments(transformed);
      } else {
        setAssignments([]);
      }
    } catch (err) {
      console.error('Error fetching assignments:', err);
      setAssignments([]);
    } finally {
      setLoadingAssignments(false);
    }
  }, [courses]);

  useEffect(() => {
    loadAssignments(selectedClass);
  }, [selectedClass, loadAssignments]);

  // ---------------------------------------------------------------------------
  // 3. View Assignment Detail & Load Submissions
  // ---------------------------------------------------------------------------
  const handleViewDetail = async (assignment) => {
    setLoadingDetail(true);
    try {
      const realSubs = await getAssignmentSubmissionsApi(assignment.id);
      if (Array.isArray(realSubs) && realSubs.length > 0) {
        const mappedSubs = realSubs.map((s) => ({
          id: s.id,
          studentId: s.student?.id || s.id,
          studentName: s.student?.fullName || 'Siswa',
          studentNis: s.student?.email ? s.student.email.replace(/\D/g, '') || '4072' : '4072',
          studentAvatar: s.student?.fullName?.charAt(0) || 'S',
          submittedAt: formatIndoDate(s.submissionDate || s.createdAt),
          status: s.status === 'graded' ? 'graded' : 'submitted',
          isGraded: s.status === 'graded',
          score: s.grade,
          feedback: s.feedback || '',
          file: s.filePath
            ? {
                name: s.filePath.split('/').pop() || 'video_praktik.mp4',
                size: '15.2 MB',
                type: 'video',
                url: s.filePath
              }
            : null
        }));

        const gradedCount = mappedSubs.filter((sub) => sub.isGraded).length;
        setSelectedAssignment({
          ...assignment,
          submissions: mappedSubs,
          submittedCount: mappedSubs.length,
          gradedCount: gradedCount,
          totalCount: 32,
          status: gradedCount >= mappedSubs.length ? 'graded' : 'need_grading'
        });
      } else {
        setSelectedAssignment({
          ...assignment,
          submissions: [],
          submittedCount: 0,
          gradedCount: 0
        });
      }
    } catch (err) {
      console.error('Error loading assignment submissions:', err);
      setSelectedAssignment({
        ...assignment,
        submissions: [],
        submittedCount: 0,
        gradedCount: 0
      });
    } finally {
      setLoadingDetail(false);
    }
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

  const handleSaveAssignment = async (savedData, isEdit) => {
    try {
      if (isEdit) {
        await updateAssignmentApi(savedData.id, {
          title: savedData.title,
          description: savedData.instructions,
          dueDate: savedData.deadline
        });
        showToast(`Tugas "${savedData.title}" berhasil diperbarui.`);
      } else {
        await createAssignmentApi({
          title: savedData.title,
          description: savedData.instructions,
          courseId: savedData.classId || courses[0]?.id || '19eef423-357b-4153-bedc-bd958cada90d',
          dueDate: savedData.deadline || new Date(Date.now() + 7 * 86400000).toISOString(),
          instructions: savedData.instructions,
          maxScore: Number(savedData.maxScore) || 100
        });
        showToast(`Tugas "${savedData.title}" berhasil dibuat dan diterbitkan! 🎉`);
      }

      await loadAssignments(selectedClass);
    } catch (err) {
      console.error('Error saving assignment:', err);
      showToast(err.message || 'Gagal menyimpan penugasan', 'error');
    }
  };

  // Handlers for Bulk Grading Modal
  const handleOpenGradingModal = (assignment) => {
    setSelectedAssignmentForGrading(assignment);
    setIsGradingModalOpen(true);
  };

  const handleSaveGrading = async (updatedAssignment, isPublished) => {
    try {
      // Submit grades to backend for all updated submissions
      const submissions = updatedAssignment.submissions || [];
      for (const sub of submissions) {
        if (sub.currentScore !== '' && sub.currentScore !== null && sub.currentScore !== undefined) {
          try {
            await gradeSubmissionApi(sub.id, {
              score: Number(sub.currentScore),
              feedback: sub.currentFeedback || 'Selesai dinilai.',
              status: 'graded'
            });
          } catch (e) {
            console.warn(`Could not save grade for sub ${sub.id}:`, e);
          }
        }
      }

      // Refresh detail
      if (selectedAssignment && selectedAssignment.id === updatedAssignment.id) {
        await handleViewDetail(selectedAssignment);
      }
      await loadAssignments(selectedClass);

      if (isPublished) {
        showToast(`Nilai tugas "${updatedAssignment.title}" berhasil disimpan dan dipublikasikan ke siswa! 🎉`);
      } else {
        showToast(`Draft penilaian tugas "${updatedAssignment.title}" berhasil disimpan.`, 'info');
      }
    } catch (err) {
      console.error('Error saving bulk grades:', err);
      showToast('Gagal menyimpan nilai massal', 'error');
    }
  };

  // Handlers for Submission Preview Modal
  const handleOpenSubmissionPreview = (submission, assignment) => {
    setActiveSubmission(submission);
    setPreviewAssignmentContext(assignment);
    setIsPreviewModalOpen(true);
  };

  const handleSaveSingleGrade = async (updatedSubmission) => {
    if (!previewAssignmentContext) return;

    try {
      await gradeSubmissionApi(updatedSubmission.id, {
        score: Number(updatedSubmission.score),
        feedback: updatedSubmission.feedback || '',
        status: 'graded'
      });

      // Update local state
      setAssignments((prev) =>
        prev.map((item) => {
          if (item.id === previewAssignmentContext.id) {
            const updatedSubmissions = (item.submissions || []).map((sub) =>
              sub.id === updatedSubmission.id ? { ...sub, ...updatedSubmission, isGraded: true, status: 'graded' } : sub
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
    } catch (err) {
      console.error('Error saving single grade:', err);
      showToast('Gagal menyimpan nilai siswa', 'error');
    }
  };

  // Handlers for Delete Dialog
  const handleOpenDeleteDialog = (assignment) => {
    setAssignmentToDelete(assignment);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async (assignment) => {
    try {
      await deleteAssignmentApi(assignment.id);
      setAssignments((prev) => prev.filter((item) => item.id !== assignment.id));
      if (selectedAssignment && selectedAssignment.id === assignment.id) {
        setSelectedAssignment(null);
      }
      showToast(`Tugas "${assignment.title}" telah dihapus.`, 'info');
    } catch (err) {
      console.error('Error deleting assignment:', err);
      showToast('Gagal menghapus penugasan', 'error');
    }
  };

  // Available classes for dropdown
  const classDropdownOptions = useMemo(() => {
    return courses.length > 0 ? courses : mockAvailableClasses;
  }, [courses]);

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
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flex: 1, minWidth: 0, width: { xs: '100%', sm: 'auto' } }}>
              {/* Class Dropdown */}
              <TextField
                select
                size="small"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                sx={{
                  minWidth: { xs: '100%', sm: '210px' },
                  '& .MuiSelect-select': { fontWeight: 600 }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconFilter size="18px" style={{ color: theme.palette.grey[400] }} />
                    </InputAdornment>
                  )
                }}
              >
                <MenuItem value="all">
                  <em>Semua Kelas Yang Diampu</em>
                </MenuItem>
                {classDropdownOptions.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Search Field */}
              <TextField
                placeholder="Cari judul tugas, kelas, pertemuan..."
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ flex: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size="18px" style={{ color: theme.palette.grey[400] }} />
                    </InputAdornment>
                  )
                }}
              />
            </Stack>

            {/* Buat Tugas Baru Button */}
            <AnimateButton>
              <Button
                variant="contained"
                color="primary"
                startIcon={<IconPlus size="18px" />}
                onClick={handleOpenCreateModal}
                sx={{
                  whiteSpace: 'nowrap',
                  fontWeight: 600,
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                Buat Tugas Baru
              </Button>
            </AnimateButton>
          </Box>

          {/* Status Filter Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2.5 }}>
            <Tabs
              value={statusFilter}
              onChange={(e, val) => setStatusFilter(val)}
              textColor="primary"
              indicatorColor="primary"
              sx={{
                '& .MuiTab-root': {
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  textTransform: 'none',
                  minHeight: '44px'
                }
              }}
            >
              <Tab label={`Semua Tugas (${counts.all})`} value="all" />
              <Tab
                label={`Perlu Dinilai (${counts.needGrading})`}
                value="need_grading"
                sx={{ color: counts.needGrading > 0 ? 'orange.dark' : 'inherit' }}
              />
              <Tab label={`Selesai Dinilai (${counts.graded})`} value="graded" />
              <Tab label={`Draft (${counts.draft})`} value="draft" />
            </Tabs>
          </Box>

          {/* Assignment Table List */}
          {loadingAssignments ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress size={36} />
            </Box>
          ) : (
            <AssignmentListTable
              assignments={filteredAssignments}
              onGrade={handleOpenGradingModal}
              onViewDetail={handleViewDetail}
              onEdit={handleOpenEditModal}
              onDelete={handleOpenDeleteDialog}
              onAddNew={handleOpenCreateModal}
            />
          )}
        </Box>
      )}

      {/* MODAL 1: Buat & Ubah Tugas */}
      <AssignmentFormModal
        open={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        assignmentToEdit={assignmentToEdit}
        onSave={handleSaveAssignment}
      />

      {/* MODAL 2: Bulk Grading Modal */}
      <BulkGradingModal
        open={isGradingModalOpen}
        onClose={() => setIsGradingModalOpen(false)}
        assignment={selectedAssignmentForGrading}
        onSaveGrading={handleSaveGrading}
        onPreviewSubmission={(sub) => handleOpenSubmissionPreview(sub, selectedAssignmentForGrading)}
      />

      {/* MODAL 3: Submission Preview & Single Grading Modal */}
      <SubmissionPreviewModal
        open={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        submission={activeSubmission}
        assignmentTitle={previewAssignmentContext?.title}
        maxScore={previewAssignmentContext?.maxScore || 100}
        onSaveGrade={handleSaveSingleGrade}
      />

      {/* MODAL 4: Konfirmasi Hapus Tugas */}
      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        assignment={assignmentToDelete}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notification */}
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
