// ==============================|| SIVARA LMS — ADMIN TEACHER SUPERVISION AUDIT CONSOLE ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Avatar from '@mui/material/Avatar';
import Grid from '@mui/material/Grid';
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
import Divider from '@mui/material/Divider';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets
import {
  IconSearch,
  IconEye,
  IconPrinter,
  IconFileAnalytics,
  IconUsers,
  IconRefresh
} from '@tabler/icons-react';

// project components
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  StudentIllustration,
  BookIllustration,
  TaskIllustration,
  GradeIllustration
} from 'ui-component/illustrations/MetricIllustrations';
import useConfig from 'hooks/useConfig';

import { getAdminSupervisionsApi, getAdminSupervisionDetailApi } from 'api/adminMonitoring';

export default function AdminSupervision() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [supervisions, setSupervisions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Document Result Modal
  const [selectedSupervision, setSelectedSupervision] = useState(null);

  // Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success', key: 0 });
  const showToast = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity, key: Date.now() });
  }, []);

  // 1. Load Supervisions from API (real data only)
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await getAdminSupervisionsApi({ limit: 100 });
        const raw = res?.data || res || [];
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.data)
          ? raw.data
          : Array.isArray(res)
          ? res
          : [];
        setSupervisions(list);
      } catch (err) {
        console.error('Error fetching supervisions for admin:', err);
        setLoadError(err?.message || 'Gagal memuat data supervisi.');
        showToast('Gagal memuat data supervisi guru.', 'error');
        setSupervisions([]);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [showToast]);

  // Filtered Supervisions
  const filteredSupervisions = useMemo(() => {
    if (!searchQuery.trim()) return supervisions;
    const lower = searchQuery.toLowerCase();
    return supervisions.filter(
      (s) =>
        (s.teacherName || s.teacher?.fullName || '').toLowerCase().includes(lower) ||
        (s.teacherNip || s.teacher?.IDNumber || '').toLowerCase().includes(lower) ||
        (s.subjectName || s.subject?.name || '').toLowerCase().includes(lower)
    );
  }, [supervisions, searchQuery]);

  // Paginated Slice
  const paginatedSupervisions = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredSupervisions.slice(start, start + rowsPerPage);
  }, [filteredSupervisions, page, rowsPerPage]);

  // Helper to get display values (supports both flat and nested API shapes)
  const getTeacherName = (sup) => sup.teacherName || sup.teacher?.fullName || sup.teacher?.name || '-';
  const getTeacherNip = (sup) => sup.teacherNip || sup.teacher?.IDNumber || sup.teacher?.nip || '-';
  const getSubjectName = (sup) => sup.subjectName || sup.subject?.name || '-';
  const getClassName = (sup) => sup.className || sup.class?.name || '-';
  const getPrincipalName = (sup) => sup.principalName || sup.principal?.fullName || sup.principal?.name || '-';
  const getObservationDate = (sup) => sup.observationDate || sup.observation_date || '-';
  const getOverallScore = (sup) => sup.overallScore || sup.overall_score || sup.score || '-';
  const getStageStatus = (sup, stage) => {
    const key = `stage${stage}Status`;
    const status = sup[key] || sup[`stage_${stage}_status`];
    if (!status) return { label: '-', color: 'default' };
    if (status === 'completed' || status === 'COMPLETED') return { label: 'Selesai', color: 'success' };
    if (status === 'pending' || status === 'PENDING') return { label: 'Pending', color: 'warning' };
    return { label: status, color: 'default' };
  };

  // KPI Metrics
  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const secondaryColor = { main: theme.palette.secondary.main, light: theme.palette.secondary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const completedCount = supervisions.filter(
    (s) => (s.stage3Status || s.stage_3_status) === 'completed' || (s.stage3Status || s.stage_3_status) === 'COMPLETED'
  ).length;

  const kpiMetrics = [
    {
      title: 'Total Supervisi',
      val: isLoading ? 'Memuat...' : `${supervisions.length} Pendidik`,
      illustration: <StudentIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Selesai Lengkap',
      val: isLoading ? 'Memuat...' : `${completedCount} Supervisi`,
      illustration: <TaskIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Belum Lengkap',
      val: isLoading ? 'Memuat...' : `${supervisions.length - completedCount} Supervisi`,
      illustration: <BookIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Rata-rata Skor',
      val: isLoading
        ? 'Memuat...'
        : supervisions.length > 0
          ? `${(supervisions.reduce((acc, s) => acc + (Number(getOverallScore(s)) || 0), 0) / supervisions.length).toFixed(1)}`
          : '-',
      illustration: <GradeIllustration color={primaryColor} orangeColor={orangeColor} />
    }
  ];

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900' }}>
          Audit Supervisi Akademik Guru
        </Typography>
        <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
          Pemantauan status penyelesaian agenda supervisi klinis guru yang dinilai oleh Kepala Sekolah.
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
        {/* Table Section Header & Search */}
        <Box sx={{ p: { xs: 2, sm: 2.5 }, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900' }}>
                Daftar Supervisi Guru
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
                Hasil supervisi akademik klinis oleh Kepala Sekolah.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
              <TextField
                size="small"
                placeholder="Cari guru..."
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
                sx={{ width: { xs: '100%', sm: 220 } }}
              />

              {searchQuery && (
                <Button
                  variant="text"
                  size="small"
                  color="secondary"
                  startIcon={<IconRefresh size="15px" />}
                  onClick={() => {
                    setSearchQuery('');
                    setPage(0);
                  }}
                  sx={{ borderRadius: '8px', fontWeight: 500 }}
                >
                  Reset
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>

        {/* Partitioned Table */}
        <TableContainer>
          <Table sx={{ minWidth: 900 }}>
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
                <TableCell align="center" sx={{ width: '5%' }}>No</TableCell>
                <TableCell sx={{ width: '20%' }}>Guru Pendidik</TableCell>
                <TableCell sx={{ width: '15%' }}>Mapel & Kelas</TableCell>
                <TableCell align="center" sx={{ width: '10%' }}>Pra-Obs</TableCell>
                <TableCell align="center" sx={{ width: '10%' }}>Observasi</TableCell>
                <TableCell align="center" sx={{ width: '10%' }}>Pasca-Obs</TableCell>
                <TableCell align="center" sx={{ width: '12%' }}>Skor Akhir</TableCell>
                <TableCell align="center" sx={{ width: '18%' }}>Aksi</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={30} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat data supervisi...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : loadError ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'error.lighter', color: 'error.main' }}
                    >
                      <IconFileAnalytics size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Gagal Memuat Data
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {loadError}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedSupervisions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'grey.100', color: 'text.secondary' }}
                    >
                      <IconUsers size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Data Supervisi
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {searchQuery
                        ? 'Tidak ada supervisi yang cocok dengan pencarian.'
                        : 'Belum ada data supervisi guru yang tercatat.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedSupervisions.map((sup, idx) => {
                  const stage1 = getStageStatus(sup, 1);
                  const stage2 = getStageStatus(sup, 2);
                  const stage3 = getStageStatus(sup, 3);
                  const score = getOverallScore(sup);

                  return (
                    <TableRow
                      key={sup.id || idx}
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
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                          {getTeacherName(sup)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                          NIP: {getTeacherNip(sup)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800', fontSize: '0.8125rem' }}>
                          {getSubjectName(sup)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                          {getClassName(sup)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={stage1.label}
                          color={stage1.color}
                          size="small"
                          sx={{ height: 22, fontSize: '0.72rem', fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={stage2.label}
                          color={stage2.color}
                          size="small"
                          sx={{ height: 22, fontSize: '0.72rem', fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={stage3.label}
                          color={stage3.color}
                          size="small"
                          sx={{ height: 22, fontSize: '0.72rem', fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.875rem' }}>
                          {score !== '-' ? `${score}` : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<IconEye size={14} />}
                          onClick={async () => {
                            setSelectedSupervision(sup);
                            try {
                              const res = await getAdminSupervisionDetailApi(sup.id);
                              const detail = res?.data || res;
                              if (detail && detail.id) {
                                setSelectedSupervision(detail);
                              }
                            } catch (err) {
                              console.warn('Gagal memuat detail supervisi, menggunakan data ringkasan:', err);
                            }
                          }}
                          sx={{
                            borderRadius: '8px',
                            fontWeight: 500,
                            fontSize: '0.72rem',
                            textTransform: 'none',
                            boxShadow: 'none',
                            px: 1.5
                          }}
                        >
                          Lihat Dokumen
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
          count={filteredSupervisions.length}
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

      {/* ─── Document Result Modal ─── */}
      <Dialog
        open={Boolean(selectedSupervision)}
        onClose={() => setSelectedSupervision(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h3" fontWeight={700}>
                Berita Acara Supervisi Akademik
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Detail hasil supervisi klinis guru
              </Typography>
            </Box>
            {selectedSupervision && (
              <Chip
                label={selectedSupervision.statusLabel || (getStageStatus(selectedSupervision, 3).label === 'Selesai' ? 'Final & Sah' : 'Dalam Proses')}
                color={getStageStatus(selectedSupervision, 3).label === 'Selesai' ? 'success' : 'warning'}
                sx={{ fontWeight: 700 }}
              />
            )}
          </Stack>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          {selectedSupervision && (
            <Stack spacing={2.5}>
              <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}` }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">GURU TERSUPERVISI</Typography>
                    <Typography variant="subtitle1" fontWeight={700}>{getTeacherName(selectedSupervision)}</Typography>
                    <Typography variant="caption" color="text.secondary">NIP: {getTeacherNip(selectedSupervision)}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">KEPALA SEKOLAH (PENILAI)</Typography>
                    <Typography variant="subtitle1" fontWeight={700}>{getPrincipalName(selectedSupervision)}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">MATA PELAJARAN / KELAS</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {getSubjectName(selectedSupervision)} — {getClassName(selectedSupervision)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">TANGGAL OBSERVASI</Typography>
                    <Typography variant="body2" fontWeight={600}>{getObservationDate(selectedSupervision)}</Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Aspect Scores */}
              {selectedSupervision.aspects && selectedSupervision.aspects.length > 0 && (
                <Box>
                  <Typography variant="h4" fontWeight={700} sx={{ mb: 1.5 }}>
                    Rincian Penilaian Observasi
                  </Typography>
                  <Stack spacing={1.5}>
                    {selectedSupervision.aspects.map((asp, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          p: 1.8,
                          borderRadius: `${borderRadius}px`,
                          border: `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: 'background.paper'
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle2" fontWeight={700}>
                            {asp.name}
                          </Typography>
                          <Chip
                            label={`Skor: ${asp.score != null ? asp.score : '-'} / 4`}
                            color="primary"
                            size="small"
                            sx={{ fontWeight: 700 }}
                          />
                        </Stack>
                        {asp.note && (
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            Catatan: {asp.note}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Follow up */}
              {selectedSupervision.followUpPlan && (
                <Box sx={{ p: 2, bgcolor: 'primary.light', borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.primary.main}30` }}>
                  <Typography variant="subtitle2" fontWeight={700} color="primary.dark">
                    Rencana Tindak Lanjut Guru
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, color: 'text.primary' }}>
                    {selectedSupervision.followUpPlan}
                  </Typography>
                  {selectedSupervision.targetDate && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      Target Evaluasi: <strong>{selectedSupervision.targetDate}</strong>
                    </Typography>
                  )}
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setSelectedSupervision(null)} variant="outlined">
            Tutup
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<IconPrinter size={18} />}
            onClick={() => window.print()}
            sx={{ fontWeight: 600 }}
          >
            Cetak (PDF)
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
