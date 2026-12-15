// ==============================|| BULK GRADING MODAL (PERFECTLY BALANCED 4-TIER UI) ||============================== //

import { useState, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

// assets & icons
import {
  IconX,
  IconSearch,
  IconSend,
  IconDeviceFloppy,
  IconEye
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

export default function BulkGradingModal({
  open,
  onClose,
  assignment,
  onSaveGrading,
  onPreviewSubmission
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Local state for grades & feedback inputs
  const [submissionsState, setSubmissionsState] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'need_grading', 'graded', 'not_submitted'
  const [quickScoreInput, setQuickScoreInput] = useState('');

  // Initialize or reset when assignment changes
  useEffect(() => {
    if (assignment && assignment.submissions) {
      setSubmissionsState(
        assignment.submissions.map((sub) => ({
          ...sub,
          currentScore: sub.score !== null && sub.score !== undefined ? sub.score : '',
          currentFeedback: sub.feedback || ''
        }))
      );
    } else {
      setSubmissionsState([]);
    }
  }, [assignment]);

  // Handle score change for single student
  const handleScoreChange = (studentId, value) => {
    if (value === '' || (/^\d+$/.test(value) && Number(value) >= 0 && Number(value) <= 100)) {
      setSubmissionsState((prev) =>
        prev.map((item) =>
          item.studentId === studentId ? { ...item, currentScore: value } : item
        )
      );
    }
  };

  // Handle feedback change for single student
  const handleFeedbackChange = (studentId, value) => {
    setSubmissionsState((prev) =>
      prev.map((item) =>
        item.studentId === studentId ? { ...item, currentFeedback: value } : item
      )
    );
  };

  // Bulk actions: Set score for all empty submitted students
  const handleApplyQuickScore = () => {
    if (quickScoreInput === '' || isNaN(Number(quickScoreInput))) return;
    const scoreVal = Math.min(100, Math.max(0, Number(quickScoreInput)));
    setSubmissionsState((prev) =>
      prev.map((item) => {
        const canGrade = item.status !== 'not_submitted';
        if (canGrade && (item.currentScore === '' || item.currentScore === null || item.currentScore === undefined)) {
          return { ...item, currentScore: scoreVal };
        }
        return item;
      })
    );
    setQuickScoreInput('');
  };

  // Calculated summary
  const summary = useMemo(() => {
    const total = submissionsState.length;
    let submitted = 0;
    let graded = 0;
    let notSubmitted = 0;
    let sumScore = 0;

    submissionsState.forEach((item) => {
      const isGraded = item.currentScore !== '' && item.currentScore !== null && item.currentScore !== undefined;
      const isSub = item.status !== 'not_submitted';
      if (isSub) {
        submitted += 1;
        if (isGraded) {
          graded += 1;
          sumScore += Number(item.currentScore);
        }
      } else {
        notSubmitted += 1;
      }
    });

    const avgScore = graded > 0 ? (sumScore / graded).toFixed(1) : '-';
    const needGrading = Math.max(0, submitted - graded);

    return { total, submitted, graded, notSubmitted, needGrading, avgScore };
  }, [submissionsState]);

  // Filtered submissions
  const filteredSubmissions = useMemo(() => {
    return submissionsState.filter((item) => {
      const studentNis = String(item.studentNis || item.nis || '');
      const matchSearch =
        item.studentName.toLowerCase().includes(studentSearch.toLowerCase()) ||
        studentNis.includes(studentSearch);

      const isGraded = item.currentScore !== '' && item.currentScore !== null && item.currentScore !== undefined;
      const isSub = item.status !== 'not_submitted';

      let matchStatus = true;
      if (statusFilter === 'need_grading') {
        matchStatus = isSub && !isGraded;
      } else if (statusFilter === 'graded') {
        matchStatus = isSub && isGraded;
      } else if (statusFilter === 'not_submitted') {
        matchStatus = !isSub || item.status === 'not_submitted';
      }

      return matchSearch && matchStatus;
    });
  }, [submissionsState, studentSearch, statusFilter]);

  if (!assignment) return null;

  const handleSave = (isPublish = false) => {
    const updatedSubmissions = submissionsState.map((sub) => {
      const numericScore = sub.currentScore !== '' ? Number(sub.currentScore) : null;
      return {
        ...sub,
        score: numericScore,
        feedback: sub.currentFeedback,
        isGraded: numericScore !== null
      };
    });

    const newlyGradedCount = updatedSubmissions.filter((s) => s.isGraded).length;

    onSaveGrading({
      ...assignment,
      submissions: updatedSubmissions,
      gradedCount: newlyGradedCount,
      status: newlyGradedCount >= assignment.submittedCount ? 'graded' : 'need_grading'
    }, isPublish);

    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: `${borderRadius}px`,
          p: 0,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }
      }}
    >
      {/* ==================== TIER 1: MODAL HEADER ==================== */}
      <DialogTitle
        sx={{
          px: { xs: 2.5, md: 3.5 },
          py: 2.25,
          bgcolor: 'grey.50',
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.2rem', mb: 0.25 }}>
            Penilaian Massal
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem' }}>
            {assignment.className} • {assignment.title}
          </Typography>
        </Box>

        {/* Right side: Clean aligned badge + Close button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Chip
            label={`Dinilai: ${summary.graded} / ${summary.submitted} Siswa${summary.avgScore !== '-' ? ` • Rata-rata: ${summary.avgScore}` : ''}`}
            size="small"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.grey[300]}`,
              color: 'text.secondary',
              fontWeight: 600,
              fontSize: '0.78rem',
              height: '30px',
              px: 0.5
            }}
          />

          <IconButton
            size="small"
            onClick={onClose}
            sx={{
              color: 'grey.500',
              p: 0.75,
              '&:hover': { bgcolor: 'grey.200', color: 'text.primary' }
            }}
          >
            <IconX size="19px" />
          </IconButton>
        </Box>
      </DialogTitle>

      {/* ==================== TIER 2: INTEGRATED SUBHEADER TOOLBAR ==================== */}
      <Box
        sx={{
          px: { xs: 2.5, md: 3.5 },
          bgcolor: '#ffffff',
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          minHeight: '52px'
        }}
      >
        {/* Status Tabs - Anchored to the bottom line */}
        <Tabs
          value={statusFilter}
          onChange={(e, val) => setStatusFilter(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: '52px',
            '& .MuiTabs-flexContainer': {
              height: '52px'
            },
            '& .MuiTab-root': {
              minHeight: '52px',
              py: 0,
              px: 2,
              fontWeight: 500,
              fontSize: '0.84rem',
              textTransform: 'none'
            }
          }}
        >
          <Tab label={`Semua (${summary.total})`} value="all" />
          <Tab label={`Perlu Dinilai (${summary.needGrading})`} value="need_grading" />
          <Tab label={`Selesai (${summary.graded})`} value="graded" />
          <Tab label={`Belum Kumpul (${summary.notSubmitted})`} value="not_submitted" />
        </Tabs>

        {/* Quick Score Fill + Search Bar */}
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: { xs: 1, md: 0 } }}>
          {/* Quick Fill Box */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TextField
              size="small"
              placeholder="Nilai"
              type="number"
              value={quickScoreInput}
              onChange={(e) => setQuickScoreInput(e.target.value)}
              inputProps={{
                min: 0,
                max: 100,
                style: {
                  textAlign: 'center',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  padding: '7px 8px'
                }
              }}
              sx={{
                width: 72,
                '& input[type=number]': {
                  MozAppearance: 'textfield'
                },
                '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': {
                  WebkitAppearance: 'none',
                  margin: 0
                }
              }}
            />
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={handleApplyQuickScore}
              disabled={!quickScoreInput}
              sx={{
                whiteSpace: 'nowrap',
                fontSize: '0.8rem',
                borderColor: 'grey.300',
                px: 1.75,
                height: '36px'
              }}
            >
              Isi ke Kosong
            </Button>
          </Box>

          {/* Search Input */}
          <TextField
            size="small"
            placeholder="Cari siswa / NIS..."
            value={studentSearch}
            onChange={(e) => setStudentSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconSearch size="16px" color={theme.palette.grey[400]} />
                </InputAdornment>
              ),
              sx: { width: { xs: '100%', sm: 190 }, height: 36, fontSize: '0.84rem' }
            }}
          />
        </Stack>
      </Box>

      {/* ==================== TIER 3: SCROLLABLE TABLE BODY ==================== */}
      <DialogContent sx={{ px: { xs: 2.5, md: 3.5 }, py: 3, flex: 1, overflowY: 'auto' }}>
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border: `1px solid ${theme.palette.grey[200]}`,
            borderRadius: '10px',
            bgcolor: 'background.paper',
            overflow: 'hidden'
          }}
        >
          <Table sx={{ minWidth: 720 }}>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '5%', py: 1.75, fontSize: '0.82rem' }}>
                  #
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '28%', py: 1.75, fontSize: '0.82rem' }}>
                  NAMA SISWA
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '22%', py: 1.75, fontSize: '0.82rem' }}>
                  BERKAS JAWABAN
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, color: 'text.secondary', width: '18%', py: 1.75, fontSize: '0.82rem' }}>
                  NILAI (0-100)
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '27%', py: 1.75, fontSize: '0.82rem' }}>
                  CATATAN
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredSubmissions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, px: 3 }}>
                    {statusFilter === 'need_grading' ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 460, mx: 'auto' }}>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.75 }}>
                          Semua Siswa Telah Diberi Nilai! 🎉
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, textAlign: 'center' }}>
                          Tidak ada siswa yang belum dinilai pada tab ini. Anda dapat memeriksa nilai di tab "Selesai" atau langsung klik "Simpan Nilai" di bawah.
                        </Typography>
                        <Stack direction="row" spacing={1.5} justifyContent="center">
                          <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            onClick={() => setStatusFilter('graded')}
                            sx={{ fontWeight: 600 }}
                          >
                            Lihat Siswa Dinilai ({summary.graded})
                          </Button>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => setStatusFilter('all')}
                            sx={{ fontWeight: 600 }}
                          >
                            Lihat Semua ({summary.total})
                          </Button>
                        </Stack>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 420, mx: 'auto' }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
                          Tidak ada data siswa yang sesuai dengan filter.
                        </Typography>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => {
                            setStatusFilter('all');
                            setStudentSearch('');
                          }}
                          sx={{ fontWeight: 600 }}
                        >
                          Tampilkan Semua Siswa ({summary.total})
                        </Button>
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubmissions.map((sub, index) => {
                  const canGrade = sub.status !== 'not_submitted';

                  return (
                    <TableRow
                      key={sub.studentId}
                      hover
                      sx={{
                        bgcolor: !canGrade ? 'grey.50' : 'inherit',
                        '&:last-child td, &:last-child th': { border: 0 }
                      }}
                    >
                      {/* 1. No */}
                      <TableCell sx={{ py: 2, color: 'text.secondary', fontSize: '0.84rem' }}>
                        {index + 1}
                      </TableCell>

                      {/* 2. Siswa Info */}
                      <TableCell sx={{ py: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar
                            sx={{
                              bgcolor: 'grey.100',
                              color: 'grey.700',
                              width: 36,
                              height: 36,
                              fontSize: '0.84rem',
                              fontWeight: 600
                            }}
                          >
                            {sub.avatar || sub.studentName.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.88rem' }}>
                              {sub.studentName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.76rem' }}>
                              NIS: {sub.studentNis || sub.nis || '-'}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      {/* 3. Berkas Jawaban */}
                      <TableCell sx={{ py: 2 }}>
                        {canGrade ? (
                          sub.file ? (
                            <Button
                              size="small"
                              variant="text"
                              color="primary"
                              startIcon={<IconEye size="14px" />}
                              onClick={() => onPreviewSubmission(sub, assignment)}
                              sx={{
                                p: 0,
                                fontSize: '0.8rem',
                                fontWeight: 500,
                                textTransform: 'none',
                                justifyContent: 'flex-start'
                              }}
                            >
                              {sub.file.name && sub.file.name.length > 20 ? `${sub.file.name.substring(0, 18)}...` : (sub.file.name || 'Lihat Berkas')}
                            </Button>
                          ) : (
                            <Typography variant="caption" sx={{ color: 'success.dark', fontWeight: 500 }}>
                              ✓ Terkumpul
                            </Typography>
                          )
                        ) : (
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.78rem' }}>
                            Belum Mengumpulkan
                          </Typography>
                        )}
                      </TableCell>

                      {/* 4. Input Nilai */}
                      <TableCell align="center" sx={{ py: 2 }}>
                        {canGrade ? (
                          <TextField
                            size="small"
                            type="number"
                            placeholder="-"
                            value={sub.currentScore}
                            onChange={(e) => handleScoreChange(sub.studentId, e.target.value)}
                            inputProps={{
                              min: 0,
                              max: 100,
                              style: {
                                textAlign: 'center',
                                fontWeight: 600,
                                fontSize: '0.95rem',
                                padding: '9px 10px'
                              }
                            }}
                            sx={{
                              width: 82,
                              '& input[type=number]': {
                                MozAppearance: 'textfield'
                              },
                              '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': {
                                WebkitAppearance: 'none',
                                margin: 0
                              },
                              '& .MuiOutlinedInput-root': {
                                bgcolor: sub.currentScore !== '' && sub.currentScore !== null && sub.currentScore !== undefined ? '#f0fdf4' : '#ffffff'
                              }
                            }}
                          />
                        ) : (
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            -
                          </Typography>
                        )}
                      </TableCell>

                      {/* 5. Catatan / Feedback */}
                      <TableCell sx={{ py: 2 }}>
                        {canGrade ? (
                          <TextField
                            size="small"
                            placeholder="Catatan guru..."
                            value={sub.currentFeedback}
                            onChange={(e) => handleFeedbackChange(sub.studentId, e.target.value)}
                            fullWidth
                            inputProps={{
                              style: {
                                fontSize: '0.84rem',
                                padding: '9px 12px'
                              }
                            }}
                          />
                        ) : (
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            -
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      {/* ==================== TIER 4: DIALOG FOOTER ACTIONS ==================== */}
      <DialogActions
        sx={{
          px: { xs: 2.5, md: 3.5 },
          py: 2.25,
          bgcolor: 'grey.50',
          borderTop: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          color="inherit"
          sx={{ px: 3 }}
        >
          Batal
        </Button>

        <Stack direction="row" spacing={1.5}>
          <Button
            onClick={() => handleSave(false)}
            variant="outlined"
            color="primary"
            startIcon={<IconDeviceFloppy size="18px" />}
            sx={{ px: 2.5 }}
          >
            Simpan Draft
          </Button>

          <AnimateButton>
            <Button
              onClick={() => handleSave(true)}
              variant="contained"
              color="primary"
              startIcon={<IconSend size="18px" />}
              sx={{ px: 3 }}
            >
              Simpan & Publikasikan Nilai
            </Button>
          </AnimateButton>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

BulkGradingModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  assignment: PropTypes.object,
  onSaveGrading: PropTypes.func.isRequired,
  onPreviewSubmission: PropTypes.func.isRequired
};
