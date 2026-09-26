// ==============================|| SIVARA LMS — STUDENT EXAMS PORTAL (RE-DESIGNED) ||============================== //

import { useState, useEffect, useCallback, useMemo } from 'react';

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
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Collapse from '@mui/material/Collapse';
import Pagination from '@mui/material/Pagination';

// assets & icons
import { IconSearch, IconX } from '@tabler/icons-react';

import { getStudentExamsApi, startExamByTokenApi } from 'api/exams';

// Sivara Bespoke SVG Illustration for Empty States
import NoScheduleIllustration from 'ui-component/illustrations/NoScheduleIllustration';

// Components
import ExamHeaderBar from './components/ExamHeaderBar';
import ExamCalendarStrip from './components/ExamCalendarStrip';
import ExamAgendaCard from './components/ExamAgendaCard';
import ExamReadinessModal from './components/ExamReadinessModal';
import ExamRunnerModal from './ExamRunnerModal';

const ITEMS_PER_PAGE = 10;

export default function StudentExams() {
  const theme = useTheme();

  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // View Mode: 'calendar' | 'list'
  const [viewMode, setViewMode] = useState('calendar');

  // Status Filter: 'all' | 'active' | 'upcoming' | 'completed'
  const [statusFilter, setStatusFilter] = useState('all');

  // Search keyword
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination state (10 items per page)
  const [currentPage, setCurrentPage] = useState(1);

  // Calendar Date State
  const [currentWeekDate, setCurrentWeekDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(null); // 'YYYY-MM-DD' or null

  // Token Verification Loading
  const [isVerifyingToken, setIsVerifyingToken] = useState(false);

  // Pre-Exam Readiness Sheet
  const [readinessExam, setReadinessExam] = useState(null);
  const [isReadinessOpen, setIsReadinessOpen] = useState(false);

  // Exam Runner Modal
  const [activeExamForRunning, setActiveExamForRunning] = useState(null);
  const [isRunnerOpen, setIsRunnerOpen] = useState(false);

  // Feedback Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });
  const handleCloseToast = () => setToast((prev) => ({ ...prev, open: false }));

  // Load student exams from backend API
  const loadExams = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getStudentExamsApi();
      const list = Array.isArray(res) ? res : res?.data || [];
      setExams(list);
    } catch (err) {
      console.warn('Failed to load student exams:', err);
      showToast('Gagal memuat daftar ujian. Periksa koneksi Anda.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  // Reset pagination to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, selectedDateStr, viewMode]);

  // Calendar dates map: { '2026-09-26': 2, ... }
  const examDatesMap = useMemo(() => {
    const map = {};
    exams.forEach((ex) => {
      if (ex.date) {
        const d = String(ex.date).split('T')[0];
        map[d] = (map[d] || 0) + 1;
      }
    });
    return map;
  }, [exams]);

  // Calendar Navigation Handlers
  const handlePrevWeek = () => {
    setCurrentWeekDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() - 7);
      return next;
    });
  };

  const handleNextWeek = () => {
    setCurrentWeekDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 7);
      return next;
    });
  };

  const handleResetToday = () => {
    const today = new Date();
    setCurrentWeekDate(today);
    const todayStr = today.toISOString().split('T')[0];
    setSelectedDateStr(todayStr);
  };

  // Start with Token Handler
  const handleStartWithToken = async (token) => {
    setIsVerifyingToken(true);
    try {
      const res = await startExamByTokenApi(token);
      const sessionData = res?.data || res;
      const examObj = sessionData?.exam || {
        id: sessionData?.exam_id,
        title: `Ujian Token (${token})`,
        duration_minutes: 30,
        subject: { name: 'Asesmen CBT' }
      };

      showToast(`Token valid! Membuka ruang ujian "${examObj.title}"...`, 'success');
      setActiveExamForRunning(examObj);
      setIsRunnerOpen(true);
    } catch (err) {
      console.warn('Invalid exam token:', err);
      showToast(err?.response?.data?.message || 'Token ujian tidak valid atau jadwal ujian belum dimulai.', 'error');
    } finally {
      setIsVerifyingToken(false);
    }
  };

  // Triggered when clicking "Mulai Ujian" or "Lanjutkan Ujian"
  const handleSelectExamForAction = (exam) => {
    const isOngoing = exam?.display_status === 'ongoing' || exam?.session?.status === 'IN_PROGRESS';
    if (isOngoing) {
      setActiveExamForRunning(exam);
      setIsRunnerOpen(true);
    } else {
      setReadinessExam(exam);
      setIsReadinessOpen(true);
    }
  };

  const handleConfirmStartFromReadiness = (exam) => {
    setIsReadinessOpen(false);
    setActiveExamForRunning(exam);
    setIsRunnerOpen(true);
  };

  const handleExamSubmitted = () => {
    showToast('Ujian berhasil dikumpulkan! Jawaban Anda telah tersimpan aman.', 'success');
    loadExams();
  };

  // Filtered exams computation
  const filteredExams = useMemo(() => {
    return exams.filter((ex) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = ex.title?.toLowerCase().includes(query);
        const subjectMatch = ex.subject?.name?.toLowerCase().includes(query);
        if (!titleMatch && !subjectMatch) return false;
      }

      // 2. Status Filter
      if (statusFilter === 'active') {
        if (ex.display_status !== 'active' && ex.display_status !== 'ongoing') return false;
      } else if (statusFilter === 'upcoming') {
        if (ex.display_status !== 'upcoming') return false;
      } else if (statusFilter === 'completed') {
        if (
          ex.display_status !== 'completed' &&
          ex.display_status !== 'completed_hidden' &&
          ex.display_status !== 'needs_grading'
        )
          return false;
      }

      // 3. Date Filter (only in Calendar mode when selectedDateStr is active)
      if (viewMode === 'calendar' && selectedDateStr) {
        const examDate = String(ex.date).split('T')[0];
        if (examDate !== selectedDateStr) return false;
      }

      return true;
    });
  }, [exams, searchQuery, statusFilter, viewMode, selectedDateStr]);

  // Counts for filter pills
  const counts = useMemo(() => {
    let active = 0;
    let upcoming = 0;
    let completed = 0;

    exams.forEach((ex) => {
      if (ex.display_status === 'active' || ex.display_status === 'ongoing') active++;
      else if (ex.display_status === 'upcoming') upcoming++;
      else if (
        ex.display_status === 'completed' ||
        ex.display_status === 'completed_hidden' ||
        ex.display_status === 'needs_grading'
      )
        completed++;
    });

    return { all: exams.length, active, upcoming, completed };
  }, [exams]);

  // Paginated exams (10 items per page)
  const totalPages = Math.ceil(filteredExams.length / ITEMS_PER_PAGE);
  const paginatedExams = useMemo(() => {
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredExams.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredExams, currentPage]);

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetAllFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSelectedDateStr(null);
  };

  return (
    <Box sx={{ pb: { xs: 8, md: 5 } }}>
      {/* 1. Unified Compact Head Bar (Token Input + Calendar/List Switcher) */}
      <ExamHeaderBar
        onVerifyToken={handleStartWithToken}
        isVerifying={isVerifyingToken}
        viewMode={viewMode}
        onToggleViewMode={(mode) => {
          setViewMode(mode);
          if (mode === 'list') {
            setSelectedDateStr(null);
          }
        }}
      />

      {/* 2. Smooth Animated Calendar Container (Expands when in Calendar view) */}
      <Collapse in={viewMode === 'calendar'} timeout={350} unmountOnExit={false}>
        <ExamCalendarStrip
          currentDate={currentWeekDate}
          selectedDateStr={selectedDateStr}
          onSelectDate={setSelectedDateStr}
          onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek}
          onResetToday={handleResetToday}
          examDatesMap={examDatesMap}
        />
      </Collapse>

      {/* 3. Search & Status Filter Controls */}
      <Stack spacing={1.5} sx={{ mb: 2 }}>
        {/* Search Bar */}
        <TextField
          fullWidth
          size="small"
          placeholder="Cari nama ujian atau mata pelajaran..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconSearch size="16px" color={theme.palette.grey[400]} />
              </InputAdornment>
            ),
            endAdornment: searchQuery ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchQuery('')} sx={{ p: 0.25 }}>
                  <IconX size="14px" />
                </IconButton>
              </InputAdornment>
            ) : null
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'background.paper',
              borderRadius: '12px',
              fontSize: '0.84rem'
            }
          }}
        />

        {/* Status Filter Chips Horizontal Scroll */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            overflowX: 'auto',
            pb: 0.25,
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none'
          }}
        >
          {[
            { key: 'all', label: 'Semua', count: counts.all },
            { key: 'active', label: 'Tersedia', count: counts.active },
            { key: 'upcoming', label: 'Mendatang', count: counts.upcoming },
            { key: 'completed', label: 'Selesai', count: counts.completed }
          ].map((pill) => {
            const isActive = statusFilter === pill.key;
            return (
              <Chip
                key={pill.key}
                label={`${pill.label} (${pill.count})`}
                onClick={() => setStatusFilter(pill.key)}
                sx={{
                  cursor: 'pointer',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.76rem',
                  height: 32,
                  borderRadius: '10px',
                  bgcolor: isActive ? 'primary.main' : 'background.paper',
                  color: isActive ? '#ffffff' : 'grey.700',
                  border: '1px solid',
                  borderColor: isActive ? 'primary.main' : 'grey.200',
                  boxShadow: isActive ? '0 2px 8px rgba(103, 58, 183, 0.25)' : 'none',
                  transition: 'all 0.16s ease',
                  '&:hover': {
                    bgcolor: isActive ? 'primary.main' : 'grey.100',
                    borderColor: 'primary.light'
                  },
                  '&:active': {
                    transform: 'scale(0.96)'
                  }
                }}
              />
            );
          })}
        </Stack>
      </Stack>

      {/* 4. Exams List Grid or High-End Empty State */}
      {isLoading ? (
        <Grid container spacing={2}>
          {[1, 2, 3].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card elevation={0} sx={{ p: 2.5, borderRadius: '16px', border: `1px solid ${theme.palette.grey[200]}` }}>
                <Skeleton variant="text" width="30%" height={24} sx={{ mb: 1 }} />
                <Skeleton variant="text" width="80%" height={32} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={50} sx={{ borderRadius: '10px', mb: 2 }} />
                <Skeleton variant="rectangular" height={38} sx={{ borderRadius: '8px' }} />
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredExams.length === 0 ? (
        /* Empty State with Animated SVG Illustration */
        <Paper
          elevation={0}
          sx={{
            py: { xs: 4, sm: 5 },
            px: { xs: 2.5, sm: 4 },
            textAlign: 'center',
            borderRadius: '18px',
            bgcolor: 'background.paper',
            border: `1.5px dashed ${theme.palette.grey[300]}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {/* Bespoke Sivara Animated Illustration */}
          <Box sx={{ mb: 1 }}>
            <NoScheduleIllustration />
          </Box>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: 'grey.900',
              mb: 0.75,
              fontSize: { xs: '1rem', sm: '1.1rem' }
            }}
          >
            {searchQuery
              ? 'Ujian Tidak Ditemukan'
              : selectedDateStr
              ? 'Tidak Ada Ujian pada Tanggal Ini'
              : statusFilter !== 'all'
              ? 'Tidak Ada Ujian dengan Status Ini'
              : 'Belum Ada Jadwal Ujian'}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              maxWidth: 380,
              fontSize: '0.8rem',
              lineHeight: 1.5,
              mb: 2.5
            }}
          >
            {searchQuery
              ? `Tidak ada asesmen yang cocok dengan kata kunci "${searchQuery}". Coba kata kunci lain.`
              : selectedDateStr
              ? 'Tidak ada agenda asesmen CBT yang dijadwalkan pada tanggal ini.'
              : 'Semua asesmen telah selesai atau belum ada jadwal evaluasi baru dari bapak/ibu guru.'}
          </Typography>

          {(searchQuery || statusFilter !== 'all' || selectedDateStr) && (
            <Button
              variant="outlined"
              size="small"
              onClick={handleResetAllFilters}
              sx={{
                borderRadius: '10px',
                fontSize: '0.78rem',
                fontWeight: 600,
                textTransform: 'none',
                px: 2,
                py: 0.6,
                borderColor: 'grey.300',
                color: 'grey.800',
                '&:hover': {
                  bgcolor: 'grey.100',
                  borderColor: 'grey.400'
                }
              }}
            >
              Tampilkan Semua Jadwal
            </Button>
          )}
        </Paper>
      ) : (
        <Stack spacing={2}>
          {/* Exam Grid */}
          <Grid container spacing={2}>
            {paginatedExams.map((ex) => (
              <Grid key={ex.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ExamAgendaCard exam={ex} onSelectExam={handleSelectExamForAction} />
              </Grid>
            ))}
          </Grid>

          {/* Pagination Controls (when more than 10 items) */}
          {totalPages > 1 && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                pt: 2,
                pb: 1
              }}
            >
              <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.76rem' }}>
                Menampilkan {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{' '}
                {Math.min(currentPage * ITEMS_PER_PAGE, filteredExams.length)} dari {filteredExams.length} ujian
              </Typography>

              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
                size="small"
                siblingCount={1}
                sx={{
                  '& .MuiPaginationItem-root': {
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    borderRadius: '8px'
                  }
                }}
              />
            </Box>
          )}
        </Stack>
      )}

      {/* 5. Pre-Exam Readiness Confirmation Modal */}
      {isReadinessOpen && readinessExam && (
        <ExamReadinessModal
          open={isReadinessOpen}
          onClose={() => {
            setIsReadinessOpen(false);
            setReadinessExam(null);
          }}
          exam={readinessExam}
          onConfirmStart={handleConfirmStartFromReadiness}
        />
      )}

      {/* 6. Fullscreen / High-Resilience Exam Runner Modal */}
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

      {/* 7. Snackbar Feedback Toast */}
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
          sx={{ borderRadius: '10px', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
