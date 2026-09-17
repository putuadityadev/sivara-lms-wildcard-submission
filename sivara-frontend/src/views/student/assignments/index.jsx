// ==============================|| SIVARA LMS — STUDENT ASSIGNMENTS VIEW (MOBILE FIRST) ||============================== //

import { useState, useEffect, useCallback } from 'react';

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
  IconClock,
  IconCheck,
  IconAward,
  IconClipboardCheck
} from '@tabler/icons-react';

import { TaskIllustration } from 'ui-component/illustrations/MetricIllustrations';

// student mobile components
import AssignmentCard from '../components/AssignmentCard';
import AssignmentDetailModal from '../components/AssignmentDetailModal';

// API Services
import {
  getMyAssignmentsApi,
  getMySubmissionsApi,
  submitAssignmentApi
} from 'api/assignments';
import useAuth from 'hooks/useAuth';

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

export default function StudentAssignments() {
  const { user } = useAuth();

  // Assignments state
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'submitted' | 'graded'

  // Modal State
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Snackbar Toast
  const [toastMessage, setToastMessage] = useState(null);
  const [toastSeverity, setToastSeverity] = useState('success');

  // ---------------------------------------------------------------------------
  // Load Student Assignments & Submissions from API
  // ---------------------------------------------------------------------------
  const loadStudentAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const [asgRes, subRes] = await Promise.all([
        getMyAssignmentsApi(),
        getMySubmissionsApi()
      ]);

      const asgList = Array.isArray(asgRes) ? asgRes : (asgRes?.data || []);
      const subList = Array.isArray(subRes) ? subRes : (subRes?.data || []);

      if (asgList.length > 0) {
        const combined = asgList.map((a) => {
          const matchSub = subList.find(
            (s) => s.assignment?.id === a.id || s.assignmentId === a.id
          );

          const isGraded = matchSub && (matchSub.status === 'graded' || (matchSub.score !== null && matchSub.score !== undefined));
          const isSubmitted = matchSub && !isGraded && matchSub.status !== 'not_submitted';

          let status = 'pending';
          let statusLabel = 'Perlu Dikerjakan';
          if (isGraded) {
            status = 'graded';
            statusLabel = 'Sudah Dinilai';
          } else if (isSubmitted) {
            status = 'submitted';
            statusLabel = 'Sudah Dikumpulkan';
          }

          const dueDateObj = new Date(a.dueDate);
          const isUrgent = status === 'pending' && dueDateObj.getTime() - Date.now() < 3 * 86400000;

          return {
            id: a.id,
            title: a.title,
            subject: a.course?.subject?.name || a.course?.name || 'Mata Pelajaran',
            teacher: a.course?.teacher?.fullName || a.teacher?.fullName || 'Guru Pengampu',
            dueDate: a.dueDate,
            deadline: formatIndoDate(a.dueDate),
            status: status,
            statusLabel: statusLabel,
            isUrgent: isUrgent,
            topic: a.description ? a.description.substring(0, 60) : (a.title || 'Penugasan Pembelajaran'),
            instructions: a.instructions || a.description || 'Lakukan tugas sesuai arahan guru pengampu.',
            maxScore: a.maxScore || 100,
            grade: matchSub?.score ?? matchSub?.grade ?? null,
            feedback: matchSub?.feedback || null,
            submittedAt: matchSub?.submittedAt ? formatIndoDate(matchSub.submittedAt) : matchSub?.createdAt ? formatIndoDate(matchSub.createdAt) : null,
            submittedFile: matchSub?.filePath
              ? {
                  name: matchSub.fileName || matchSub.filePath.split('/').pop() || 'berkas_tugas',
                  url: matchSub.filePath
                }
              : null,
            studentNote: matchSub?.submissionText || ''
          };
        });

        setAssignments(combined);
      } else {
        setAssignments([]);
      }
    } catch (err) {
      console.error('Error loading student assignments:', err);
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudentAssignments();
  }, [loadStudentAssignments]);

  // Counts for filter pills
  const pendingCount = assignments.filter((a) => a.status === 'pending').length;
  const submittedCount = assignments.filter((a) => a.status === 'submitted').length;
  const gradedCount = assignments.filter((a) => a.status === 'graded').length;

  // Filter logic
  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.teacher.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.topic && a.topic.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return a.status === 'pending';
    if (statusFilter === 'submitted') return a.status === 'submitted';
    if (statusFilter === 'graded') return a.status === 'graded';
    return true;
  });

  const handleOpenDetail = (item) => setSelectedAssignment(item);

  // Submit Assignment to Backend
  const handleAssignmentSubmitted = async (id, file, note) => {
    try {
      const actualFile = file instanceof File ? file : file?.fileObj instanceof File ? file.fileObj : null;
      let payload;
      if (actualFile) {
        payload = new FormData();
        payload.append('assignmentId', id);
        payload.append('submissionText', note || '');
        payload.append('file', actualFile);
      } else {
        payload = {
          assignmentId: id,
          submissionText: note || ''
        };
      }

      await submitAssignmentApi(payload);

      setToastMessage('Tugas berhasil dikumpulkan ke guru pengampu! 🎉');
      setToastSeverity('success');
      await loadStudentAssignments();
    } catch (err) {
      console.error('Error submitting assignment:', err);
      const msg = err?.response?.data?.message || err?.message || 'Gagal mengumpulkan tugas. Silakan coba kembali.';
      setToastMessage(Array.isArray(msg) ? msg.join(', ') : msg);
      setToastSeverity('error');
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* 1. Header Row */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '1.05rem', color: 'grey.900' }}>
            Tugas & Penugasan
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 400 }}>
            {user?.className || 'Siswa Sivara'} • Penugasan Belajar
          </Typography>
        </Box>

        {pendingCount > 0 ? (
          <Chip
            icon={<IconClock size="12px" color="#d84315" />}
            label={`${pendingCount} Perlu Dikerjakan`}
            size="small"
            sx={{
              bgcolor: 'orange.light',
              color: 'orange.dark',
              fontWeight: 500,
              fontSize: '0.68rem',
              height: '24px',
              borderRadius: '6px'
            }}
          />
        ) : (
          <Chip
            icon={<IconCheck size="12px" color="#2e7d32" />}
            label="Semua Tuntas"
            size="small"
            sx={{
              bgcolor: 'success.light',
              color: 'success.dark',
              fontWeight: 500,
              fontSize: '0.68rem',
              height: '24px',
              borderRadius: '6px'
            }}
          />
        )}
      </Stack>

      <Stack spacing={2}>
        {/* 2. Search Input */}
        <TextField
          fullWidth
          size="small"
          placeholder="Cari judul tugas, mapel, atau topik..."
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

        {/* 3. Filter Category Pills */}
        <Box
          sx={{
            display: 'flex',
            overflowX: 'auto',
            gap: 1,
            py: 0.5,
            px: 0.25,
            flexWrap: 'nowrap',
            WebkitOverflowScrolling: 'touch',
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {[
            { key: 'all', label: `Semua (${assignments.length})` },
            { key: 'pending', label: `Perlu Dikerjakan (${pendingCount})` },
            { key: 'submitted', label: `Terkirim (${submittedCount})` },
            { key: 'graded', label: `Dinilai (${gradedCount})` }
          ].map((cat) => (
            <Chip
              key={cat.key}
              label={cat.label}
              onClick={() => setStatusFilter(cat.key)}
              clickable
              size="small"
              sx={{
                fontWeight: statusFilter === cat.key ? 600 : 500,
                fontSize: '0.75rem',
                height: '32px',
                borderRadius: '20px',
                flexShrink: 0,
                px: 1,
                bgcolor: statusFilter === cat.key ? 'primary.main' : 'background.paper',
                color: statusFilter === cat.key ? 'primary.contrastText' : 'grey.700',
                border: '1px solid',
                borderColor: statusFilter === cat.key ? 'primary.main' : 'grey.200',
                '&:hover': {
                  bgcolor: statusFilter === cat.key ? 'primary.dark' : 'grey.50'
                }
              }}
            />
          ))}
        </Box>

        {/* 4. Assignment Cards Feed */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={32} />
          </Box>
        ) : filteredAssignments.length === 0 ? (
          <Card
            elevation={0}
            sx={{
              p: 4,
              textAlign: 'center',
              border: '1px solid',
              borderColor: 'grey.200',
              borderRadius: '16px',
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 220
            }}
          >
            <TaskIllustration width="64" height="64" />
            <Typography variant="body1" sx={{ fontWeight: 600, color: 'grey.800', mt: 2, mb: 0.5 }}>
              Tidak Ada Tugas
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', maxWidth: 280 }}>
              {statusFilter === 'all'
                ? 'Belum ada tugas yang diberikan oleh bapak/ibu guru.'
                : `Tidak ada tugas dengan status "${statusFilter}".`}
            </Typography>
          </Card>
        ) : (
          <Stack spacing={1.5}>
            {filteredAssignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                onClick={() => handleOpenDetail(assignment)}
              />
            ))}
          </Stack>
        )}
      </Stack>

      {/* 5. Mobile Bottom Sheet Detail & Submission Modal */}
      <AssignmentDetailModal
        open={Boolean(selectedAssignment)}
        onClose={() => setSelectedAssignment(null)}
        assignment={selectedAssignment}
        onAssignmentSubmitted={handleAssignmentSubmitted}
      />

      {/* 6. Success / Feedback Toast */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity={toastSeverity}
          variant="filled"
          sx={{ width: '100%', borderRadius: '10px', fontWeight: 500, fontSize: '0.8rem' }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
