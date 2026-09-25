// ==============================|| SIVARA LMS — PRINCIPAL OFFICIAL REPORTS & REKAPITULASI ||============================== //

import { useState, useEffect, useMemo } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

// assets & icons
import {
  IconFileAnalytics,
  IconPrinter,
  IconDownload,
  IconSearch,
  IconAward,
  IconUsers,
  IconCheck,
  IconEye,
  IconTrendingUp
} from '@tabler/icons-react';

// project imports
import useConfig from 'hooks/useConfig';
import { getSupervisionsApi } from 'api/supervision';
import { getSchoolSettingsApi } from 'api/adminSettings';
import EmptyState from 'ui-component/cards/EmptyState';
import { adaptSupervision } from '../teachers/supervisionAdapter';
import SupervisionPrintDocumentModal from '../teachers/SupervisionPrintDocumentModal';
import SupervisionDetailModal from '../teachers/SupervisionDetailModal';

export default function PrincipalReports() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [loading, setLoading] = useState(true);
  const [supervisions, setSupervisions] = useState([]);
  const [schoolSetting, setSchoolSetting] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [predicateFilter, setPredicateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modals
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [selectedSupervision, setSelectedSupervision] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Fetch data
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        setLoading(true);
        const [supRes, schoolRes] = await Promise.allSettled([
          getSupervisionsApi({ limit: 150 }),
          getSchoolSettingsApi()
        ]);

        if (!isMounted) return;

        if (supRes.status === 'fulfilled' && supRes.value) {
          const raw = Array.isArray(supRes.value) ? supRes.value : (supRes.value?.data || supRes.value?.items || []);
          const adapted = raw.map(adaptSupervision).filter(Boolean);
          setSupervisions(adapted);
        }

        if (schoolRes.status === 'fulfilled' && schoolRes.value) {
          setSchoolSetting(schoolRes.value?.data || schoolRes.value);
        }
      } catch (err) {
        console.error('Failed to load supervision reports:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filtered supervisions
  const filteredSupervisions = useMemo(() => {
    return supervisions.filter((item) => {
      const matchSearch =
        (item.teacherName && item.teacherName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.nip && item.nip.includes(searchQuery)) ||
        (item.subject && item.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.className && item.className.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchPredicate =
        predicateFilter === 'all' ||
        (predicateFilter === 'Sangat Baik' && item.predicate === 'Sangat Baik') ||
        (predicateFilter === 'Baik' && item.predicate === 'Baik') ||
        (predicateFilter === 'Cukup' && item.predicate === 'Cukup') ||
        (predicateFilter === 'Perlu Bimbingan' && (item.predicate === 'Perlu Bimbingan' || item.predicate === 'Perlu Pembinaan'));

      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' && item.status === 'completed') ||
        (statusFilter === 'scheduled' && item.status !== 'completed');

      return matchSearch && matchPredicate && matchStatus;
    });
  }, [supervisions, searchQuery, predicateFilter, statusFilter]);

  // Statistics
  const totalTeachers = supervisions.length;
  const completedCount = supervisions.filter((s) => s.status === 'completed').length;
  const completionRate = totalTeachers > 0 ? Math.round((completedCount / totalTeachers) * 100) : 0;

  const completedItems = supervisions.filter((s) => s.status === 'completed' && s.finalScore != null);
  const averageFinalScore =
    completedItems.length > 0
      ? (completedItems.reduce((acc, curr) => acc + curr.finalScore, 0) / completedItems.length).toFixed(1)
      : '0.0';

  const countSangatBaik = supervisions.filter((s) => s.predicate === 'Sangat Baik').length;
  const countBaik = supervisions.filter((s) => s.predicate === 'Baik').length;
  const countCukup = supervisions.filter((s) => s.predicate === 'Cukup').length;
  const countBimbingan = supervisions.filter((s) => s.predicate === 'Perlu Bimbingan' || s.predicate === 'Perlu Pembinaan').length;

  // Handlers
  const handleOpenPrintAll = () => {
    setSelectedSupervision(null);
    setPrintModalOpen(true);
  };

  const handleOpenPrintSingle = (item) => {
    setSelectedSupervision(item);
    setPrintModalOpen(true);
  };

  const handleOpenDetail = (item) => {
    setSelectedSupervision(item);
    setDetailModalOpen(true);
  };

  const handleExportCsv = () => {
    if (!supervisions || supervisions.length === 0) return;

    const headers = [
      'No',
      'Nama Guru',
      'NIP',
      'Mata Pelajaran',
      'Rombel',
      'Tanggal Observasi',
      'Skor Perencanaan (RPP)',
      'Skor Observasi Kelas',
      'Nilai Akhir',
      'Predikat',
      'Status Supervisi',
      'Rekomendasi Tindak Lanjut'
    ];

    const rows = supervisions.map((s, idx) => [
      idx + 1,
      `"${(s.teacherName || '').replace(/"/g, '""')}"`,
      `"${s.nip || '-'}"`,
      `"${(s.subject || '').replace(/"/g, '""')}"`,
      `"${s.className || '-'}"`,
      s.scheduledDate || '-',
      s.planningScore ?? '-',
      s.observationScore ?? '-',
      s.finalScore ?? '-',
      s.predicate || '-',
      s.status === 'completed' ? 'Tuntas Disupervisi' : 'Belum Terjadwal',
      `"${(s.aspects?.feedback?.rencanaTindakLanjut || s.topic || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Rekapitulasi_Supervisi_Akademik_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box sx={{ pb: 4 }}>
      {/* 1. Official Header Banner */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={2}
        >
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <IconFileAnalytics size="24px" />
              </Box>
              <Box>
                <Typography
                  variant="h2"
                  sx={{
                    fontWeight: 700,
                    color: 'text.primary',
                    fontSize: { xs: '1.25rem', sm: '1.45rem' }
                  }}
                >
                  Laporan & Rekapitulasi
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                  Rekapitulasi supervisi akademik semester berjalan{schoolSetting?.schoolName ? ` • ${schoolSetting.schoolName}` : ''}
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Stack direction="row" spacing={1.5} sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<IconDownload size="18px" />}
              onClick={handleExportCsv}
              disabled={loading || supervisions.length === 0}
              sx={{
                borderRadius: `${borderRadius}px`,
                fontWeight: 600,
                textTransform: 'none',
                minHeight: 38,
                flex: { xs: 1, sm: 'initial' },
                whiteSpace: 'nowrap'
              }}
            >
              Ekspor CSV
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<IconPrinter size="18px" />}
              onClick={handleOpenPrintAll}
              disabled={loading || supervisions.length === 0}
              sx={{
                borderRadius: `${borderRadius}px`,
                fontWeight: 600,
                textTransform: 'none',
                minHeight: 38,
                flex: { xs: 1, sm: 'initial' },
                whiteSpace: 'nowrap'
              }}
            >
              Cetak Berita Acara
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* 2. Key Metrics Overview Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Total Dewan Guru
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mt: 0.5 }}>
                  {totalTeachers}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  bgcolor: 'grey.100',
                  color: 'grey.700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconUsers size="22px" />
              </Box>
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
              Sasaran supervisi akademik semester
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Tuntas Disupervisi
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mt: 0.5, color: 'success.main' }}>
                  {completedCount} <Typography component="span" variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>({completionRate}%)</Typography>
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  bgcolor: 'success.light',
                  color: 'success.dark',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconCheck size="22px" />
              </Box>
            </Stack>
            <Box sx={{ mt: 1.5 }}>
              <LinearProgress
                variant="determinate"
                value={completionRate}
                color="success"
                sx={{ height: 6, borderRadius: 3, bgcolor: 'grey.200' }}
              />
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Rata-rata Skor
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mt: 0.5, color: 'primary.main' }}>
                  {averageFinalScore} <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>/ 100</Typography>
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconAward size="22px" />
              </Box>
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
              Predikat rata-rata hasil penilaian
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Distribusi Kinerja
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                  {countSangatBaik} Sangat Baik • {countBaik} Baik
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  bgcolor: 'warning.light',
                  color: 'warning.dark',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconTrendingUp size="22px" />
              </Box>
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
              {countCukup} Cukup • {countBimbingan} Perlu Bimbingan
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* 3. Filter Bar & Table Section */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 2.5 },
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
          <TextField
            size="small"
            placeholder="Cari guru, NIP, mapel, atau rombel..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: { xs: '100%', sm: 320 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconSearch size="16px" color={theme.palette.grey[500]} />
                </InputAdornment>
              )
            }}
          />

          <Stack direction="row" spacing={1.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            <TextField
              select
              size="small"
              value={predicateFilter}
              onChange={(e) => setPredicateFilter(e.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="all">Semua Predikat</MenuItem>
              <MenuItem value="Sangat Baik">Sangat Baik (A)</MenuItem>
              <MenuItem value="Baik">Baik (B)</MenuItem>
              <MenuItem value="Cukup">Cukup (C)</MenuItem>
              <MenuItem value="Perlu Bimbingan">Perlu Bimbingan</MenuItem>
            </TextField>

            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="all">Semua Status</MenuItem>
              <MenuItem value="completed">Tuntas</MenuItem>
              <MenuItem value="scheduled">Terjadwal</MenuItem>
            </TextField>
          </Stack>
        </Stack>

        {/* Official Rekapitulasi Table */}
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6, gap: 1.5 }}>
            <CircularProgress size={32} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Memuat dokumen rekapitulasi supervisi sekolah...
            </Typography>
          </Box>
        ) : filteredSupervisions.length === 0 ? (
          <EmptyState
            type="filter"
            title="Data Supervisi Tidak Ditemukan"
            description={
              searchQuery || predicateFilter !== 'all' || statusFilter !== 'all'
                ? 'Tidak ada data supervisi yang cocok dengan filter pencarian yang diterapkan.'
                : 'Belum ada data supervisi akademik yang tercatat untuk periode ini.'
            }
            actionLabel={searchQuery || predicateFilter !== 'all' || statusFilter !== 'all' ? 'Reset Filter' : undefined}
            onAction={() => {
              setSearchQuery('');
              setPredicateFilter('all');
              setStatusFilter('all');
            }}
            sx={{ py: 4 }}
          />
        ) : (
          <>
            <TableContainer sx={{ borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}`, overflow: 'hidden' }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: theme.palette.grey[50] }}>
                  <TableRow sx={{ '& th': { borderBottom: `1px solid ${theme.palette.grey[200]}` } }}>
                    <TableCell sx={{ fontWeight: 700, width: 48, textAlign: 'center', color: 'text.secondary' }}>No</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Nama Guru & NIP</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Mata Pelajaran</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Rombel</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Tgl Observasi</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: 'center', color: 'text.secondary' }}>Skor RPP</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: 'center', color: 'text.secondary' }}>Skor Observasi</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: 'center', color: 'text.secondary' }}>Nilai Akhir</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: 'center', color: 'text.secondary' }}>Predikat</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: 'center', width: 90, color: 'text.secondary' }}>Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredSupervisions
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((item, index) => {
                      const finalIndex = page * rowsPerPage + index + 1;
                      const isComplete = item.status === 'completed';

                      return (
                        <TableRow
                          key={item.id}
                          hover
                          sx={{
                            '& td': { borderBottom: `1px solid ${theme.palette.grey[200]}` },
                            '&:last-child td': { borderBottom: 0 }
                          }}
                        >
                          <TableCell sx={{ textAlign: 'center', color: 'text.secondary', fontWeight: 600 }}>
                            {finalIndex}
                          </TableCell>

                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                              {item.teacherName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                              NIP. {item.nip}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography variant="body2">{item.subject}</Typography>
                          </TableCell>

                          <TableCell>
                            <Chip label={item.className} size="small" variant="outlined" sx={{ height: 22, fontSize: '0.6875rem' }} />
                          </TableCell>

                          <TableCell>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {item.scheduledDate}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ textAlign: 'center' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {item.planningScore || '-'}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ textAlign: 'center' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {item.observationScore || '-'}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ textAlign: 'center' }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 700,
                                color: isComplete ? 'primary.main' : 'text.disabled'
                              }}
                            >
                              {item.finalScore || '-'}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ textAlign: 'center' }}>
                            <Chip
                              label={item.predicate || 'Belum Ada'}
                              size="small"
                              color={
                                item.predicate === 'Sangat Baik'
                                  ? 'success'
                                  : item.predicate === 'Baik'
                                  ? 'primary'
                                  : item.predicate === 'Cukup'
                                  ? 'warning'
                                  : 'default'
                              }
                              variant={item.predicate ? 'filled' : 'outlined'}
                              sx={{ height: 22, fontSize: '0.6875rem', fontWeight: 700 }}
                            />
                          </TableCell>

                          <TableCell sx={{ textAlign: 'center' }}>
                            <Stack direction="row" spacing={0.5} justifyContent="center">
                              <Tooltip title="Lihat Detail Rubrik & KBM">
                                <IconButton size="small" onClick={() => handleOpenDetail(item)}>
                                  <IconEye size="16px" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Cetak Lembar Evaluasi">
                                <IconButton size="small" color="primary" onClick={() => handleOpenPrintSingle(item)}>
                                  <IconPrinter size="16px" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredSupervisions.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage="Baris per halaman:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} dari ${count}`}
            />
          </>
        )}
      </Paper>

      {/* Modals */}
      <SupervisionPrintDocumentModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        supervisionItem={selectedSupervision}
        allSupervisions={supervisions}
      />

      <SupervisionDetailModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        supervisionItem={selectedSupervision}
        onPrint={handleOpenPrintSingle}
      />
    </Box>
  );
}
