// ==============================|| SIVARA LMS — STUDENT EXAMS PORTAL VIEW (MOBILE FIRST) ||============================== //

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';

// assets & icons
import {
  IconFileCheck,
  IconKey,
  IconClock,
  IconCheck,
  IconSearch,
  IconArrowRight
} from '@tabler/icons-react';

import useAuth from 'hooks/useAuth';
import { getStudentExamsApi, startStudentExamApi } from 'api/exams';
import ExamCard from '../components/ExamCard';
import { getErrorMessage } from 'utils/errorMessage';

export default function StudentExams() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'available' | 'ongoing' | 'completed'


  // Dialog Token Prompt for specific exam card
  const [tokenPromptExam, setTokenPromptExam] = useState(null);
  const [tokenPromptValue, setTokenPromptValue] = useState('');
  const [isSubmittingTokenPrompt, setIsSubmittingTokenPrompt] = useState(false);
  const [tokenPromptError, setTokenPromptError] = useState('');

  // Feedback Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });
  const handleCloseToast = () => setToast((prev) => ({ ...prev, open: false }));

  // Load student exams
  const loadExams = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getStudentExamsApi();
      const list = Array.isArray(res) ? res : res?.data || [];
      setExams(list);
    } catch (err) {
      console.warn('Failed to load student exams:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);



  // Card click handler
  const handleStartExamClick = async (exam) => {
    const isOngoing =
      exam.display_status === 'ongoing' ||
      exam.session?.status === 'ONGOING' ||
      exam.session?.status === 'IN_PROGRESS';

    const isSubmitted =
      exam.display_status === 'submitted' ||
      exam.display_status === 'graded' ||
      exam.display_status === 'late_submitted' ||
      exam.session?.status === 'SUBMITTED' ||
      exam.session?.status === 'GRADED';

    if (isSubmitted) {
      showToast('Anda telah menyelesaikan dan mengumpulkan ujian ini.', 'info');
      return;
    }

    // If session is already ongoing, proceed directly to full-page runner
    if (isOngoing) {
      navigate(`/student/exams/${exam.id}`);
      return;
    }

    // If exam requires a token, prompt the student for it
    if (exam.has_token) {
      setTokenPromptExam(exam);
      setTokenPromptValue('');
      setTokenPromptError('');
      return;
    }

    // Tokenless exam: call start directly, then navigate to full-page runner
    try {
      await startStudentExamApi(exam.id, '');
    } catch (err) {
      console.warn('Tokenless auto-start notice:', err);
    }
    navigate(`/student/exams/${exam.id}`);
  };

  // Confirm Token from Modal Prompt
  const handleConfirmTokenPrompt = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!tokenPromptExam) return;

    const cleanToken = tokenPromptValue.trim().toUpperCase();
    if (!cleanToken) {
      setTokenPromptError('Silakan masukkan token ujian yang diberikan guru.');
      return;
    }

    setIsSubmittingTokenPrompt(true);
    setTokenPromptError('');
    try {
      await startStudentExamApi(tokenPromptExam.id, cleanToken);
      const targetExamId = tokenPromptExam.id;
      setTokenPromptExam(null);
      setTokenPromptValue('');
      navigate(`/student/exams/${targetExamId}`);
    } catch (err) {
      console.warn('Token verification error:', err);
      setTokenPromptError(getErrorMessage(err, 'Token ujian salah atau belum dibuka oleh pengawas.'));
    } finally {
      setIsSubmittingTokenPrompt(false);
    }
  };

  const handleExamSubmitted = () => {
    showToast('Ujian berhasil dikirim! Menunggu kalkulasi nilai.', 'success');
    loadExams();
  };

  // Status counts for category chips
  const { availableCount, ongoingCount, completedCount } = useMemo(() => {
    let available = 0;
    let ongoing = 0;
    let completed = 0;

    exams.forEach((ex) => {
      const isOngoing =
        ex.display_status === 'ongoing' ||
        ex.session?.status === 'ONGOING' ||
        ex.session?.status === 'IN_PROGRESS';
      const isSubmitted =
        ex.display_status === 'submitted' ||
        ex.display_status === 'graded' ||
        ex.display_status === 'late_submitted' ||
        ex.session?.status === 'SUBMITTED' ||
        ex.session?.status === 'GRADED';

      if (isOngoing) {
        ongoing++;
      } else if (isSubmitted) {
        completed++;
      } else if (ex.display_status !== 'expired' && ex.display_status !== 'missed' && ex.display_status !== 'upcoming') {
        available++;
      }
    });

    return { availableCount: available, ongoingCount: ongoing, completedCount: completed };
  }, [exams]);

  // Filtered exams
  const filteredExams = useMemo(() => {
    return exams.filter((ex) => {
      // 1. Search Query
      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const titleMatch = ex.title?.toLowerCase().includes(q);
        const subjectMatch = ex.subject?.name?.toLowerCase().includes(q);
        const descMatch = ex.description?.toLowerCase().includes(q);
        if (!titleMatch && !subjectMatch && !descMatch) return false;
      }

      // 2. Status Filter
      const isOngoing =
        ex.display_status === 'ongoing' ||
        ex.session?.status === 'ONGOING' ||
        ex.session?.status === 'IN_PROGRESS';
      const isSubmitted =
        ex.display_status === 'submitted' ||
        ex.display_status === 'graded' ||
        ex.display_status === 'late_submitted' ||
        ex.session?.status === 'SUBMITTED' ||
        ex.session?.status === 'GRADED';

      if (statusFilter === 'all') return true;
      if (statusFilter === 'available') {
        return !isOngoing && !isSubmitted && ex.display_status !== 'expired' && ex.display_status !== 'missed' && ex.display_status !== 'upcoming';
      }
      if (statusFilter === 'ongoing') return isOngoing;
      if (statusFilter === 'completed') return isSubmitted;

      return true;
    });
  }, [exams, searchQuery, statusFilter]);

  return (
    <Box sx={{ width: '100%', pb: 8 }}>
      {/* 1. Header Row (Consistent with Tugas & Materi) */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '1.05rem', color: 'grey.900' }}>
            Ruang Ujian & Asesmen
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 400 }}>
            {user?.className ? `Kelas ${user.className}` : 'Siswa Sivara'} • Evaluasi CBT Online
          </Typography>
        </Box>

        {availableCount > 0 ? (
          <Chip
            icon={<IconClock size="12px" color="#d84315" />}
            label={`${availableCount} Tersedia`}
            size="small"
            sx={{
              bgcolor: 'orange.light',
              color: 'orange.dark',
              fontWeight: 600,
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
              fontWeight: 600,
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
          placeholder="Cari nama ujian, mapel, atau topik..."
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

        {/* 4. Filter Category Pills */}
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
            { key: 'all', label: `Semua (${exams.length})` },
            { key: 'available', label: `Tersedia (${availableCount})` },
            { key: 'ongoing', label: `Sedang Berjalan (${ongoingCount})` },
            { key: 'completed', label: `Selesai (${completedCount})` }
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

        {/* 5. Exam Cards List */}
        {isLoading ? (
          <Stack spacing={1.5}>
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                elevation={0}
                sx={{ p: 2, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'grey.200' }}
              >
                <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 2 }}>
                  <Skeleton variant="rectangular" width={42} height={42} sx={{ borderRadius: '12px' }} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="40%" height={18} sx={{ mb: 0.5 }} />
                    <Skeleton variant="text" width="80%" height={24} sx={{ mb: 1 }} />
                    <Skeleton variant="text" width="60%" height={16} />
                  </Box>
                </Stack>
                <Skeleton variant="rectangular" height={36} sx={{ borderRadius: '10px' }} />
              </Card>
            ))}
          </Stack>
        ) : filteredExams.length === 0 ? (
          <Card
            elevation={0}
            sx={{
              p: 4,
              borderRadius: '16px',
              textAlign: 'center',
              bgcolor: 'background.paper',
              border: '1px dashed',
              borderColor: 'grey.300',
              mt: 1
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '16px',
                bgcolor: 'grey.100',
                color: 'grey.500',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1.5
              }}
            >
              <IconFileCheck size="28px" stroke={1.5} />
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'grey.800', mb: 0.5 }}>
              {searchQuery ? 'Tidak Ada Ujian yang Cocok' : 'Belum Ada Ujian Terjadwal'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', maxWidth: 320, mx: 'auto' }}>
              {searchQuery
                ? 'Coba gunakan kata kunci pencarian lain atau ubah filter status.'
                : 'Semua evaluasi telah selesai atau guru belum menjadwalkan asesmen baru.'}
            </Typography>
          </Card>
        ) : (
          <Stack spacing={1.5}>
            {filteredExams.map((ex) => (
              <ExamCard key={ex.id} exam={ex} onStartExam={handleStartExamClick} />
            ))}
          </Stack>
        )}
      </Stack>

      {/* 6. Token Entry Prompt Dialog for a specific Exam Card */}
      <Dialog
        open={Boolean(tokenPromptExam)}
        onClose={() => !isSubmittingTokenPrompt && setTokenPromptExam(null)}
        maxWidth="xs"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: '16px',
            p: 1.5,
            bgcolor: 'background.paper'
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 600, fontSize: '1rem', pb: 1, px: 2 }}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '10px',
                bgcolor: 'primary.light',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <IconKey size="18px" />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 600, fontSize: '0.98rem', color: 'grey.900' }}>
              Token Pengawas Ujian
            </Typography>
          </Stack>
        </DialogTitle>
        <Box component="form" onSubmit={handleConfirmTokenPrompt}>
          <DialogContent sx={{ pt: 1, px: 2, pb: 2 }}>
            <Typography variant="body2" sx={{ color: 'grey.600', mb: 2, fontSize: '0.82rem' }}>
              Ujian <b>{tokenPromptExam?.title}</b> memerlukan token otorisasi dari pengawas kelas untuk dapat dimulai.
            </Typography>

            {tokenPromptError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '10px', fontSize: '0.8rem' }}>
                {tokenPromptError}
              </Alert>
            )}

            <TextField
              autoFocus
              fullWidth
              size="small"
              placeholder="Contoh: 272099"
              value={tokenPromptValue}
              onChange={(e) => setTokenPromptValue(e.target.value.toUpperCase())}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconKey size="18px" color="#673ab7" />
                    </InputAdornment>
                  )
                }
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  fontSize: '1rem',
                  bgcolor: 'grey.50'
                }
              }}
            />
          </DialogContent>
          <DialogActions sx={{ pb: 1, px: 2, pt: 0 }}>
            <Button
              onClick={() => setTokenPromptExam(null)}
              disabled={isSubmittingTokenPrompt}
              sx={{ borderRadius: '10px', color: 'grey.600', textTransform: 'none', fontWeight: 500 }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmittingTokenPrompt || !tokenPromptValue.trim()}
              sx={{
                borderRadius: '10px',
                fontWeight: 600,
                px: 2.5,
                textTransform: 'none',
                bgcolor: 'primary.main',
                boxShadow: 'none',
                '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' }
              }}
            >
              {isSubmittingTokenPrompt ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={14} color="inherit" />
                  <span>Memverifikasi...</span>
                </Stack>
              ) : (
                'Mulai Ujian'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* 7. Snackbar Toast Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ borderRadius: '10px' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
