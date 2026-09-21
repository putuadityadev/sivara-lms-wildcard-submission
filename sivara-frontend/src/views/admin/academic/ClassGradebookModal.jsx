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
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';

// assets
import {
  IconBook,
  IconX,
  IconLock,
  IconCertificate,
  IconRefresh,
} from '@tabler/icons-react';

import { getClassGradebookApi, freezeGradesApi } from 'api/adminAcademic';
import ReportCardViewModal from './ReportCardViewModal';

export default function ClassGradebookModal({
  open,
  onClose,
  academicYear,
  classes = [],
  onRefreshPeriod,
}) {
  const theme = useTheme();
  const [selectedClassId, setSelectedClassId] = useState('');
  const [gradebookData, setGradebookData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [freezing, setFreezing] = useState(false);
  const [freezeSuccess, setFreezeSuccess] = useState(false);

  // Report Card Sub-Modal State
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    if (open && classes && classes.length > 0) {
      if (!selectedClassId || !classes.some((c) => c.id === selectedClassId)) {
        setSelectedClassId(classes[0].id);
      }
    }
  }, [open, classes, selectedClassId]);

  useEffect(() => {
    if (open && academicYear?.id && selectedClassId) {
      loadClassGradebook();
    }
  }, [open, academicYear?.id, selectedClassId]);

  const loadClassGradebook = async () => {
    if (!selectedClassId || !academicYear?.id) return;
    setLoading(true);
    try {
      const res = await getClassGradebookApi(academicYear.id, selectedClassId);
      const data = res?.data !== undefined ? res.data : res;
      setGradebookData(data);
    } catch (err) {
      console.error('Failed to load class gradebook:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFreezeGrades = async () => {
    if (!academicYear?.id) return;
    const confirmed = window.confirm(
      `PERINGATAN HUKUM AKADEMIK:\nApakah Anda yakin ingin membekukan (freeze) seluruh rekapitulasi nilai untuk ${academicYear.name}?\n\nSetelah difreeze, nilai akan menjadi snapshot permanen dan status semester akan beralih ke ARCHIVED.`,
    );
    if (!confirmed) return;

    setFreezing(true);
    try {
      await freezeGradesApi(academicYear.id);
      setFreezeSuccess(true);
      if (onRefreshPeriod) onRefreshPeriod();
      loadClassGradebook();
    } catch (err) {
      alert(err?.message || 'Gagal membekukan nilai semester');
    } finally {
      setFreezing(false);
    }
  };

  const handleOpenReportCard = (student) => {
    setSelectedStudent(student);
    setReportModalOpen(true);
  };

  const isArchived = academicYear?.status === 'ARCHIVED';

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px', minHeight: '600px' },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <IconBook size={24} color={theme.palette.secondary.main} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Buku Induk Nilai Semester (Gradebook Ledger)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {academicYear?.name || 'Tahun Ajaran Aktif'} • Rekapitulasi Rapor Siswa
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            {isArchived ? (
              <Chip
                icon={<IconLock size={14} />}
                label="Nilai Terkunci Permanen (ARCHIVED)"
                color="default"
                size="small"
                sx={{ fontWeight: 600 }}
              />
            ) : (
              <Button
                variant="contained"
                color="warning"
                size="small"
                startIcon={<IconLock size={16} />}
                onClick={handleFreezeGrades}
                disabled={freezing}
                sx={{ borderRadius: '8px', fontWeight: 600 }}
              >
                {freezing ? 'Membekukan...' : 'Kunci & Freeze Nilai Semester'}
              </Button>
            )}

            <IconButton onClick={loadClassGradebook} size="small" sx={{ ml: 1 }}>
              <IconRefresh size={18} />
            </IconButton>

            <IconButton onClick={onClose} size="small">
              <IconX size={20} />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          {/* Class Selector Header */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={2}
            sx={{ mb: 2.5 }}
          >
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="class-select-label">Pilih Rombongan Belajar</InputLabel>
              <Select
                labelId="class-select-label"
                value={selectedClassId}
                label="Pilih Rombongan Belajar"
                onChange={(e) => setSelectedClassId(e.target.value)}
              >
                {classes.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    Kelas {c.name} {c.homeroomTeacher ? `(${c.homeroomTeacher})` : ''}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {gradebookData?.class && (
              <Typography variant="body2" color="text.secondary">
                Wali Kelas: <strong>{gradebookData.class.homeroomTeacher || '-'}</strong> • Total{' '}
                <strong>{gradebookData.students?.length || 0}</strong> Siswa
              </Typography>
            )}
          </Stack>

          {/* Ledger Table */}
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
              <CircularProgress size={36} color="secondary" />
            </Box>
          ) : gradebookData ? (
            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{ borderRadius: '8px', maxHeight: '55vh' }}
            >
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { bgcolor: 'grey.100', fontWeight: 700 } }}>
                    <TableCell sx={{ width: 40 }}>No</TableCell>
                    <TableCell sx={{ minWidth: 80 }}>NISN</TableCell>
                    <TableCell sx={{ minWidth: 160 }}>Nama Peserta Didik</TableCell>
                    {gradebookData.subjects?.map((subj) => (
                      <TableCell key={subj.id} align="center" sx={{ minWidth: 85 }}>
                        <Tooltip title={`${subj.name} (${subj.teacher || 'Guru Pengampu'})`}>
                          <span>{subj.code || subj.name.slice(0, 4)}</span>
                        </Tooltip>
                      </TableCell>
                    ))}
                    <TableCell align="center" sx={{ minWidth: 80, color: 'secondary.main' }}>
                      Rata-rata
                    </TableCell>
                    <TableCell align="center" sx={{ minWidth: 70 }}>
                      Predikat
                    </TableCell>
                    <TableCell align="center" sx={{ minWidth: 120 }}>
                      Aksi Rapor
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {gradebookData.students && gradebookData.students.length > 0 ? (
                    gradebookData.students.map((st, idx) => (
                      <TableRow key={st.studentId} hover>
                        <TableCell align="center">{idx + 1}</TableCell>
                        <TableCell>{st.studentNumber}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{st.fullName}</TableCell>
                        {gradebookData.subjects?.map((subj) => {
                          const gradeObj = st.grades?.[subj.id];
                          return (
                            <TableCell key={subj.id} align="center">
                              {gradeObj ? (
                                <Tooltip
                                  title={`Nilai: ${gradeObj.finalScore} | Predikat: ${gradeObj.letterGrade} | Hadir: ${gradeObj.attendanceRate}%`}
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
                                '-'
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell align="center" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                          {st.averageScore}
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={st.letterGrade}
                            size="small"
                            color={st.letterGrade === 'A' ? 'success' : st.letterGrade === 'B' ? 'primary' : 'warning'}
                            sx={{ fontWeight: 700, height: 22 }}
                          />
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
          ) : null}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button onClick={onClose} variant="outlined" sx={{ borderRadius: '8px' }}>
            Tutup
          </Button>
        </DialogActions>
      </Dialog>

      {/* Individual Student Report Card Viewer */}
      {selectedStudent && (
        <ReportCardViewModal
          open={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          academicYearId={academicYear?.id}
          studentId={selectedStudent.studentId}
          studentName={selectedStudent.fullName}
        />
      )}
    </>
  );
}

ClassGradebookModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  academicYear: PropTypes.object,
  classes: PropTypes.array,
  onRefreshPeriod: PropTypes.func,
};
