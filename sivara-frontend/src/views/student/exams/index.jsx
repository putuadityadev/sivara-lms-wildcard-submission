// ==============================|| SIVARA LMS — STUDENT EXAMS PORTAL VIEW ||============================== //

import { useState, useEffect, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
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
  IconAward
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';
import { useSchoolProfile } from 'contexts/SchoolContext';
import { getStudentExamsApi, startExamByTokenApi } from 'api/exams';
import ExamRunnerModal from './ExamRunnerModal';

export default function StudentExams() {
  const theme = useTheme();
  const { schoolProfile } = useSchoolProfile();
  const {
    state: { borderRadius }
  } = useConfig();

  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Token Entry State
  const [tokenInput, setTokenInput] = useState('');
  const [isStartingToken, setIsStartingToken] = useState(false);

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

  // Start with Token Handler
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
      showToast(err?.response?.data?.message || 'Token ujian tidak valid atau jadwal ujian belum dimulai.', 'error');
    } finally {
      setIsStartingToken(false);
    }
  };

  const handleOpenExamRunner = (exam) => {
    setActiveExamForRunning(exam);
    setIsRunnerOpen(true);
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
              Portal pelaksanaan evaluasi mandiri, penilaian formatif, kuis harian, dan evaluasi pembelajaran{schoolProfile?.schoolName ? ` ${schoolProfile.schoolName}` : ''}.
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
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" spacing={2.5}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ bgcolor: 'primary.main', color: '#ffffff', width: 42, height: 42 }}>
              <IconKey size="22px" />
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                Mempunyai Token Ujian dari Guru?
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Masukkan 5-6 karakter kode token yang diberikan oleh guru pengawas untuk membuka ruang soal.
              </Typography>
            </Box>
          </Stack>

          <Box component="form" onSubmit={handleStartWithToken} sx={{ display: 'flex', gap: 1.5, minWidth: { md: 360 } }}>
            <TextField
              size="small"
              placeholder="Contoh: SPX01"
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
                '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: '8px', fontWeight: 700, letterSpacing: '0.1em' }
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
              <Card elevation={0} sx={{ p: 3, borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}` }}>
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
            const isExpired = ex.display_status === 'expired';
            const isOngoing = ex.display_status === 'ongoing';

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
                    transition: 'box-shadow 0.2s ease',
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
                        label={isExpired ? 'Berakhir' : isOngoing ? 'Sedang Dikerjakan' : 'Tersedia'}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          bgcolor: isExpired ? 'grey.100' : isOngoing ? '#fff8e1' : '#e8f5e9',
                          color: isExpired ? 'text.secondary' : isOngoing ? '#b78103' : '#2e7d32'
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
                      {ex.description || 'Pengerjaan soal kuis pilihan ganda terstruktur.'}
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
                    </Stack>
                  </Box>

                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<IconPlayerPlay size="16px" />}
                    onClick={() => handleOpenExamRunner(ex)}
                    sx={{
                      borderRadius: '8px',
                      fontWeight: 700,
                      py: 1,
                      bgcolor: isExpired ? 'grey.300' : 'primary.main',
                      color: isExpired ? 'text.secondary' : '#ffffff',
                      '&:hover': {
                        bgcolor: isExpired ? 'grey.400' : 'primary.dark'
                      }
                    }}
                  >
                    {isExpired ? 'Buka Lembar Ujian' : 'Mulai Kerjakan'}
                  </Button>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* 5. Exam Runner Modal */}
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

      {/* 6. Snackbar Toast Feedback */}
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
