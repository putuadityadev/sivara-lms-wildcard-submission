import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';

// assets
import {
  IconPrinter,
  IconX,
  IconCertificate,
  IconSchool,
  IconCheck,
  IconFileText,
} from '@tabler/icons-react';

import { getStudentReportCardApi } from 'api/adminAcademic';

export default function ReportCardViewModal({
  open,
  onClose,
  academicYearId,
  studentId,
  studentName,
}) {
  const theme = useTheme();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && academicYearId && studentId) {
      loadReportCard();
    } else {
      setReportData(null);
    }
  }, [open, academicYearId, studentId]);

  const loadReportCard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getStudentReportCardApi(academicYearId, studentId);
      const data = res?.data !== undefined ? res.data : res;
      setReportData(data);
    } catch (err) {
      console.error('Failed to load report card:', err);
      setError(err?.message || 'Gagal memuat buku rapor digital');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getPredikatBadge = (predikat) => {
    switch (predikat) {
      case 'A':
        return <Chip label="A (Sangat Baik)" color="success" size="small" sx={{ fontWeight: 700 }} />;
      case 'B':
        return <Chip label="B (Baik)" color="primary" size="small" sx={{ fontWeight: 600 }} />;
      case 'C':
        return <Chip label="C (Cukup)" color="warning" size="small" sx={{ fontWeight: 600 }} />;
      default:
        return <Chip label="D (Perlu Bimbingan)" color="error" size="small" sx={{ fontWeight: 600 }} />;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '12px',
          maxHeight: '90vh',
          '@media print': {
            boxShadow: 'none',
            margin: 0,
            maxWidth: '100% !important',
            width: '100% !important',
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
          '@media print': { display: 'none' },
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <IconCertificate size={22} color={theme.palette.secondary.main} />
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Buku Rapor Digital Siswa
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Standar Kemendikbudristek • Kurikulum Merdeka
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<IconPrinter size={16} />}
            onClick={handlePrint}
            sx={{ borderRadius: '8px' }}
          >
            Cetak Rapor
          </Button>
          <Button
            variant="text"
            color="secondary"
            size="small"
            onClick={onClose}
            sx={{ minWidth: 36, p: 0.5 }}
          >
            <IconX size={20} />
          </Button>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
            <CircularProgress size={36} color="secondary" />
          </Box>
        ) : error ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="error">{error}</Typography>
          </Box>
        ) : reportData ? (
          <Box sx={{ p: { xs: 1, sm: 2 } }}>
            {/* 1. School Header / KOP */}
            <Box
              sx={{
                textAlign: 'center',
                pb: 2,
                mb: 2,
                borderBottom: '2px solid',
                borderColor: 'text.primary',
              }}
            >
              <Typography variant="h3" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>
                {reportData.school?.name || 'LEMBAGA PENDIDIKAN'}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5 }}>
                DINAS PENDIDIKAN, KEPEMUDAAN, DAN OLAHRAGA
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {reportData.school?.address} • NPSN: {reportData.school?.npsn} • Akreditasi:{' '}
                {reportData.school?.accreditation}
              </Typography>
            </Box>

            {/* 2. Student & Term Info Matrix */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 3,
                borderRadius: '8px',
                bgcolor: 'grey.50',
              }}
            >
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={0.7}>
                    <Typography variant="body2">
                      <strong>Nama Peserta Didik:</strong> {reportData.student?.fullName || studentName}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Nomor Induk / NISN:</strong> {reportData.student?.nisn}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Kelas / Rombel:</strong> {reportData.student?.className}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={0.7}>
                    <Typography variant="body2">
                      <strong>Tahun Ajaran:</strong> {reportData.academicPeriod?.year}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Semester:</strong> {reportData.academicPeriod?.semester}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Fase Kurikulum:</strong> {reportData.student?.phase} (SMP Kelas{' '}
                      {reportData.student?.gradeLevel})
                    </Typography>
                  </Stack>
                </Grid>
              </Grid>
            </Paper>

            {/* 3. Subject Grades Table */}
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>
              A. Capaian Hasil Belajar Mata Pelajaran
            </Typography>

            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '8px', mb: 3 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, width: 40 }}>No</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Mata Pelajaran & Guru</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700, width: 70 }}>
                      Tugas
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700, width: 70 }}>
                      STS
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700, width: 70 }}>
                      SAS
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700, width: 80 }}>
                      Nilai Akhir
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700, width: 90 }}>
                      Predikat
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Capaian Kompetensi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reportData.grades && reportData.grades.length > 0 ? (
                    reportData.grades.map((g, idx) => (
                      <TableRow key={g.subjectId || idx}>
                        <TableCell align="center">{idx + 1}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {g.subjectName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {g.teacherName}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">{g.assignmentAvg ?? '-'}</TableCell>
                        <TableCell align="center">{g.midExamScore ?? '-'}</TableCell>
                        <TableCell align="center">{g.finalExamScore ?? '-'}</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                          {g.finalScore}
                        </TableCell>
                        <TableCell align="center">{getPredikatBadge(g.letterGrade)}</TableCell>
                        <TableCell>
                          <Typography variant="caption" sx={{ lineHeight: 1.4, display: 'block' }}>
                            {g.competencyNotes || '-'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                        <Typography variant="body2" color="text.secondary">
                          Belum ada data nilai mata pelajaran untuk periode ini.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* 4. Aggregate Summary */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 4,
                borderRadius: '8px',
                bgcolor: 'grey.50',
                display: 'flex',
                justifyContent: 'space-around',
                textAlign: 'center',
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total Mata Pelajaran
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {reportData.summary?.totalSubjects || 0}
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Rata-rata Nilai Akhir
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                  {reportData.summary?.averageScore || 0}
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Predikat Umum
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {reportData.summary?.overallPredikat || '-'}
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Tingkat Kehadiran
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                  {reportData.summary?.averageAttendance || 100}%
                </Typography>
              </Box>
            </Paper>

            {/* 5. Official Signatures (Buku Rapor Kemendikbud) */}
            <Grid container spacing={2} sx={{ mt: 3, pt: 2, textAlign: 'center' }}>
              <Grid item xs={4}>
                <Typography variant="body2">Mengetahui,</Typography>
                <Typography variant="body2">Orang Tua / Wali Siswa</Typography>
                <Box sx={{ height: 60 }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  ( ............................................ )
                </Typography>
              </Grid>

              <Grid item xs={4}>
                <Typography variant="body2">
                  {reportData.school?.city ? `${reportData.school.city}, ` : ''}{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </Typography>
                <Typography variant="body2">Wali Kelas,</Typography>
                <Box sx={{ height: 60 }} />
                <Typography variant="body2" sx={{ fontWeight: 700, textDecoration: 'underline' }}>
                  {reportData.homeroomTeacher?.name || 'Wali Kelas'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  NIP. {reportData.homeroomTeacher?.nip || '-'}
                </Typography>
              </Grid>

              <Grid item xs={4}>
                <Typography variant="body2">Mengetahui,</Typography>
                <Typography variant="body2">Kepala Sekolah</Typography>
                <Box sx={{ height: 60 }} />
                <Typography variant="body2" sx={{ fontWeight: 700, textDecoration: 'underline' }}>
                  {reportData.school?.headmasterName || 'Kepala Sekolah'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  NIP. {reportData.school?.headmasterNip || '-'}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5, borderTop: '1px solid', borderColor: 'divider', '@media print': { display: 'none' } }}>
        <Button onClick={onClose} variant="outlined" color="inherit" sx={{ borderRadius: '8px' }}>
          Tutup
        </Button>
        <Button
          onClick={handlePrint}
          variant="contained"
          color="secondary"
          startIcon={<IconPrinter size={16} />}
          sx={{ borderRadius: '8px' }}
        >
          Cetak Dokumen Rapor
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ReportCardViewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  academicYearId: PropTypes.string,
  studentId: PropTypes.string,
  studentName: PropTypes.string,
};
