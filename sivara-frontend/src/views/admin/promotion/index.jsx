// ==============================|| SIVARA LMS — KENAIKAN KELAS & KELULUSAN ||============================== //

import { useState, useEffect, useCallback, useMemo } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TablePagination from '@mui/material/TablePagination';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

// assets & icons
import {
  IconSearch,
  IconRefresh,
  IconUsers,
  IconCheck,
  IconAward,
  IconAlertTriangle,
  IconCalendarTime,
  IconPlayerPlay,
  IconShieldCheck,
  IconSchool,
  IconArrowRight,
  IconFilter
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { useAcademicYear } from 'contexts/AcademicYearContext';
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  StudentIllustration,
  PassRateIllustration,
  GradeIllustration,
  ActiveExamIllustration
} from 'ui-component/illustrations/MetricIllustrations';

import {
  getAcademicYearsApi,
  getActiveAcademicYearApi,
  getClassesApi,
  getPromotionEligibilityApi,
  executePromotionApi
} from 'api/adminAcademic';

export default function PromotionPage() {
  const theme = useTheme();
  const config = useConfig();
  const borderRadius = config?.state?.borderRadius ?? 8;
  const { currentAcademicYear, refreshAcademicYears } = useAcademicYear();

  // State
  const [activeYear, setActiveYear] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [eligibilityData, setEligibilityData] = useState(null);
  const [decisions, setDecisions] = useState({}); // studentId -> { action, targetClassName, originalAction }

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);

  // Rollover Dialog Setup
  const [isRolloverModalOpen, setIsRolloverModalOpen] = useState(false);
  const [targetYear, setTargetYear] = useState('');
  const [targetStartDate, setTargetStartDate] = useState('');
  const [targetEndDate, setTargetEndDate] = useState('');
  const [targetDescription, setTargetDescription] = useState('Tahun Ajaran Baru Kurikulum Merdeka');
  const [confirmText, setConfirmText] = useState('');

  // Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });

  // 1. Initial Data Loader
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      let cur = currentAcademicYear;
      if (!cur) {
        cur = await getActiveAcademicYearApi();
        if (!cur) {
          const all = await getAcademicYearsApi();
          cur = all?.[0] || null;
        }
      }
      setActiveYear(cur);

      const cls = await getClassesApi();
      setClasses(cls || []);

      if (cur?.id) {
        // Pre-compute default next year: "2025/2026" -> "2026/2027"
        if (cur.year) {
          const parts = cur.year.split('/');
          if (parts.length === 2) {
            const y1 = parseInt(parts[0], 10) + 1;
            const y2 = parseInt(parts[1], 10) + 1;
            setTargetYear(`${y1}/${y2}`);
            setTargetStartDate(`${y1}-07-15`);
            setTargetEndDate(`${y2}-06-20`);
          }
        }

        const res = await getPromotionEligibilityApi(cur.id);
        const data = res?.data !== undefined ? res.data : res;
        setEligibilityData(data);

        // Map initial decisions from eligibility roster
        const initialDecisions = {};
        (data?.roster || []).forEach((item) => {
          initialDecisions[item.studentId] = {
            action: item.recommendedAction, // 'PROMOTE' | 'GRADUATE' | 'RETAIN'
            targetClassName: item.defaultTargetClassName || '',
            originalAction: item.recommendedAction
          };
        });
        setDecisions(initialDecisions);
      }
    } catch (err) {
      console.error('Failed to load promotion data:', err);
      showToast('Gagal memuat data kelayakan kenaikan kelas', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentAcademicYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Decision override handler
  const handleDecisionChange = (studentId, field, value) => {
    setDecisions((prev) => {
      const current = prev[studentId] || {};
      const updated = { ...current, [field]: value };

      // Auto update target class if action changes
      if (field === 'action') {
        if (value === 'GRADUATE') {
          updated.targetClassName = 'ALUMNI';
        } else if (value === 'RETAIN') {
          const studentItem = eligibilityData?.roster?.find((s) => s.studentId === studentId);
          updated.targetClassName = studentItem?.currentClassName || '';
        } else if (value === 'PROMOTE') {
          const studentItem = eligibilityData?.roster?.find((s) => s.studentId === studentId);
          updated.targetClassName = studentItem?.defaultTargetClassName || '';
        }
      }

      return {
        ...prev,
        [studentId]: updated
      };
    });
  };

  // Filtered Roster
  const filteredRoster = useMemo(() => {
    if (!eligibilityData?.roster) return [];
    return eligibilityData.roster.filter((item) => {
      // 1. Filter class
      if (selectedClassFilter !== 'ALL' && item.currentClassName !== selectedClassFilter) {
        return false;
      }
      // 2. Filter status
      const userAction = decisions[item.studentId]?.action || item.recommendedAction;
      if (actionFilter !== 'ALL' && userAction !== actionFilter) {
        return false;
      }
      // 3. Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = (item.fullName || item.studentName || '').toLowerCase().includes(query);
        const matchNis = (item.studentNumber || item.studentNis || '').toLowerCase().includes(query);
        if (!matchName && !matchNis) return false;
      }
      return true;
    });
  }, [eligibilityData, selectedClassFilter, actionFilter, searchQuery, decisions]);

  // Accurate Statistics
  const stats = useMemo(() => {
    const roster = eligibilityData?.roster || [];
    let total = roster.length;
    let promote = 0;
    let graduate = 0;
    let retain = 0;
    let overridden = 0;

    roster.forEach((item) => {
      const dec = decisions[item.studentId];
      const act = dec?.action || item.recommendedAction;
      if (act === 'PROMOTE') promote++;
      else if (act === 'GRADUATE') graduate++;
      else if (act === 'RETAIN') retain++;

      if (dec && dec.action && dec.action !== item.recommendedAction) {
        overridden++;
      }
    });

    return { total, promote, graduate, retain, overridden };
  }, [eligibilityData, decisions]);

  // Standardized KPI Metrics with Illustrations (matching Teacher/Exam KPI design)
  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const metrics = [
    {
      title: 'Total Siswa Audit',
      val: loading ? 'Memuat...' : `${stats.total} Siswa`,
      illustration: <StudentIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Rekomendasi Naik Kelas',
      val: loading ? 'Memuat...' : `${stats.promote} Siswa`,
      illustration: <PassRateIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Rekomendasi Lulus',
      val: loading ? 'Memuat...' : `${stats.graduate} Siswa`,
      illustration: <GradeIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Perlu Perhatian / Tinggal',
      val: loading ? 'Memuat...' : `${stats.retain} Siswa`,
      illustration: <ActiveExamIllustration color={primaryColor} orangeColor={orangeColor} />
    }
  ];

  // Rollover Execution
  const handleExecuteRollover = async () => {
    if (!activeYear?.id) return;
    setExecuting(true);
    try {
      const studentDecisionList = Object.entries(decisions).map(([studentId, d]) => ({
        studentId,
        action: d.action,
        targetClassName: d.targetClassName
      }));

      const payload = {
        targetYear,
        targetStartDate,
        targetEndDate,
        targetDescription,
        studentDecisions: studentDecisionList
      };

      await executePromotionApi(activeYear.id, payload);
      showToast(`Sukses! Rollover ke tahun ajaran ${targetYear} berhasil diproses.`, 'success');
      setIsRolloverModalOpen(false);
      setConfirmText('');
      refreshAcademicYears?.();
      loadData();
    } catch (err) {
      console.error('Execution error:', err);
      showToast(err?.response?.data?.message || 'Gagal mengeksekusi kenaikan kelas', 'error');
    } finally {
      setExecuting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* 1. Header & Active Period Information */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary' }}>
              Kenaikan Kelas & Kelulusan
            </Typography>
            {activeYear && (
              <Chip
                icon={<IconCalendarTime size={14} />}
                label={`T.A. ${activeYear.year} • Semester ${activeYear.semester || 1}`}
                size="small"
                sx={{
                  fontWeight: 600,
                  bgcolor: activeYear.status === 'GRADING_LOCKED' ? 'warning.light' : 'primary.light',
                  color: activeYear.status === 'GRADING_LOCKED' ? 'warning.dark' : 'primary.dark'
                }}
              />
            )}
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Evaluasi capaian KKTP Kurikulum Merdeka, penentuan rombel baru, dan eksekusi rollover tahun ajaran.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            variant="outlined"
            size="small"
            startIcon={<IconRefresh size={16} />}
            onClick={loadData}
            disabled={loading}
            sx={{ borderRadius: `${borderRadius}px`, minHeight: 38 }}
          >
            Muat Ulang
          </Button>

          <AnimateButton>
            <Button
              variant="contained"
              color="secondary"
              size="small"
              startIcon={<IconPlayerPlay size={16} />}
              onClick={() => setIsRolloverModalOpen(true)}
              disabled={loading || !eligibilityData?.roster?.length}
              sx={{
                borderRadius: `${borderRadius}px`,
                minHeight: 38,
                px: 2,
                fontWeight: 600,
                boxShadow: 'none'
              }}
            >
              Proses Rollover Tahun Ajaran
            </Button>
          </AnimateButton>
        </Stack>
      </Stack>

      {/* Period Notice Alert */}
      {activeYear?.semester === 1 && (
        <Alert
          severity="info"
          sx={{
            mb: 2.5,
            borderRadius: `${borderRadius}px`,
            border: '1px solid',
            borderColor: 'info.light'
          }}
        >
          <strong>Informasi Siklus Akademik:</strong> Tahun ajaran berjalan saat ini berada di <strong>Semester Ganjil (Semester 1)</strong>. 
          Sesuai standar Dapodik & Kurikulum Merdeka, kenaikan kelas dan kelulusan resmi dieksekusi pada akhir <strong>Semester Genap (Semester 2)</strong>. Namun Anda dapat memanfaatkan matriks di bawah ini untuk simulasi capaian dan audit siswa.
        </Alert>
      )}

      {/* 2. Standardized Metric Segment Bar with Rich Illustrations */}
      <MetricSegmentBar metrics={metrics} sx={{ mb: 2.5 }} />

      {/* 3. Search & Filter Bar (Sekat Component Pattern) */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2.5,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
        >
          {/* Search Box */}
          <TextField
            size="small"
            placeholder="Cari nama peserta didik atau NISN..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            sx={{ minWidth: { xs: '100%', md: 320 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconSearch size="18px" color={theme.palette.text.secondary} />
                  </InputAdornment>
                )
              }
            }}
          />

          {/* Filter Dropdowns */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
            {/* Filter Rombel Asal */}
            <TextField
              select
              size="small"
              value={selectedClassFilter}
              onChange={(e) => {
                setSelectedClassFilter(e.target.value);
                setPage(0);
              }}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="ALL">Semua Rombel ({classes.length})</MenuItem>
              {classes.map((c) => (
                <MenuItem key={c.id} value={c.name}>
                  Kelas {c.name}
                </MenuItem>
              ))}
            </TextField>

            {/* Filter Keputusan */}
            <TextField
              select
              size="small"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(0);
              }}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="ALL">Semua Rekomendasi</MenuItem>
              <MenuItem value="PROMOTE">Naik Kelas ({stats.promote})</MenuItem>
              <MenuItem value="GRADUATE">Lulus Tingkat Akhir ({stats.graduate})</MenuItem>
              <MenuItem value="RETAIN">Perlu Evaluasi ({stats.retain})</MenuItem>
            </TextField>

            {/* Reset Button */}
            {(searchQuery || selectedClassFilter !== 'ALL' || actionFilter !== 'ALL') && (
              <Button
                variant="text"
                size="small"
                color="secondary"
                startIcon={<IconRefresh size="15px" />}
                onClick={() => {
                  setSearchQuery('');
                  setSelectedClassFilter('ALL');
                  setActionFilter('ALL');
                  setPage(0);
                }}
                sx={{ borderRadius: '8px', fontWeight: 500 }}
              >
                Reset
              </Button>
            )}

            {stats.overridden > 0 && (
              <Chip
                label={`${stats.overridden} Di-override Manual`}
                size="small"
                color="warning"
                sx={{ fontWeight: 600, height: 26 }}
              />
            )}
          </Stack>
        </Stack>
      </Paper>

      {/* 4. Main Data Table with Column Partitions (Signature Sekat Pattern) */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        <TableContainer>
          <Table sx={{ minWidth: 850 }} size="small">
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
                <TableCell sx={{ width: 50, textAlign: 'center' }}>No</TableCell>
                <TableCell sx={{ width: 120 }}>NISN</TableCell>
                <TableCell sx={{ minWidth: 220 }}>Nama Peserta Didik</TableCell>
                <TableCell sx={{ width: 110 }} align="center">Rombel Asal</TableCell>
                <TableCell sx={{ width: 110 }} align="center">Rata-rata Nilai</TableCell>
                <TableCell sx={{ width: 170 }}>Rekomendasi Sistem</TableCell>
                <TableCell sx={{ width: 190 }}>Keputusan Akhir (Override)</TableCell>
                <TableCell sx={{ width: 160 }}>Rombel Tujuan Baru</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={32} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat data kelayakan dan rekam akademik siswa...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredRoster.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{
                        width: 44,
                        height: 44,
                        mx: 'auto',
                        mb: 1.5,
                        bgcolor: 'grey.100',
                        color: 'text.secondary'
                      }}
                    >
                      <IconSchool size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Data Siswa Ditemukan
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {searchQuery || selectedClassFilter !== 'ALL' || actionFilter !== 'ALL'
                        ? 'Tidak ada siswa yang cocok dengan filter atau kata kunci pencarian.'
                        : 'Belum ada data siswa terdaftar pada tahun ajaran ini.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRoster
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item, idx) => {
                    const studentId = item.studentId;
                    const dec = decisions[studentId] || {};
                    const currentAction = dec.action || item.recommendedAction;
                    const isOverridden = dec.action && dec.action !== item.recommendedAction;
                    const targetClass = dec.targetClassName ?? item.defaultTargetClassName ?? '';
                    const studentName = item.fullName || item.studentName || '-';
                    const studentNis = item.studentNumber || item.studentNis || '-';
                    const score = item.averageScore ?? item.academicAverage ?? 75;

                    return (
                      <TableRow
                        key={studentId}
                        hover
                        sx={{
                          '&:hover': { bgcolor: 'grey.50' },
                          transition: 'background-color 0.15s ease',
                          bgcolor: isOverridden ? '#fffde7' : 'inherit',
                          '& td, & th': {
                            borderBottom: `1px solid ${theme.palette.grey[200]}`,
                            py: 1.2
                          },
                          '& td:not(:last-of-type), & th:not(:last-of-type)': {
                            borderRight: `1px solid ${theme.palette.grey[200]}`
                          },
                          '&:last-child td, &:last-child th': {
                            borderBottom: 0
                          }
                        }}
                      >
                        {/* No */}
                        <TableCell align="center" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                          {page * rowsPerPage + idx + 1}
                        </TableCell>

                        {/* NISN */}
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>
                          {studentNis}
                        </TableCell>

                        {/* Nama Siswa */}
                        <TableCell>
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Avatar
                              sx={{
                                width: 30,
                                height: 30,
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                bgcolor: 'primary.light',
                                color: 'primary.main'
                              }}
                            >
                              {studentName.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                                {studentName}
                              </Typography>
                              {isOverridden && (
                                <Typography variant="caption" sx={{ color: 'warning.dark', fontWeight: 600 }}>
                                  Override dewan guru
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </TableCell>

                        {/* Rombel Asal */}
                        <TableCell align="center">
                          <Chip
                            label={item.currentClassName || '-'}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 600, height: 22, fontSize: '0.75rem' }}
                          />
                        </TableCell>

                        {/* Rata-rata Nilai */}
                        <TableCell align="center">
                          <Chip
                            label={Number(score).toFixed(1)}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              height: 22,
                              fontSize: '0.75rem',
                              bgcolor: score >= 75 ? '#e8f5e9' : score >= 70 ? '#fff3e0' : '#ffebee',
                              color: score >= 75 ? '#2e7d32' : score >= 70 ? '#e65100' : '#c62828'
                            }}
                          />
                        </TableCell>

                        {/* Rekomendasi Sistem */}
                        <TableCell>
                          <Chip
                            icon={
                              item.recommendedAction === 'PROMOTE' ? (
                                <IconCheck size={13} />
                              ) : item.recommendedAction === 'GRADUATE' ? (
                                <IconAward size={13} />
                              ) : (
                                <IconAlertTriangle size={13} />
                              )
                            }
                            label={
                              item.recommendedAction === 'PROMOTE'
                                ? 'Naik Kelas'
                                : item.recommendedAction === 'GRADUATE'
                                ? 'Lulus'
                                : 'Tinggal / Evaluasi'
                            }
                            size="small"
                            sx={{
                              height: 24,
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              bgcolor:
                                item.recommendedAction === 'PROMOTE'
                                  ? '#e8f5e9'
                                  : item.recommendedAction === 'GRADUATE'
                                  ? '#e1f5fe'
                                  : '#ffebee',
                              color:
                                item.recommendedAction === 'PROMOTE'
                                  ? '#2e7d32'
                                  : item.recommendedAction === 'GRADUATE'
                                  ? '#0277bd'
                                  : '#c62828'
                            }}
                          />
                        </TableCell>

                        {/* Keputusan Akhir (Override) */}
                        <TableCell>
                          <FormControl fullWidth size="small">
                            <Select
                              value={currentAction}
                              onChange={(e) => handleDecisionChange(studentId, 'action', e.target.value)}
                              sx={{
                                height: 32,
                                fontSize: '0.8125rem',
                                bgcolor: isOverridden ? '#fff8e1' : 'transparent'
                              }}
                            >
                              <MenuItem value="PROMOTE">Naik Kelas</MenuItem>
                              <MenuItem value="GRADUATE">Lulus (Tingkat Akhir)</MenuItem>
                              <MenuItem value="RETAIN">Tinggal Kelas</MenuItem>
                            </Select>
                          </FormControl>
                        </TableCell>

                        {/* Rombel Tujuan Baru */}
                        <TableCell>
                          <TextField
                            fullWidth
                            size="small"
                            value={targetClass}
                            onChange={(e) => handleDecisionChange(studentId, 'targetClassName', e.target.value)}
                            disabled={currentAction === 'GRADUATE'}
                            placeholder={currentAction === 'GRADUATE' ? 'ALUMNI' : 'Contoh: 8-A'}
                            slotProps={{
                              input: {
                                sx: { height: 32, fontSize: '0.8125rem', bgcolor: 'background.paper' }
                              }
                            }}
                          />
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
          component="div"
          count={filteredRoster.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 15, 25, 50, 100]}
          labelRowsPerPage="Baris per halaman:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count !== -1 ? count : `lebih dari ${to}`}`}
          sx={{ borderTop: `1px solid ${theme.palette.grey[200]}` }}
        />
      </Paper>

      {/* 5. Bottom Action Summary Card */}
      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          p: 2,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Ringkasan Kesiapan Rollover:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total <strong>{stats.total}</strong> siswa dievaluasi • <strong>{stats.promote}</strong> siap naik kelas, <strong>{stats.graduate}</strong> siap lulus, <strong>{stats.retain}</strong> tinggal kelas.
            </Typography>
          </Box>

          <AnimateButton>
            <Button
              variant="contained"
              color="secondary"
              endIcon={<IconArrowRight size={16} />}
              onClick={() => setIsRolloverModalOpen(true)}
              disabled={loading || !eligibilityData?.roster?.length}
              sx={{ borderRadius: `${borderRadius}px`, px: 2.5, fontWeight: 600, minHeight: 40 }}
            >
              Lanjutkan ke Rollover Tahun Ajaran
            </Button>
          </AnimateButton>
        </Stack>
      </Paper>

      {/* ==================== DIALOG KONFIRMASI ROLLOVER ==================== */}
      <Dialog
        open={isRolloverModalOpen}
        onClose={() => !executing && setIsRolloverModalOpen(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: { borderRadius: `${borderRadius}px` }
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Konfigurasi & Eksekusi Rollover Tahun Ajaran
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Sistem akan mengarsipkan tahun ajaran lama, membuat periode baru, dan memindahkan siswa ke rombel barunya secara atomik (ACID):
          </Typography>

          <Stack spacing={2}>
            {/* Old vs New Year Compare Cards */}
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Paper sx={{ p: 1.5, borderRadius: '8px', bgcolor: 'grey.50', border: `1px solid ${theme.palette.grey[200]}` }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    TAHUN ASAL (DIARSIPKAN)
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                    {activeYear?.year || '-'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Semester {activeYear?.semester || 1}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={6}>
                <Paper sx={{ p: 1.5, borderRadius: '8px', bgcolor: 'primary.lighter', border: `1px solid ${theme.palette.primary.light}` }}>
                  <Typography variant="caption" color="primary.dark" sx={{ fontWeight: 600 }}>
                    TAHUN TARGET (AKTIF)
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.dark', mt: 0.5 }}>
                    {targetYear || '-'}
                  </Typography>
                  <Typography variant="caption" color="primary.dark">
                    Semester 1 (Ganjil)
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Target Year Inputs */}
            <TextField
              fullWidth
              size="small"
              label="Tahun Ajaran Baru (Target)"
              value={targetYear}
              onChange={(e) => setTargetYear(e.target.value)}
              helperText="Format: YYYY/YYYY (contoh: 2026/2027)"
              required
            />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Tanggal Mulai KBM"
                  InputLabelProps={{ shrink: true }}
                  value={targetStartDate}
                  onChange={(e) => setTargetStartDate(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Tanggal Selesai KBM"
                  InputLabelProps={{ shrink: true }}
                  value={targetEndDate}
                  onChange={(e) => setTargetEndDate(e.target.value)}
                  required
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              size="small"
              label="Keterangan Periode"
              value={targetDescription}
              onChange={(e) => setTargetDescription(e.target.value)}
            />

            <Alert severity="warning" sx={{ borderRadius: '8px', mt: 1 }}>
              Ketik nama tahun ajaran baru <strong>{targetYear}</strong> di bawah ini untuk mengonfirmasi:
            </Alert>

            <TextField
              fullWidth
              size="small"
              placeholder={targetYear}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              disabled={executing}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setIsRolloverModalOpen(false)} disabled={executing}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleExecuteRollover}
            disabled={confirmText.trim() !== targetYear.trim() || executing}
            startIcon={executing ? <CircularProgress size={16} color="inherit" /> : <IconShieldCheck size={16} />}
            sx={{ fontWeight: 600, borderRadius: `${borderRadius}px` }}
          >
            {executing ? 'Mengeksekusi Transaksi...' : 'Konfirmasi & Jalankan Rollover'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
