// ==============================|| SIVARA LMS — STUDENT EXAMS PORTAL VIEW ||============================== //

import { useState, useEffect, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Paper from '@mui/material/Paper';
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
  IconPlayerPlay,
  IconCalendar,
  IconCheck,
  IconAlertCircle,
  IconDeviceLaptop,
  IconAward,
  IconLock
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';
import { useSchoolProfile } from 'contexts/SchoolContext';
import { getStudentExamsApi, startExamByTokenApi, startStudentExamApi } from 'api/exams';
import ExamRunnerModal from './ExamRunnerModal';
import { getErrorMessage } from 'utils/errorMessage';

export default function StudentExams() {
  const theme = useTheme();
  const { schoolProfile } = useSchoolProfile();
  const {
    state: { borderRadius }
  } = useConfig();

  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Quick Token Entry State
  const [tokenInput, setTokenInput] = useState('');
  const [isStartingToken, setIsStartingToken] = useState(false);

  // Dialog Token Prompt for specific exam card
  const [tokenPromptExam, setTokenPromptExam] = useState(null);
  const [tokenPromptValue, setTokenPromptValue] = useState('');
  const [isSubmittingTokenPrompt, setIsSubmittingTokenPrompt] = useState(false);
  const [tokenPromptError, setTokenPromptError] = useState('');

  // Runner Modal State
  const [activeExamForRunning, setActiveExamForRunning] = useState(null);
  const [isRunnerOpen, setIsRunnerOpen] = useState(false);

  // Feedback Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });
  const handleCloseToast = () => setToast((prev) => ({ ...prev, open: false }));

  // Load student exams
  const loadExams = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getStudentExamsApi();
      const list = Array.isArray(res) ? res : (res?.data || []);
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

  // Quick Start with Token Handler (from top banner)
  const handleStartWithToken = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const token = tokenInput.trim().toUpperCase();
    if (!token) {
      showToast('Silakan masukkan token ujian terlebih dahulu.', 'warning');
      return;
    }

    setIsStartingToken(true);
    try {
      const res = await startExamByTokenApi(token);
      const sessionData = res?.data || res;
      const examObj = sessionData?.exam || { id: sessionData?.exam_id, title: `Ujian Token (${token})`, duration_minutes: 30 };

      showToast(`Token valid! Memulai ruang ujian "${examObj.title}"...`, 'success');
      setTokenInput('');
      setActiveExamForRunning(examObj);
      setIsRunnerOpen(true);
    } catch (err) {
      console.warn('Invalid exam token:', err);
      showToast(getErrorMessage(err, 'Token ujian tidak valid atau jadwal ujian belum dimulai.'), 'error');
    } finally {
      setIsStartingToken(false);
    }
  };

  // Card click handler
  const handleStartExamClick = async (exam) => {
    const isOngoing = exam.display_status === 'ongoing' || exam.session?.status === 'ONGOING';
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

    // If session is already ongoing, proceed immediately to runner
    if (isOngoing) {
      setActiveExamForRunning(exam);
      setIsRunnerOpen(true);
      return;
    }

    // If exam requires a token, prompt the student for it
    if (exam.has_token) {
      setTokenPromptExam(exam);
      setTokenPromptValue('');
      setTokenPromptError('');
      return;
    }

    // Tokenless exam: call start directly, then open runner
    try {
      await startStudentExamApi(exam.id, '');
    } catch (err) {
      console.warn('Tokenless auto-start notice:', err);
    }
    setActiveExamForRunning(exam);
    setIsRunnerOpen(true);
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
      const targetExam = tokenPromptExam;
      setTokenPromptExam(null);
      setTokenPromptValue('');
      setActiveExamForRunning(targetExam);
      setIsRunnerOpen(true);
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

  return (
    <Box sx={{ pb: 4 }}>
      {/* 1. Header Banner */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: `${borderRadius}px`,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
          <Avatar
            sx={{
              width: 52,
              height: 52,
              bgcolor: 'primary.light',
              color: 'primary.main',
              borderRadius: '12px'
            }}
          >
            <IconDeviceLaptop size="30px" />
          </Avatar>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
              Ruang Ujian & Kuis Online (CBT)
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Portal pelaksanaan evaluasi mandiri, penilaian formatif, kuis harian, dan evaluasi pembelajaran
              {schoolProfile?.schoolName ? ` ${schoolProfile.schoolName}` : ''}.
            </Typography>
          </Box>
        </Stack>
      </Card>

      {/* 2. Token Entry Quick Card */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: `${borderRadius}px`,
          bgcolor: 'rgba(103, 58, 183, 0.03)',
          border: `1.5px dashed ${theme.palette.primary.light}`
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          spacing={2.5}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ bgcolor: 'primary.main', color: '#ffffff', width: 42, height: 42 }}>
              <IconKey size="22px" />
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                Mempunyai Token Ujian dari Guru?
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Masukkan 5-6 karakter kode token yang diberikan oleh guru pengawas untuk membuka ruang soal secara langsung.
              </Typography>
            </Box>
          </Stack>

          <Box component="form" onSubmit={handleStartWithToken} sx={{ display: 'flex', gap: 1.5, minWidth: { md: 360 } }}>
            <TextField
              size="small"
              placeholder="Contoh: 272099"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <IconKey size="18px" color={theme.palette.primary.main} />
                  </InputAdornment>
                )
              }}
              sx={{
                flex: 1,
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'background.paper',
                  borderRadius: '8px',
                  fontWeight: 700,
                  letterSpacing: '0.1em'
                }
              }}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={isStartingToken || !tokenInput.trim()}
              sx={{ borderRadius: '8px', fontWeight: 700, px: 2.5, whiteSpace: 'nowrap' }}
            >
              {isStartingToken ? 'Mengecek...' : 'Mulai Ujian'}
            </Button>
          </Box>
        </Stack>
      </Card>

      {/* 3. Section Title */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Daftar Ujian & Asesmen Terjadwal
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          Ujian yang dijadwalkan untuk kelas dan semester aktif Anda
        </Typography>
      </Box>

      {/* 4. Exams Cards Grid */}
      {isLoading ? (
        <Grid container spacing={2.5}>
          {[1, 2].map((i) => (
            <Grid item xs={12} sm={6} key={i}>
              <Card
                elevation={0}
                sx={{ p: 3, borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}` }}
              >
                <Skeleton variant="text" width="30%" height={24} sx={{ mb: 1.5 }} />
                <Skeleton variant="text" width="80%" height={32} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={40} sx={{ borderRadius: '6px' }} />
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : exams.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            textAlign: 'center',
            borderRadius: `${borderRadius}px`,
            bgcolor: 'background.paper',
            border: `1px dashed ${theme.palette.grey[300]}`
          }}
        >
          <Avatar sx={{ width: 54, height: 54, mx: 'auto', mb: 2, bgcolor: 'grey.100', color: 'grey.500' }}>
            <IconFileCheck size="30px" />
          </Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
            Tidak Ada Ujian Aktif Saat Ini
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 420, mx: 'auto' }}>
            Semua evaluasi telah selesai atau belum ada jadwal evaluasi baru dari guru pengampu mata pelajaran.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2.5}>
          {exams.map((ex) => {
            const subjectName = ex.subject?.name || 'Mata Pelajaran';
            const isExpired = ex.display_status === 'expired' || ex.display_status === 'missed';
            const isOngoing = ex.display_status === 'ongoing' || ex.session?.status === 'ONGOING';
            const isSubmitted =
              ex.display_status === 'submitted' ||
              ex.display_status === 'graded' ||
              ex.display_status === 'late_submitted' ||
              ex.session?.status === 'SUBMITTED' ||
              ex.session?.status === 'GRADED';

            let statusLabel = 'Tersedia';
            let statusBg = '#e8f5e9';
            let statusColor = '#2e7d32';

            if (isSubmitted) {
              statusLabel = ex.session?.final_score !== null && ex.score_published
                ? `Nilai: ${ex.session.final_score}`
                : 'Sudah Dikerjakan';
              statusBg = '#e3f2fd';
              statusColor = '#1565c0';
            } else if (isOngoing) {
              statusLabel = 'Sedang Dikerjakan';
              statusBg = '#fff8e1';
              statusColor = '#b78103';
            } else if (isExpired) {
              statusLabel = 'Waktu Berakhir';
              statusBg = 'grey.100';
              statusColor = 'text.secondary';
            }

            return (
              <Grid item xs={12} sm={6} md={4} key={ex.id}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    p: 2.5,
                    borderRadius: `${borderRadius}px`,
                    bgcolor: 'background.paper',
                    border: `1px solid ${theme.palette.grey[200]}`,
                    transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
                    '&:hover': {
                      boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                      borderColor: theme.palette.primary.light
                    }
                  }}
                >
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                      <Chip
                        label={subjectName}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          bgcolor: 'primary.light',
                          color: 'primary.dark'
                        }}
                      />
                      <Chip
                        label={statusLabel}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          bgcolor: statusBg,
                          color: statusColor
                        }}
                      />
                    </Stack>

                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 1, lineHeight: 1.4 }}>
                      {ex.title}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        color: 'text.secondary',
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {ex.description || 'Pengerjaan butir evaluasi pembelajaran mandiri siswa.'}
                    </Typography>

                    <Stack spacing={1} sx={{ mb: 3 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <IconCalendar size="15px" color={theme.palette.grey[500]} />
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                          {ex.date} • {ex.start_time?.slice(0, 5)} - {ex.end_time?.slice(0, 5)} WITA
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <IconClock size="15px" color={theme.palette.grey[500]} />
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                          Durasi: {ex.duration_minutes || 30} Menit
                        </Typography>
                      </Stack>
                      {ex.has_token && !isSubmitted && !isOngoing && (
                        <Stack direction="row" spacing={1} alignItems="center">
                          <IconLock size="15px" color={theme.palette.warning.main} />
                          <Typography variant="caption" sx={{ color: 'warning.dark', fontWeight: 600 }}>
                            Memerlukan Token Pengawas
                          </Typography>
                        </Stack>
                      )}
                    </Stack>
                  </Box>

                  <Button
                    variant="contained"
                    fullWidth
                    disabled={isExpired || isSubmitted}
                    startIcon={
                      isSubmitted ? (
                        <IconCheck size="16px" />
                      ) : (
                        <IconPlayerPlay size="16px" />
                      )
                    }
                    onClick={() => handleStartExamClick(ex)}
                    sx={{
                      borderRadius: '8px',
                      fontWeight: 700,
                      py: 1,
                      bgcolor: isSubmitted
                        ? 'grey.200'
                        : isOngoing
                        ? '#f57c00'
                        : isExpired
                        ? 'grey.300'
                        : 'primary.main',
                      color: isSubmitted ? 'text.secondary' : isExpired ? 'text.secondary' : '#ffffff',
                      '&:hover': {
                        bgcolor: isOngoing ? '#e65100' : 'primary.dark'
                      }
                    }}
                  >
                    {isSubmitted
                      ? 'Sudah Dikerjakan'
                      : isOngoing
                      ? 'Lanjutkan Ujian'
                      : isExpired
                      ? 'Ujian Berakhir'
                      : 'Mulai Kerjakan'}
                  </Button>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* 5. Token Entry Prompt Dialog for a specific Exam Card */}
      <Dialog
        open={Boolean(tokenPromptExam)}
        onClose={() => !isSubmittingTokenPrompt && setTokenPromptExam(null)}
        maxWidth="xs"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '12px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', width: 36, height: 36 }}>
              <IconKey size="20px" />
            </Avatar>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Masukkan Token Ujian
            </Typography>
          </Stack>
        </DialogTitle>
        <Box component="form" onSubmit={handleConfirmTokenPrompt}>
          <DialogContent sx={{ pt: 1.5 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Ujian <b>{tokenPromptExam?.title}</b> memerlukan token otorisasi dari pengawas kelas untuk dapat dimulai.
            </Typography>

            {tokenPromptError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
                {tokenPromptError}
              </Alert>
            )}

            <TextField
              autoFocus
              fullWidth
              size="medium"
              placeholder="Contoh: 272099"
              value={tokenPromptValue}
              onChange={(e) => setTokenPromptValue(e.target.value.toUpperCase())}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <IconKey size="20px" color={theme.palette.primary.main} />
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  fontSize: '1.1rem'
                }
              }}
            />
          </DialogContent>
          <DialogActions sx={{ pb: 2, px: 3 }}>
            <Button
              onClick={() => setTokenPromptExam(null)}
              disabled={isSubmittingTokenPrompt}
              sx={{ borderRadius: '8px', color: 'text.secondary' }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmittingTokenPrompt || !tokenPromptValue.trim()}
              sx={{ borderRadius: '8px', fontWeight: 700, px: 2.5 }}
            >
              {isSubmittingTokenPrompt ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={16} color="inherit" />
                  <span>Memverifikasi...</span>
                </Stack>
              ) : (
                'Mulai Ujian'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* 6. Exam Runner Modal */}
      {isRunnerOpen && activeExamForRunning && (
        <ExamRunnerModal
          open={isRunnerOpen}
          onClose={() => {
            setIsRunnerOpen(false);
            setActiveExamForRunning(null);
          }}
          exam={activeExamForRunning}
          onExamSubmitted={handleExamSubmitted}
        />
      )}

      {/* 7. Snackbar Toast Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ borderRadius: '8px' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
