// ==============================|| SIVARA LMS — ADMIN LIVE CBT PROCTORING & SESSION RESET ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Avatar from '@mui/material/Avatar';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TablePagination from '@mui/material/TablePagination';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Tooltip from '@mui/material/Tooltip';

// assets
import {
  IconRefresh,
  IconSearch,
  IconAlertTriangle,
  IconDeviceLaptop,
  IconUsers,
  IconKey
} from '@tabler/icons-react';

// project components
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  ExamIllustration,
  ActiveExamIllustration,
  StudentIllustration,
  TaskIllustration
} from 'ui-component/illustrations/MetricIllustrations';
import useConfig from 'hooks/useConfig';

import { getAdminExamsApi, getAdminExamLiveResultsApi, resetExamSessionApi } from 'api/adminMonitoring';

export default function AdminLiveExams() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Exams
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [isLoadingExams, setIsLoadingExams] = useState(true);
  const [examsError, setExamsError] = useState(null);

  // Participants & Sessions
  const [participants, setParticipants] = useState([]);
  const [isLoadingParticipants, setIsLoadingParticipants] = useState(false);
  const [participantsError, setParticipantsError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Reset Dialog
  const [selectedParticipantForReset, setSelectedParticipantForReset] = useState(null);
  const [isResetting, setIsResetting] = useState(false);

  // Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success', key: 0 });
  const showToast = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity, key: Date.now() });
  }, []);

  // 1. Initial Load Exams
  useEffect(() => {
    async function loadExams() {
      setIsLoadingExams(true);
      setExamsError(null);
      try {
        const res = await getAdminExamsApi();
        const raw = res?.data || res || [];
        const examList = Array.isArray(raw) ? raw : [];
        setExams(examList);

        if (examList.length > 0) {
          setSelectedExamId(examList[0].id);
        }
      } catch (err) {
        console.error('Error fetching exams:', err);
        setExamsError(err?.message || 'Gagal memuat daftar ujian.');
        showToast('Gagal memuat daftar ujian.', 'error');
      } finally {
        setIsLoadingExams(false);
      }
    }
    loadExams();
  }, [showToast]);

  // 2. Load Participants when exam changes
  const loadExamParticipants = useCallback(
    async ({ silent = false } = {}) => {
      if (!selectedExamId) {
        setParticipants([]);
        return;
      }
      if (!silent) setIsLoadingParticipants(true);
      setParticipantsError(null);
      try {
        const res = await getAdminExamLiveResultsApi(selectedExamId);
        const data = res?.data || res || [];
        setParticipants(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching exam live participants:', err);
        setParticipantsError(err?.message || 'Gagal memuat data peserta ujian.');
        setParticipants([]);
        showToast('Gagal memuat data peserta ujian.', 'error');
      } finally {
        if (!silent) setIsLoadingParticipants(false);
      }
    },
    [selectedExamId, showToast]
  );

  useEffect(() => {
    loadExamParticipants();
  }, [loadExamParticipants]);

  // Selected Exam Object
  const currentExam = exams.find((e) => e.id === selectedExamId);

  // Filtered Participants
  const filteredParticipants = useMemo(() => {
    if (!searchQuery.trim()) return participants;
    const lower = searchQuery.toLowerCase();
    return participants.filter(
      (p) =>
        (p.name || p.student?.fullName || '').toLowerCase().includes(lower) ||
        (p.nis || p.student?.IDNumber || '').toLowerCase().includes(lower)
    );
  }, [participants, searchQuery]);

  // Paginated Slice
  const paginatedParticipants = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredParticipants.slice(start, start + rowsPerPage);
  }, [filteredParticipants, page, rowsPerPage]);

  // Execute Reset Session Action
  const handleConfirmReset = async () => {
    if (!selectedParticipantForReset || !currentExam) return;
    setIsResetting(true);
    try {
      await resetExamSessionApi(
        currentExam.id,
        selectedParticipantForReset.sessionId || selectedParticipantForReset.id,
        'Kendala teknis PC Lab Restart'
      );

      // Reload real session status from the server (no client-only status labels)
      await loadExamParticipants({ silent: true });

      showToast(
        `Sesi ujian peserta ${selectedParticipantForReset.name || selectedParticipantForReset.student?.fullName || '-'} berhasil di-reset. Siswa dapat melanjutkan dengan waktu penuh.`,
        'success'
      );
      setSelectedParticipantForReset(null);
    } catch (err) {
      showToast('Gagal mereset sesi ujian: ' + (err?.message || 'Error server'), 'error');
    } finally {
      setIsResetting(false);
    }
  };

  // Stats (from real data)
  const ongoingCount = participants.filter(
    (p) =>
      p.status === 'ongoing' ||
      p.sessionStatus === 'ongoing' ||
      p.status === 'IN_PROGRESS' ||
      p.statusLabel === 'Sedang Mengerjakan'
  ).length;
  const completedCount = participants.filter(
    (p) =>
      p.status === 'completed' ||
      p.sessionStatus === 'completed' ||
      p.status === 'passed' ||
      p.status === 'remedial' ||
      p.status === 'SUBMITTED' ||
      p.statusLabel === 'Selesai' ||
      p.statusLabel === 'Tuntas' ||
      p.statusLabel === 'Remedial'
  ).length;

  // KPI Metrics
  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const secondaryColor = { main: theme.palette.secondary.main, light: theme.palette.secondary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const kpiMetrics = [
    {
      title: 'Total Peserta',
      val: isLoadingParticipants ? 'Memuat...' : `${participants.length} Siswa`,
      illustration: <StudentIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Sedang Mengerjakan',
      val: isLoadingParticipants ? 'Memuat...' : `${ongoingCount} Siswa`,
      illustration: <ActiveExamIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Selesai Submit',
      val: isLoadingParticipants ? 'Memuat...' : `${completedCount} Siswa`,
      illustration: <ExamIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Ujian Dipilih',
      val: currentExam?.title || (isLoadingExams ? 'Memuat...' : 'Belum Ada Ujian'),
      illustration: <TaskIllustration color={primaryColor} orangeColor={orangeColor} />
    }
  ];

  // Helper for participant display fields
  const getParticipantName = (p) => p.name || p.student?.fullName || p.student?.full_name || '-';
  const getParticipantNis = (p) => p.nis || p.student?.IDNumber || p.student?.id_number || '-';
  const getParticipantClass = (p) =>
    p.className ||
    p.class?.name ||
    currentExam?.course?.class?.name ||
    (currentExam?.class_level ? `Kelas ${currentExam.class_level}` : 'Kelas 7A');
  const getParticipantStatus = (p) => {
    const s = (p.status || p.sessionStatus)?.toLowerCase();
    if (s === 'ongoing' || s === 'in_progress') return { label: 'Sedang Mengerjakan', color: 'warning' };
    if (s === 'completed' || s === 'submitted' || s === 'passed' || s === 'remedial')
      return { label: p.statusLabel || 'Selesai', color: 'success' };
    if (s === 'can_relogin') return { label: 'Dapat Login Ulang', color: 'info' };
    if (s === 'needs_grading') return { label: 'Perlu Dinilai', color: 'secondary' };
    if (s === 'not_started') return { label: 'Belum Mulai', color: 'default' };
    return { label: p.statusLabel || p.status || '-', color: 'default' };
  };

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900' }}>
          Monitoring Live Ujian CBT & Reset Sesi
        </Typography>
        <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
          Pengawasan asesmen realtime dan pemulihan sesi kendala teknis perangkat siswa.
        </Typography>
      </Box>

      {/* ─── KPI Segment Bar ─── */}
      <MetricSegmentBar metrics={kpiMetrics} sx={{ mb: 2.5 }} />

      {/* ─── Table ─── */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        {/* Table Section Header & Filters */}
        <Box sx={{ p: { xs: 2, sm: 2.5 }, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900' }}>
                Daftar Peserta Ujian
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
                {currentExam
                  ? `Peserta ujian: ${currentExam.title}`
                  : 'Pilih sesi ujian untuk melihat peserta.'}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
              <TextField
                select
                size="small"
                value={selectedExamId || ''}
                onChange={(e) => {
                  setSelectedExamId(e.target.value);
                  setPage(0);
                }}
                sx={{ minWidth: 250 }}
              >
                {isLoadingExams ? (
                  <MenuItem value="" disabled>Memuat ujian...</MenuItem>
                ) : exams.length === 0 ? (
                  <MenuItem value="" disabled>Tidak ada ujian</MenuItem>
                ) : (
                  exams.map((ex) => (
                    <MenuItem key={ex.id} value={ex.id}>
                      {ex.title} ({ex.subject?.name || '-'})
                    </MenuItem>
                  ))
                )}
              </TextField>

              {currentExam?.token && (
                <Tooltip title="Klik untuk salin token pengawas ujian" arrow>
                  <Chip
                    icon={<IconKey size="14px" />}
                    label={`Token: ${currentExam.token}`}
                    onClick={() => {
                      navigator.clipboard.writeText(currentExam.token);
                      showToast(`Token ujian "${currentExam.token}" berhasil disalin!`, 'success');
                    }}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      fontFamily: 'monospace',
                      letterSpacing: '0.08em',
                      fontSize: '0.82rem',
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      cursor: 'pointer',
                      border: '1px solid',
                      borderColor: 'primary.main',
                      height: 38,
                      px: 1,
                      transition: 'all 0.15s ease',
                      '&:hover': { bgcolor: 'primary.main', color: '#fff', transform: 'scale(1.03)' }
                    }}
                  />
                </Tooltip>
              )}

              <TextField
                size="small"
                placeholder="Cari peserta..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconSearch size="16px" color={theme.palette.text.secondary} />
                      </InputAdornment>
                    )
                  }
                }}
                sx={{ width: { xs: '100%', sm: 200 } }}
              />
            </Stack>
          </Stack>
        </Box>

        {/* Partitioned Table */}
        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow
                sx={{
                  '& th': {
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    py: 1.5,
                    fontWeight: 600,
                    color: 'grey.700',
                    fontSize: '0.8125rem'
                  },
                  '& th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`
                  }
                }}
              >
                <TableCell align="center" sx={{ width: '6%' }}>No</TableCell>
                <TableCell sx={{ width: '14%' }}>NIS</TableCell>
                <TableCell sx={{ width: '24%' }}>Nama Peserta</TableCell>
                <TableCell sx={{ width: '12%' }}>Kelas</TableCell>
                <TableCell align="center" sx={{ width: '14%' }}>Status</TableCell>
                <TableCell align="center" sx={{ width: '14%' }}>Progres</TableCell>
                <TableCell align="center" sx={{ width: '16%' }}>Aksi Kendala IT</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoadingParticipants ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={30} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat data peserta ujian...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : examsError || participantsError ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'error.lighter', color: 'error.main' }}
                    >
                      <IconDeviceLaptop size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Gagal Memuat Data
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {participantsError || examsError}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedParticipants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'grey.100', color: 'text.secondary' }}
                    >
                      <IconUsers size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Peserta
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {searchQuery
                        ? 'Tidak ada peserta yang cocok dengan pencarian.'
                        : 'Belum ada peserta yang terdaftar dalam sesi ujian ini.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedParticipants.map((p, idx) => {
                  const name = getParticipantName(p);
                  const nis = getParticipantNis(p);
                  const className = getParticipantClass(p);
                  const statusInfo = getParticipantStatus(p);
                  const isOngoing =
                    p.status?.toLowerCase() === 'ongoing' ||
                    p.status?.toLowerCase() === 'in_progress' ||
                    p.sessionStatus?.toLowerCase() === 'ongoing';
                  const isCanRelogin = p.status?.toLowerCase() === 'can_relogin';

                  return (
                    <TableRow
                      key={p.id || idx}
                      hover
                      sx={{
                        '&:hover': { bgcolor: 'grey.50' },
                        transition: 'background-color 0.15s ease',
                        '& td, & th': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.25
                        },
                        '& td:not(:last-of-type), & th:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        },
                        '&:last-child td, &:last-child th': {
                          borderBottom: 0
                        }
                      }}
                    >
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.700', fontSize: '0.8125rem' }}>
                          {page * rowsPerPage + idx + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={nis}
                          size="small"
                          sx={{
                            fontFamily: 'monospace',
                            fontWeight: 500,
                            fontSize: '0.75rem',
                            bgcolor: 'grey.100',
                            color: 'grey.800',
                            height: 22
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                          {name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.700', fontSize: '0.8125rem' }}>
                          {className}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={statusInfo.label}
                          color={statusInfo.color}
                          size="small"
                          sx={{ height: 22, fontSize: '0.72rem', fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                          {p.progress || p.answeredCount != null ? `${p.answeredCount || 0} / ${p.totalQuestions || '-'}` : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant={isOngoing ? 'contained' : 'outlined'}
                          color="error"
                          startIcon={<IconRefresh size={14} />}
                          disabled={!isOngoing && !isCanRelogin}
                          onClick={() => setSelectedParticipantForReset(p)}
                          sx={{
                            borderRadius: '8px',
                            fontWeight: 500,
                            fontSize: '0.72rem',
                            textTransform: 'none',
                            boxShadow: 'none',
                            px: 1.5
                          }}
                        >
                          Reset Sesi
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Table Pagination */}
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filteredParticipants.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          labelRowsPerPage="Baris per halaman:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count !== -1 ? count : `lebih dari ${to}`}`}
          sx={{
            borderTop: `1px solid ${theme.palette.grey[200]}`,
            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
              fontSize: '0.8125rem',
              color: 'grey.700'
            }
          }}
        />
      </Paper>

      {/* ─── Reset Sesi Confirmation Dialog ─── */}
      <Dialog
        open={Boolean(selectedParticipantForReset)}
        onClose={() => setSelectedParticipantForReset(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ bgcolor: 'error.light', color: 'error.main' }}>
              <IconAlertTriangle size={24} />
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                Konfirmasi Reset Sesi Login
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Pemulihan kendala teknis
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedParticipantForReset && (
            <Stack spacing={2}>
              <Alert severity="warning" sx={{ fontSize: '0.85rem' }}>
                Apakah Anda yakin ingin mereset sesi login siswa ini? Jawaban tersimpan tidak akan hilang.
              </Alert>

              <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.divider}` }}>
                <Typography variant="body2">
                  <strong>Nama Peserta:</strong> {getParticipantName(selectedParticipantForReset)}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  <strong>NIS:</strong> {getParticipantNis(selectedParticipantForReset)}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Sesi login lama akan dibersihkan dan siswa dapat login kembali.
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setSelectedParticipantForReset(null)} variant="outlined" disabled={isResetting}>
            Batal
          </Button>
          <Button
            onClick={handleConfirmReset}
            variant="contained"
            color="error"
            disabled={isResetting}
            startIcon={isResetting ? <CircularProgress size={16} color="inherit" /> : <IconRefresh size={16} />}
            sx={{ fontWeight: 600 }}
          >
            Konfirmasi Reset
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Feedback */}
      <Snackbar
        key={toast.key}
        open={toast.open}
        autoHideDuration={4000}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setToast((prev) => ({ ...prev, open: false }));
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%', boxShadow: '0 4px 14px rgba(0,0,0,0.12)' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
