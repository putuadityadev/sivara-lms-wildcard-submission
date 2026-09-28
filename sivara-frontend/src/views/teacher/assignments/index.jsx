// ==============================|| ASSIGNMENTS PAGE (PENGELOLAAN & PENILAIAN TUGAS) ||============================== //

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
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
import { getMyCoursesApi, getCourseWithStudentsApi } from 'api/courses';
import {
  getAssignmentByIdApi,
  getAssignmentsByCourseApi,
  getAssignmentSubmissionsApi,
  gradeSubmissionApi,
  bulkGradeSubmissionsApi,
  createAssignmentApi,
  updateAssignmentApi,
  deleteAssignmentApi
} from 'api/assignments';
import { getErrorMessage } from 'utils/errorMessage';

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

// Helper: Map raw submission to frontend model
function mapSubmissionItem(s) {
  const nis = s.student?.nis || s.student?.IDNumber || (s.student?.email ? s.student.email.replace(/\D/g, '') || '-' : '-');
  const isGraded = s.status === 'graded' || (s.grade !== null && s.grade !== undefined) || (s.score !== null && s.score !== undefined);
  const scoreVal = s.grade !== null && s.grade !== undefined ? Number(s.grade) : (s.score !== null && s.score !== undefined ? Number(s.score) : null);
  return {
    id: s.id,
    studentId: s.student?.id || s.studentId || s.id,
    studentName: s.student?.fullName || s.studentName || 'Siswa',
    nis: nis,
    studentNis: nis,
    studentAvatar: s.student?.fullName?.charAt(0) || 'S',
    avatar: s.student?.fullName?.charAt(0) || 'S',
    submittedAt: s.submissionDate || s.submittedAt ? formatIndoDate(s.submissionDate || s.submittedAt) : '-',
    status: s.status || (isGraded ? 'graded' : 'submitted'),
    isGraded: isGraded,
    score: scoreVal,
    feedback: s.feedback || '',
    file: s.filePath
      ? {
          name: s.fileName || s.filePath.split('/').pop() || 'jawaban_siswa.pdf',
          size: 'Tersimpan di Cloud',
          type: 'file',
          url: s.filePath
        }
      : null
  };
}

export default function AssignmentsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const navigate = useNavigate();
  const { assignmentId: routeAssignmentId } = useParams();
  const [searchParams] = useSearchParams();
  const classUrlParam = searchParams.get('class') || 'all';
  const targetAssignmentId = routeAssignmentId || searchParams.get('assignmentId') || searchParams.get('id');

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
      let rawAssignments = [];
      if (courseId !== 'all') {
        const res = await getAssignmentsByCourseApi(courseId);
        if (Array.isArray(res)) rawAssignments = res;
      } else if (courses.length > 0) {
        // Parallel fetch assignments across all courses taught by the teacher
        const results = await Promise.allSettled(
          courses.map((c) => getAssignmentsByCourseApi(c.id))
        );
        rawAssignments = results
          .filter((r) => r.status === 'fulfilled' && Array.isArray(r.value))
          .flatMap((r) => r.value);
      }

      if (rawAssignments.length > 0) {
        const transformed = rawAssignments.map((a) => {
          const totalCount = a.totalSubmissions || (a.submissions ? a.submissions.length : 32);
          const submittedCount = a.submittedCount !== undefined ? a.submittedCount : (a.submissions ? a.submissions.filter((s) => s.status !== 'not_submitted').length : 0);
          const gradedCount = a.gradedCount !== undefined ? a.gradedCount : (a.submissions ? a.submissions.filter((s) => s.status === 'graded' || s.score !== null).length : 0);
          const isGradedAll = submittedCount > 0 && gradedCount >= submittedCount;

          return {
            id: a.id,
            title: a.title,
            description: a.description || '',
            instructions: a.instructions || a.description || '',
            classId: a.courseId,
            className: a.course?.name || 'Kelas',
            subject: a.course?.subject?.name || 'PJOK',
            sessionId: a.sessionId || null,
            sessionTitle: a.session ? `Pertemuan ${a.session.sessionNumber || a.session.number || ''}` : '',
            dueDate: a.dueDate,
            deadline: a.dueDate,
            deadlineFormatted: formatIndoDate(a.dueDate),
            maxScore: a.maxScore || 100,
            submittedCount: submittedCount,
            gradedCount: gradedCount,
            totalCount: totalCount,
            totalStudents: totalCount,
            status: isGradedAll ? 'graded' : 'need_grading',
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
  const handleViewDetail = useCallback(async (assignment) => {
    setLoadingDetail(true);
    try {
      // 1. Fetch real submissions from backend
      const realSubs = await getAssignmentSubmissionsApi(assignment.id);
      let mappedSubs = Array.isArray(realSubs) ? realSubs.map(mapSubmissionItem) : [];

      // 2. Fetch course enrolled students to include unsubmitted students roster
      const courseId = assignment.classId || assignment.courseId || assignment.course?.id;
      if (courseId) {
        try {
          const courseData = await getCourseWithStudentsApi(courseId);
          if (courseData && Array.isArray(courseData.enrolled_students) && courseData.enrolled_students.length > 0) {
            const submittedStudentIds = new Set(mappedSubs.map((s) => s.studentId));
            const unsubmittedStudents = courseData.enrolled_students
              .filter((st) => !submittedStudentIds.has(st.id))
              .map((st) => {
                const nis = st.studentNumber || st.idNumber || (st.email ? st.email.replace(/\D/g, '') || '-' : '-');
                return {
                  id: `unsub-${st.id}`,
                  studentId: st.id,
                  studentName: st.fullName,
                  nis: nis,
                  studentNis: nis,
                  studentAvatar: st.fullName.charAt(0) || 'S',
                  avatar: st.fullName.charAt(0) || 'S',
                  submittedAt: '-',
                  status: 'not_submitted',
                  isGraded: false,
                  score: null,
                  feedback: '',
                  file: null
                };
              });
            mappedSubs = [...mappedSubs, ...unsubmittedStudents];
          }
        } catch (courseErr) {
          console.warn('Could not fetch enrolled students for assignment detail:', courseErr);
        }
      }

      const gradedCount = mappedSubs.filter((sub) => sub.isGraded).length;
      const submittedCount = mappedSubs.filter((sub) => sub.status !== 'not_submitted').length;
      setSelectedAssignment({
        ...assignment,
        submissions: mappedSubs,
        submittedCount: submittedCount,
        gradedCount: gradedCount,
        totalCount: mappedSubs.length,
        status: gradedCount >= submittedCount && submittedCount > 0 ? 'graded' : 'need_grading'
      });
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
  }, []);

  // Handle direct navigation via route param /teacher/assignments/:assignmentId or query param
  useEffect(() => {
    if (!targetAssignmentId) return;
    let isMounted = true;

    async function loadSpecificAssignment() {
      if (selectedAssignment && selectedAssignment.id === targetAssignmentId) return;

      // 1. Try finding in existing assignments list
      const existing = assignments.find((a) => a.id === targetAssignmentId);
      if (existing) {
        handleViewDetail(existing);
        return;
      }

      // 2. Otherwise fetch by ID directly from API
      try {
        setLoadingDetail(true);
        const res = await getAssignmentByIdApi(targetAssignmentId);
        if (!isMounted || !res) return;

        const totalCount = res.totalSubmissions || (res.submissions ? res.submissions.length : 32);
        const submittedCount = res.submittedCount !== undefined ? res.submittedCount : (res.submissions ? res.submissions.filter((s) => s.status !== 'not_submitted').length : 0);
        const gradedCount = res.gradedCount !== undefined ? res.gradedCount : (res.submissions ? res.submissions.filter((s) => s.status === 'graded' || s.score !== null).length : 0);
        const isGradedAll = submittedCount > 0 && gradedCount >= submittedCount;

        const formatted = {
          id: res.id,
          title: res.title,
          description: res.description || '',
          instructions: res.instructions || res.description || '',
          classId: res.courseId,
          className: res.course?.name || 'Kelas',
          subject: res.course?.subject?.name || 'PJOK',
          sessionId: res.sessionId || null,
          sessionTitle: res.session ? `Pertemuan ${res.session.sessionNumber || res.session.number || ''}` : '',
          dueDate: res.dueDate,
          deadline: res.dueDate,
          deadlineFormatted: formatIndoDate(res.dueDate),
          maxScore: res.maxScore || 100,
          submittedCount,
          gradedCount,
          totalCount,
          totalStudents: totalCount,
          status: isGradedAll ? 'graded' : 'need_grading',
          submissions: []
        };

        if (isMounted) {
          handleViewDetail(formatted);
        }
      } catch (err) {
        console.error('Failed to load specific assignment:', err);
      } finally {
        if (isMounted) setLoadingDetail(false);
      }
    }

    loadSpecificAssignment();
    return () => {
      isMounted = false;
    };
  }, [targetAssignmentId, assignments, selectedAssignment, handleViewDetail]);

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
        const targetCourseId = savedData.classId || courses[0]?.id;
        if (!targetCourseId) {
          throw new Error('Silakan pilih kelas terlebih dahulu untuk menerbitkan tugas.');
        }

        await createAssignmentApi({
          title: savedData.title,
          description: savedData.instructions,
          courseId: targetCourseId,
          dueDate: savedData.deadline || new Date(Date.now() + 7 * 86400000).toISOString(),
          instructions: savedData.instructions,
          maxScore: Number(savedData.maxScore) || 100
        });
        showToast(`Tugas "${savedData.title}" berhasil dibuat dan diterbitkan! 🎉`);
      }

      await loadAssignments(selectedClass);
    } catch (err) {
      console.error('Error saving assignment:', err);
      showToast(getErrorMessage(err, 'Gagal menyimpan penugasan.'), 'error');
    }
  };

  // Handlers for Bulk Grading Modal
  const handleOpenGradingModal = async (assignment) => {
    let targetAssignment = assignment;
    if (!assignment.submissions || assignment.submissions.length === 0) {
      try {
        const realSubs = await getAssignmentSubmissionsApi(assignment.id);
        let mappedSubs = Array.isArray(realSubs) ? realSubs.map(mapSubmissionItem) : [];

        const courseId = assignment.classId || assignment.courseId || assignment.course?.id;
        if (courseId) {
          try {
            const courseData = await getCourseWithStudentsApi(courseId);
            if (courseData && Array.isArray(courseData.enrolled_students) && courseData.enrolled_students.length > 0) {
              const submittedStudentIds = new Set(mappedSubs.map((s) => s.studentId));
              const unsubmittedStudents = courseData.enrolled_students
                .filter((st) => !submittedStudentIds.has(st.id))
                .map((st) => {
                  const nis = st.studentNumber || st.idNumber || (st.email ? st.email.replace(/\D/g, '') || '-' : '-');
                  return {
                    id: `unsub-${st.id}`,
                    studentId: st.id,
                    studentName: st.fullName,
                    nis: nis,
                    studentNis: nis,
                    studentAvatar: st.fullName.charAt(0) || 'S',
                    avatar: st.fullName.charAt(0) || 'S',
                    submittedAt: '-',
                    status: 'not_submitted',
                    isGraded: false,
                    score: null,
                    feedback: '',
                    file: null
                  };
                });
              mappedSubs = [...mappedSubs, ...unsubmittedStudents];
            }
          } catch (courseErr) {
            console.warn('Could not fetch enrolled students for grading modal:', courseErr);
          }
        }

        const gradedCount = mappedSubs.filter((sub) => sub.isGraded).length;
        const submittedCount = mappedSubs.filter((sub) => sub.status !== 'not_submitted').length;
        targetAssignment = {
          ...assignment,
          submissions: mappedSubs,
          submittedCount,
          gradedCount,
          totalCount: mappedSubs.length,
          status: gradedCount >= submittedCount && submittedCount > 0 ? 'graded' : 'need_grading'
        };
      } catch (err) {
        console.error('Error fetching submissions for grading modal:', err);
      }
    }
    setSelectedAssignmentForGrading(targetAssignment);
    setIsGradingModalOpen(true);
  };

  const handleSaveGrading = async (updatedAssignment, isPublished) => {
    try {
      const submissions = updatedAssignment.submissions || [];
      const gradesPayload = submissions
        .filter((sub) => sub.status !== 'not_submitted')
        .filter((sub) => (sub.currentScore !== '' && sub.currentScore !== null && sub.currentScore !== undefined) || (sub.score !== null && sub.score !== undefined))
        .map((sub) => ({
          submissionId: sub.id,
          score: Number(sub.score !== null && sub.score !== undefined ? sub.score : sub.currentScore),
          feedback: sub.feedback || sub.currentFeedback || 'Selesai dinilai.',
          status: 'graded'
        }));

      if (gradesPayload.length > 0) {
        try {
          // 1. Atomic bulk grade API
          await bulkGradeSubmissionsApi(updatedAssignment.id, gradesPayload);
        } catch (bulkErr) {
          console.warn('Bulk grading API fallback to concurrent grading:', bulkErr);
          // 2. Fallback to concurrent Promise.allSettled
          await Promise.allSettled(
            gradesPayload.map((g) =>
              gradeSubmissionApi(g.submissionId, {
                score: g.score,
                feedback: g.feedback,
                status: g.status
              })
            )
          );
        }
      }

      // Optimistically update selectedAssignment locally first to prevent empty fallback
      if (selectedAssignment && selectedAssignment.id === updatedAssignment.id) {
        setSelectedAssignment(updatedAssignment);
        await handleViewDetail(updatedAssignment);
      }
      await loadAssignments(selectedClass);

      if (isPublished) {
        showToast(`Nilai tugas "${updatedAssignment.title}" berhasil disimpan dan dipublikasikan ke siswa! 🎉`);
      } else {
        showToast(`Draft penilaian tugas "${updatedAssignment.title}" berhasil disimpan.`, 'info');
      }
    } catch (err) {
      console.error('Error saving bulk grades:', err);
      showToast(getErrorMessage(err, 'Gagal menyimpan nilai massal.'), 'error');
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

      // Update selectedAssignment directly so submissions are NOT wiped
      setSelectedAssignment((prev) => {
        if (!prev || prev.id !== previewAssignmentContext.id) return prev;
        const currentSubs = prev.submissions || [];
        const updatedSubs = currentSubs.map((sub) =>
          sub.id === updatedSubmission.id || sub.studentId === updatedSubmission.studentId
            ? { ...sub, ...updatedSubmission, isGraded: true, status: 'graded', score: Number(updatedSubmission.score) }
            : sub
        );
        const gradedCount = updatedSubs.filter((s) => s.isGraded).length;
        const submittedCount = updatedSubs.filter((s) => s.status !== 'not_submitted').length;
        return {
          ...prev,
          submissions: updatedSubs,
          gradedCount,
          submittedCount,
          status: gradedCount >= submittedCount && submittedCount > 0 ? 'graded' : 'need_grading'
        };
      });

      // Update assignments list summary counts
      setAssignments((prev) =>
        prev.map((item) => {
          if (item.id === previewAssignmentContext.id) {
            const nextGradedCount = (item.gradedCount || 0) + 1;
            return {
              ...item,
              gradedCount: nextGradedCount,
              status: nextGradedCount >= item.submittedCount ? 'graded' : 'need_grading'
            };
          }
          return item;
        })
      );

      showToast(`Nilai untuk ${updatedSubmission.studentName} berhasil disimpan.`);
    } catch (err) {
      console.error('Error saving single grade:', err);
      showToast(getErrorMessage(err, 'Gagal menyimpan nilai siswa.'), 'error');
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
      showToast(getErrorMessage(err, 'Gagal menghapus penugasan.'), 'error');
    }
  };

  // Available classes for dropdown
  const classDropdownOptions = useMemo(() => {
    return courses;
  }, [courses]);

  return (
    <Box sx={{ minHeight: '100%' }}>
      {loadingDetail ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
          <CircularProgress size={36} />
        </Box>
      ) : selectedAssignment ? (
        /* DETAIL TUGAS VIEW */
        <AssignmentDetailView
          assignment={selectedAssignment}
          onBack={() => {
            setSelectedAssignment(null);
            if (routeAssignmentId) {
              navigate('/teacher/assignments');
            }
          }}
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
                disabled={loadingCourses}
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
        courses={courses}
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
        assignment={previewAssignmentContext}
        onSaveSingleGrade={handleSaveSingleGrade}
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
