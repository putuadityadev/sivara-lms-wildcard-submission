import { useState, useEffect, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets
import {
  IconCertificate,
  IconLock,
  IconRefresh,
  IconPrinter,
  IconCalendarEvent,
  IconSchool,
} from '@tabler/icons-react';

import {
  getAcademicYearsApi,
  getActiveAcademicYearApi,
  getClassesApi,
  getClassGradebookApi,
  freezeGradesApi,
} from 'api/adminAcademic';
import useConfig from 'hooks/useConfig';
import ReportCardViewModal from '../academic/ReportCardViewModal';

export default function AdminGradebookView() {
  const theme = useTheme();
  const config = useConfig();
  const borderRadius = config?.state?.borderRadius ?? 8;

  // Filter States
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedYearId, setSelectedYearId] = useState('');
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');

  // Pagination States
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Data States
  const [gradebookData, setGradebookData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [freezing, setFreezing] = useState(false);

  // Report Card Modal State
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Toast State
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  // 1. Initial Load: Academic Years & Classes
  useEffect(() => {
    const initFilters = async () => {
      try {
        const [allYears, activeYearRes, rawClasses] = await Promise.all([
          getAcademicYearsApi(),
          getActiveAcademicYearApi(),
          getClassesApi(),
        ]);

        const yearList = Array.isArray(allYears) ? allYears : allYears?.data || [];
        yearList.sort((a, b) => {
          if (a.year !== b.year) return b.year.localeCompare(a.year);
          return b.semester - a.semester;
        });
        setAcademicYears(yearList);

        const currentActive = activeYearRes?.data !== undefined ? activeYearRes.data : activeYearRes;
        const initialYearId = currentActive?.id || yearList[0]?.id || '';
        setSelectedYearId(initialYearId);

        const classList = Array.isArray(rawClasses) ? rawClasses : rawClasses?.data || [];
        setClasses(classList);
        if (classList.length > 0) {
          setSelectedClassId(classList[0].id);
        }
      } catch (err) {
        console.error('Failed to initialize gradebook filters:', err);
        showToast('Gagal memuat filter periode & kelas', 'error');
      }
    };

    initFilters();
  }, []);

  // 2. Load Gradebook Data when filters change
  const loadGradebook = useCallback(async () => {
    if (!selectedYearId || !selectedClassId) return;
    setLoading(true);
    try {
      const res = await getClassGradebookApi(selectedYearId, selectedClassId);
      const data = res?.data !== undefined ? res.data : res;
      setGradebookData(data);
    } catch (err) {
      console.error('Failed to load gradebook ledger:', err);
      showToast('Gagal memuat buku nilai kelas', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedYearId, selectedClassId]);

  useEffect(() => {
    loadGradebook();
  }, [loadGradebook]);

  const handleFreeze = async () => {
    if (!selectedYearId) return;
    const confirmed = window.confirm(
      'PERINGATAN AKADEMIK:\nApakah Anda yakin ingin membekukan nilai semester ini secara permanen?\nStatus periode akan beralih ke ARCHIVED.',
    );
    if (!confirmed) return;

    setFreezing(true);
    try {
      await freezeGradesApi(selectedYearId);
      showToast('Nilai semester berhasil dibekukan secara permanen!');
      loadGradebook();
    } catch (err) {
      showToast(err?.message || 'Gagal membekukan nilai', 'error');
    } finally {
      setFreezing(false);
    }
  };

  const handleOpenReportCard = (student) => {
    setSelectedStudent(student);
    setIsReportOpen(true);
  };

  const selectedYear = academicYears.find((y) => y.id === selectedYearId);
  const isArchived = selectedYear?.status === 'ARCHIVED';

  return (
    <Box>
      {/* 1. Header Title & Subtitle */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            Buku Induk Nilai & Rapor Siswa
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Rekapitulasi nilai capaian pembelajaran Kurikulum Merdeka, audit kelulusan KKTP, dan pencetakan rapor digital resmi.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          {isArchived ? (
            <Chip
              icon={<IconLock size={14} />}
              label="Nilai Terkunci (ARCHIVED)"
              color="default"
              size="small"
              sx={{ fontWeight: 700 }}
            />
          ) : (
            <Button
              variant="contained"
              color="warning"
              size="small"
              startIcon={<IconLock size={16} />}
              onClick={handleFreeze}
              disabled={freezing}
              sx={{ borderRadius: '8px', fontWeight: 600 }}
            >
              {freezing ? 'Membekukan...' : 'Kunci & Freeze Nilai'}
            </Button>
          )}

          <Button
            variant="outlined"
            size="small"
            startIcon={<IconRefresh size={16} />}
            onClick={loadGradebook}
            sx={{ borderRadius: '8px' }}
          >
            Segarkan
          </Button>
        </Stack>
      </Stack>

      {/* 2. Filter Bar Card */}
      <Card
        sx={{
          mb: 3,
          borderRadius: '12px',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 2px 12px 0 rgba(32, 40, 45, 0.05)',
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2} alignItems="center">
            {/* Year Selector */}
            {/* Year Selector */}
            <Grid item xs={12} sm={5} md={4}>
              <FormControl size="small" fullWidth>
                <InputLabel id="year-filter-label">Periode Akademik / Semester</InputLabel>
                <Select
                  labelId="year-filter-label"
                  value={selectedYearId}
                  label="Periode Akademik / Semester"
                  onChange={(e) => {
                    setSelectedYearId(e.target.value);
                    setPage(0);
                  }}
                >
                  {academicYears.map((ay) => (
                    <MenuItem key={ay.id} value={ay.id}>
                      {ay.year} • Semester {ay.semester === 1 ? 'Ganjil' : 'Genap'}{' '}
                      {ay.is_active ? '(Aktif)' : ''}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Class Selector */}
            <Grid item xs={12} sm={5} md={4}>
              <FormControl size="small" fullWidth>
                <InputLabel id="class-filter-label">Rombongan Belajar (Kelas)</InputLabel>
                <Select
                  labelId="class-filter-label"
                  value={selectedClassId}
                  label="Rombongan Belajar (Kelas)"
                  onChange={(e) => {
                    setSelectedClassId(e.target.value);
                    setPage(0);
                  }}
                >
                  {classes.map((c) => {
                    const displayName = c.name?.toLowerCase().startsWith('kelas') ? c.name : `Kelas ${c.name}`;
                    return (
                      <MenuItem key={c.id} value={c.id}>
                        {displayName} {c.homeroom_teacher?.fullName ? `(${c.homeroom_teacher.fullName})` : ''}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Grid>

            {/* Info Badge */}
            <Grid item xs={12} sm={2} md={4}>
              {gradebookData?.class && (
                <Typography variant="body2" color="text.secondary">
                  Wali Kelas: <strong>{gradebookData.class.homeroomTeacher || '-'}</strong> • Total{' '}
                  <strong>{gradebookData.students?.length || 0}</strong> Siswa
                </Typography>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* 3. Gradebook Ledger Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Matriks Nilai Rombel:{' '}
            {gradebookData?.class?.name
              ? gradebookData.class.name.toLowerCase().startsWith('kelas')
                ? gradebookData.class.name
                : `Kelas ${gradebookData.class.name}`
              : 'Kelas'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {selectedYear?.name || 'Periode Akademik'} • Klik tombol Rapor untuk melihat & mencetak dokumen resmi Kurikulum Merdeka
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
            <CircularProgress size={36} color="secondary" />
          </Box>
        ) : gradebookData ? (
          <>
            <TableContainer sx={{ maxHeight: '60vh' }}>
              <Table stickyHeader size="small">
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
                    <TableCell sx={{ minWidth: 100 }}>NISN</TableCell>
                    <TableCell sx={{ minWidth: 180 }}>Nama Peserta Didik</TableCell>
                    {gradebookData.subjects?.map((subj) => (
                      <TableCell key={subj.id} align="center" sx={{ minWidth: 90 }}>
                        <Tooltip title={`${subj.name} (${subj.teacher || 'Guru Pengampu'})`}>
                          <span>{subj.code || subj.name.slice(0, 5)}</span>
                        </Tooltip>
                      </TableCell>
                    ))}
                    <TableCell align="center" sx={{ minWidth: 85, color: 'secondary.main' }}>
                      Rata-rata
                    </TableCell>
                    <TableCell align="center" sx={{ minWidth: 75 }}>
                      Predikat
                    </TableCell>
                    <TableCell align="center" sx={{ minWidth: 100 }}>
                      Dokumen
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {gradebookData.students && gradebookData.students.length > 0 ? (
                    gradebookData.students
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((st, idx) => (
                        <TableRow
                          key={st.studentId}
                          hover
                          sx={{
                            '&:hover': { bgcolor: 'grey.50' },
                            transition: 'background-color 0.15s ease',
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
                          <TableCell align="center">{page * rowsPerPage + idx + 1}</TableCell>
                          <TableCell>{st.studentNumber}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{st.fullName}</TableCell>
                          {gradebookData.subjects?.map((subj) => {
                            const gradeObj = st.grades?.[subj.id];
                            const hasEvaluation =
                              gradeObj &&
                              gradeObj.hasEvaluation !== false &&
                              gradeObj.finalScore !== null &&
                              gradeObj.finalScore !== undefined;

                            return (
                              <TableCell key={subj.id} align="center">
                                {hasEvaluation ? (
                                  <Tooltip
                                    title={`Nilai: ${gradeObj.finalScore} | Predikat: ${gradeObj.letterGrade || '-'} | Presensi: ${gradeObj.attendanceRate ?? 100}%`}
                                  >
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        fontWeight: 600,
                                        color:
                                          gradeObj.finalScore < 70
                                            ? 'error.main'
                                            : gradeObj.finalScore >= 85
                                            ? 'success.dark'
                                            : 'text.primary',
                                      }}
                                    >
                                      {gradeObj.finalScore}
                                    </Typography>
                                  </Tooltip>
                                ) : (
                                  <Tooltip title="Belum ada rekaman nilai tugas atau ujian untuk mata pelajaran ini">
                                    <Typography variant="body2" sx={{ color: 'text.disabled', fontWeight: 500 }}>
                                      -
                                    </Typography>
                                  </Tooltip>
                                )}
                              </TableCell>
                            );
                          })}
                          <TableCell align="center" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                            {st.averageScore !== null && st.averageScore !== undefined && st.letterGrade !== '-'
                              ? st.averageScore
                              : '-'}
                          </TableCell>
                          <TableCell align="center">
                            {st.letterGrade && st.letterGrade !== '-' ? (
                              <Chip
                                label={st.letterGrade}
                                size="small"
                                color={st.letterGrade === 'A' ? 'success' : st.letterGrade === 'B' ? 'primary' : 'warning'}
                                sx={{ fontWeight: 700, height: 22 }}
                              />
                            ) : (
                              <Chip
                                label="-"
                                size="small"
                                sx={{ fontWeight: 600, height: 22, bgcolor: 'grey.100', color: 'text.secondary' }}
                              />
                            )}
                          </TableCell>
                          <TableCell align="center">
                            <Button
                              variant="outlined"
                              color="secondary"
                              size="small"
                              startIcon={<IconCertificate size={14} />}
                              onClick={() => handleOpenReportCard(st)}
                              sx={{ borderRadius: '6px', fontSize: '0.75rem', py: 0.2 }}
                            >
                              Rapor
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6 + (gradebookData.subjects?.length || 0)} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          Tidak ada siswa terdaftar dalam rombel ini.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Table Pagination */}
            <TablePagination
              component="div"
              count={gradebookData.students?.length || 0}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50, 100]}
              labelRowsPerPage="Baris per halaman:"
              labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count !== -1 ? count : `lebih dari ${to}`}`}
              sx={{ borderTop: `1px solid ${theme.palette.grey[200]}` }}
            />
          </>
        ) : null}
      </Paper>

      {/* 4. Report Card View Modal */}
      {selectedStudent && (
        <ReportCardViewModal
          open={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          academicYearId={selectedYearId}
          studentId={selectedStudent.studentId}
          studentName={selectedStudent.fullName}
        />
      )}

      {/* Snackbar Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
