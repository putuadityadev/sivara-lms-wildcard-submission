// ==============================|| ASSIGNMENT DETAIL VIEW (TWO-COLUMN UX STANDARD) ||============================== //

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Avatar from '@mui/material/Avatar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';

// assets & icons
import {
  IconEdit,
  IconTrash,
  IconClipboardCheck,
  IconCalendarEvent,
  IconPaperclip,
  IconDownload,
  IconSearch,
  IconEye,
  IconCheck,
  IconAward
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import useConfig from 'hooks/useConfig';

export default function AssignmentDetailView({
  assignment,
  onBack,
  onOpenGrading,
  onOpenEdit,
  onOpenDelete,
  onPreviewSubmission
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Search & Filter State inside Detail
  const [studentSearch, setStudentSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'need_grading', 'graded', 'not_submitted'
  const [showFullInstructions, setShowFullInstructions] = useState(false);

  // Summary Metrics
  const summary = useMemo(() => {
    if (!assignment || !assignment.submissions) {
      return { total: 0, submitted: 0, graded: 0, needGrading: 0, avgScore: '-' };
    }
    const total = assignment.totalCount || assignment.submissions.length;
    const submitted = assignment.submittedCount || 0;
    const graded = assignment.gradedCount || 0;
    const needGrading = Math.max(0, submitted - graded);

    let sum = 0;
    let countGraded = 0;
    assignment.submissions.forEach((s) => {
      if (s.score !== null && s.score !== undefined) {
        sum += Number(s.score);
        countGraded += 1;
      }
    });

    const avgScore = countGraded > 0 ? (sum / countGraded).toFixed(1) : '-';
    const submitPercent = total > 0 ? Math.round((submitted / total) * 100) : 0;
    const gradingPercent = submitted > 0 ? Math.round((graded / submitted) * 100) : 0;

    return { total, submitted, graded, needGrading, avgScore, submitPercent, gradingPercent };
  }, [assignment]);

  // Filtered Students List
  const filteredSubmissions = useMemo(() => {
    if (!assignment || !assignment.submissions) return [];

    return assignment.submissions.filter((s) => {
      const studentNis = String(s.studentNis || s.nis || '');
      const matchSearch =
        s.studentName.toLowerCase().includes(studentSearch.toLowerCase()) ||
        studentNis.includes(studentSearch);

      const isGraded = s.isGraded || (s.score !== null && s.score !== undefined);
      const isSubmitted = s.status !== 'not_submitted';

      let matchStatus = true;
      if (statusFilter === 'need_grading') {
        matchStatus = isSubmitted && !isGraded;
      } else if (statusFilter === 'graded') {
        matchStatus = isGraded;
      } else if (statusFilter === 'not_submitted') {
        matchStatus = !isSubmitted || s.status === 'not_submitted';
      }

      return matchSearch && matchStatus;
    });
  }, [assignment, studentSearch, statusFilter]);

  if (!assignment) return null;

  const isAllGraded = summary.submitted > 0 && summary.needGrading === 0;

  return (
    <Box sx={{ width: '100%' }}>
      {/* 1. TOP BREADCRUMB / BACK BAR */}
      <DetailBreadcrumb
        backText="Daftar Tugas"
        parentTitle="Tugas"
        parentPath="/assignments"
        title={assignment.title}
        onBack={onBack}
      />

      {/* 2. TWO-COLUMN LAYOUT (Main Content Left + Sidebar Right) */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
          alignItems: 'flex-start'
        }}
      >
        {/* ==================== LEFT COLUMN (Main: Overview & Student Table) ==================== */}
        <Box sx={{ flex: 1, width: { xs: '100%', lg: 'calc(100% - 360px)' } }}>
          {/* Task Info Hero Card */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 3 },
              mb: 3,
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            {/* Class & Session Header Chips */}
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap', gap: 0.75 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: 'text.primary',
                  bgcolor: 'grey.100',
                  px: 1.25,
                  py: 0.35,
                  borderRadius: '6px',
                  fontSize: '0.8rem'
                }}
              >
                {assignment.className}
              </Typography>
              {assignment.sessionTitle && (
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    bgcolor: 'grey.50',
                    border: `1px solid ${theme.palette.grey[300]}`,
                    px: 1.2,
                    py: 0.3,
                    borderRadius: '6px',
                    fontSize: '0.78rem'
                  }}
                >
                  {assignment.sessionTitle}
                </Typography>
              )}
            </Stack>

            {/* Task Main Title */}
            <Typography
              variant="h3"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                fontSize: { xs: '1.2rem', md: '1.35rem' },
                lineHeight: 1.4,
                mb: 1.5
              }}
            >
              {assignment.title}
            </Typography>

            {/* Metadata Horizontal Bar */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 3 }}
              sx={{ color: 'text.secondary', fontSize: '0.84rem', mb: 2 }}
            >
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <IconCalendarEvent size="16px" color={theme.palette.grey[500]} />
                Batas Pengumpulan: <strong>{assignment.deadlineFormatted || assignment.deadline}</strong>
              </Typography>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <IconAward size="16px" color={theme.palette.grey[500]} />
                Nilai Maks: <strong>{assignment.maxScore || 100} Poin</strong>
              </Typography>
            </Stack>

            <Divider sx={{ my: 2 }} />

            {/* Description & Instructions Box */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.75 }}>
                Petunjuk Pengerjaan:
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  whiteSpace: 'pre-line',
                  lineHeight: 1.6,
                  fontSize: '0.86rem',
                  display: '-webkit-box',
                  WebkitLineClamp: showFullInstructions ? 'unset' : 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}
              >
                {assignment.instructions || assignment.description}
              </Typography>

              {/* Toggle expand if long instructions */}
              {(assignment.instructions || assignment.description)?.length > 150 && (
                <Button
                  size="small"
                  variant="text"
                  onClick={() => setShowFullInstructions((prev) => !prev)}
                  sx={{ p: 0, mt: 0.5, fontSize: '0.78rem', textTransform: 'none', fontWeight: 600 }}
                >
                  {showFullInstructions ? 'Sembunyikan' : 'Lihat Selengkapnya...'}
                </Button>
              )}
            </Box>

            {/* Attachment File Box */}
            {assignment.attachment && (
              <Box
                sx={{
                  p: 1.5,
                  mt: 2,
                  bgcolor: 'grey.50',
                  borderRadius: '8px',
                  border: `1px solid ${theme.palette.grey[200]}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <IconPaperclip size="18px" color={theme.palette.primary.main} />
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.84rem' }}>
                      {assignment.attachment.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Lampiran Soal • {assignment.attachment.size}
                    </Typography>
                  </Box>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  color="primary"
                  startIcon={<IconDownload size="14px" />}
                  sx={{ px: 2 }}
                >
                  Unduh
                </Button>
              </Box>
            )}
          </Paper>

          {/* Student Submissions Table Card */}
          <Paper
            elevation={0}
            sx={{
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              overflow: 'hidden'
            }}
          >
            {/* Table Control Bar (Unified Integrated Toolbar) */}
            <Box
              sx={{
                px: { xs: 2, sm: 3 },
                bgcolor: '#ffffff',
                borderBottom: `1px solid ${theme.palette.grey[200]}`,
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
                alignItems: { xs: 'stretch', sm: 'center' },
                justifyContent: 'space-between',
                minHeight: '52px'
              }}
            >
              {/* Status Filter Tabs - Anchored to bottom border */}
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
                    fontWeight: 600,
                    fontSize: '0.86rem',
                    textTransform: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    '&.Mui-selected': {
                      fontWeight: 700,
                      color: 'primary.main'
                    },
                    '&:hover': {
                      color: 'primary.main',
                      bgcolor: 'grey.50'
                    }
                  }
                }}
              >
                <Tab label={`Semua (${summary.total})`} value="all" />
                <Tab label={`Perlu Dinilai (${summary.needGrading})`} value="need_grading" />
                <Tab label={`Selesai (${summary.graded})`} value="graded" />
                <Tab label={`Belum Kumpul (${summary.total - summary.submitted})`} value="not_submitted" />
              </Tabs>

              {/* Student Search */}
              <TextField
                size="small"
                placeholder="Cari siswa atau NIS..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size="16px" color={theme.palette.grey[400]} />
                    </InputAdornment>
                  ),
                  sx: { width: { xs: '100%', sm: 200 }, height: 36, fontSize: '0.84rem' }
                }}
              />
            </Box>

            {/* Students Table */}
            <TableContainer>
              <Table sx={{ minWidth: 680 }}>
                <TableHead sx={{ bgcolor: 'grey.50' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '5%', py: 1.75, fontSize: '0.8rem' }}>
                      #
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '28%', py: 1.75, fontSize: '0.8rem' }}>
                      SISWA
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '24%', py: 1.75, fontSize: '0.8rem' }}>
                      WAKTU KUMPUL
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '20%', py: 1.75, fontSize: '0.8rem' }}>
                      BERKAS
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600, color: 'text.secondary', width: '13%', py: 1.75, fontSize: '0.8rem' }}>
                      NILAI
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: 'text.secondary', width: '10%', py: 1.75, fontSize: '0.8rem' }}>
                      AKSI
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredSubmissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6, px: 3 }}>
                        {statusFilter === 'need_grading' ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 460, mx: 'auto' }}>
                            <Box
                              sx={{
                                width: 52,
                                height: 52,
                                borderRadius: '50%',
                                bgcolor: 'success.light',
                                color: 'success.dark',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mb: 1.5
                              }}
                            >
                              <IconCheck size={28} stroke={2.5} />
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.75 }}>
                              Semua Pengumpulan Telah Dinilai! 🎉
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.6, textAlign: 'center' }}>
                              Tidak ada tugas siswa yang menunggu penilaian. Semua {summary.graded} tugas yang terkumpul telah berhasil diperiksa dan diberi nilai.
                            </Typography>
                            <Stack direction="row" spacing={1.5} justifyContent="center">
                              <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                onClick={() => setStatusFilter('graded')}
                                sx={{ fontWeight: 600, px: 2 }}
                              >
                                Lihat Siswa Selesai Dinilai ({summary.graded})
                              </Button>
                              <Button
                                variant="outlined"
                                color="inherit"
                                size="small"
                                onClick={() => setStatusFilter('all')}
                                sx={{ fontWeight: 600, px: 2 }}
                              >
                                Lihat Semua Siswa ({summary.total})
                              </Button>
                            </Stack>
                          </Box>
                        ) : statusFilter === 'not_submitted' ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 440, mx: 'auto' }}>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.75 }}>
                              Semua Siswa Telah Mengumpulkan! 👏
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, textAlign: 'center' }}>
                              Luar biasa! Seluruh siswa yang terdaftar di kelas telah mengumpulkan tugas ini.
                            </Typography>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => setStatusFilter('all')}
                              sx={{ fontWeight: 600 }}
                            >
                              Lihat Semua Siswa ({summary.total})
                            </Button>
                          </Box>
                        ) : statusFilter === 'graded' && summary.graded === 0 ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 440, mx: 'auto' }}>
                            <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.75 }}>
                              Belum Ada Tugas yang Dinilai
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, textAlign: 'center' }}>
                              {summary.submitted > 0
                                ? `Terdapat ${summary.needGrading} siswa yang sudah mengumpulkan dan siap untuk dinilai.`
                                : 'Belum ada siswa yang mengumpulkan tugas ini.'}
                            </Typography>
                            {summary.submitted > 0 && (
                              <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                onClick={() => onOpenGrading(assignment)}
                                sx={{ fontWeight: 600 }}
                              >
                                Mulai Penilaian Sekarang
                              </Button>
                            )}
                          </Box>
                        ) : studentSearch ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 420, mx: 'auto' }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                              Tidak ada siswa dengan kata kunci "{studentSearch}"
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                              Periksa kembali ejaan nama siswa atau NIS yang dicari.
                            </Typography>
                            <Button
                              variant="text"
                              size="small"
                              onClick={() => setStudentSearch('')}
                              sx={{ fontWeight: 600 }}
                            >
                              Hapus Pencarian
                            </Button>
                          </Box>
                        ) : (
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 420, mx: 'auto' }}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
                              Tidak ada data siswa yang sesuai dengan filter.
                            </Typography>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => setStatusFilter('all')}
                              sx={{ fontWeight: 600 }}
                            >
                              Lihat Semua Siswa ({summary.total})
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
                            '& td': {
                              borderBottom: `1px solid ${theme.palette.grey[200]}`
                            },
                            '&:hover': {
                              bgcolor: 'grey.50'
                            }
                          }}
                        >
                          {/* 1. No */}
                          <TableCell sx={{ py: 1.75, color: 'text.secondary', fontSize: '0.82rem' }}>
                            {index + 1}
                          </TableCell>

                          {/* 2. Student Info */}
                          <TableCell sx={{ py: 1.75 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar
                                sx={{
                                  bgcolor: 'grey.100',
                                  color: 'grey.700',
                                  width: 34,
                                  height: 34,
                                  fontWeight: 600,
                                  fontSize: '0.82rem'
                                }}
                              >
                                {sub.avatar || sub.studentName.charAt(0)}
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.86rem' }}>
                                  {sub.studentName}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.74rem' }}>
                                  NIS: {sub.studentNis || sub.nis || '-'}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>

                          {/* 3. Waktu Kumpul */}
                          <TableCell sx={{ py: 1.75 }}>
                            {canGrade ? (
                              <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.82rem' }}>
                                {sub.submittedAt || 'Tepat Waktu'}
                              </Typography>
                            ) : (
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.78rem' }}>
                                Belum Mengumpulkan
                              </Typography>
                            )}
                          </TableCell>

                          {/* 4. Berkas Jawaban (Ramping & Bebas Text Clutter) */}
                          <TableCell sx={{ py: 1.75 }}>
                            {canGrade && sub.file ? (
                              <Tooltip title={sub.file.name} arrow placement="top">
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="inherit"
                                  startIcon={<IconEye size="14px" color={theme.palette.primary.main} />}
                                  onClick={() => onPreviewSubmission(sub, assignment)}
                                  sx={{
                                    borderColor: 'grey.300',
                                    fontSize: '0.76rem',
                                    fontWeight: 500,
                                    py: 0.25,
                                    px: 1.25,
                                    minHeight: '28px',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  Lihat Berkas
                                </Button>
                              </Tooltip>
                            ) : canGrade ? (
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                Teks Langsung
                              </Typography>
                            ) : (
                              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                -
                              </Typography>
                            )}
                          </TableCell>

                          {/* 5. Nilai */}
                          <TableCell align="center" sx={{ py: 1.75 }}>
                            {sub.isGraded && sub.score !== null ? (
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.92rem', whiteSpace: 'nowrap' }}>
                                {sub.score} <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 400 }}>/ {assignment.maxScore || 100}</span>
                              </Typography>
                            ) : canGrade ? (
                              <Chip
                                label="Belum Dinilai"
                                size="small"
                                sx={{
                                  bgcolor: 'orange.light',
                                  color: 'orange.dark',
                                  fontWeight: 600,
                                  fontSize: '0.72rem',
                                  height: '22px',
                                  whiteSpace: 'nowrap'
                                }}
                              />
                            ) : (
                              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                -
                              </Typography>
                            )}
                          </TableCell>

                          {/* 6. Aksi */}
                          <TableCell align="right" sx={{ py: 1.75 }}>
                            {canGrade && (
                              <Button
                                size="small"
                                variant="outlined"
                                color="primary"
                                onClick={() => onPreviewSubmission(sub, assignment)}
                                sx={{
                                  px: 1.5,
                                  whiteSpace: 'nowrap',
                                  fontSize: '0.78rem'
                                }}
                              >
                                {sub.isGraded ? 'Edit Nilai' : 'Beri Nilai'}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>

        {/* ==================== RIGHT COLUMN (Sidebar: Action & Metrics Widget) ==================== */}
        <Box sx={{ width: { xs: '100%', lg: '330px' }, flexShrink: 0, position: { lg: 'sticky' }, top: { lg: '24px' } }}>
          {/* Main Action Card */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 2.5,
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1.5 }}>
              Tindakan Penilaian
            </Typography>

            {/* Clean, Full-Width Vertical Action Stack */}
            <Stack spacing={1.25}>
              {/* 1. Primary CTA: Nilai Massal */}
              <AnimateButton>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<IconClipboardCheck size="18px" />}
                  onClick={() => onOpenGrading(assignment)}
                  sx={{
                    boxShadow: `0 4px 14px ${theme.palette.primary.main}30`
                  }}
                >
                  {isAllGraded ? 'Edit Nilai Massal' : 'Nilai Tugas Massal'}
                </Button>
              </AnimateButton>

              {/* 2. Secondary: Ubah Informasi Tugas */}
              <Button
                variant="outlined"
                color="inherit"
                fullWidth
                startIcon={<IconEdit size="17px" />}
                onClick={() => onOpenEdit(assignment)}
                sx={{
                  borderColor: 'grey.300',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: 'grey.400',
                    bgcolor: 'grey.50'
                  }
                }}
              >
                Ubah Informasi Tugas
              </Button>

              {/* 3. Danger: Hapus Tugas */}
              <Button
                variant="outlined"
                color="error"
                fullWidth
                startIcon={<IconTrash size="17px" />}
                onClick={() => onOpenDelete(assignment)}
                sx={{
                  borderColor: 'error.light',
                  color: 'error.main',
                  '&:hover': {
                    borderColor: 'error.main',
                    bgcolor: 'error.light'
                  }
                }}
              >
                Hapus Tugas
              </Button>
            </Stack>
          </Paper>

          {/* Progress & Metrics Widget */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
              Ringkasan Kelas
            </Typography>

            {/* Submission Progress Bar */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
                  Progres Pengumpulan
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {summary.submitted}/{summary.total} Siswa ({summary.submitPercent}%)
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={summary.submitPercent}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: summary.submitPercent === 100 ? 'success.main' : 'primary.main',
                    borderRadius: 3
                  }
                }}
              />
            </Box>

            {/* Grading Progress Bar */}
            <Box sx={{ mb: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
                  Progres Penilaian
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {summary.graded}/{summary.submitted} Siswa ({summary.gradingPercent}%)
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={summary.gradingPercent}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: summary.gradingPercent === 100 ? 'success.main' : '#2e7d32',
                    borderRadius: 3
                  }
                }}
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Key Stat Rows */}
            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem' }}>
                  Perlu Dinilai:
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    color: summary.needGrading > 0 ? 'orange.dark' : 'success.dark',
                    bgcolor: summary.needGrading > 0 ? 'orange.light' : 'success.light',
                    px: 1,
                    py: 0.2,
                    borderRadius: '4px',
                    fontSize: '0.78rem'
                  }}
                >
                  {summary.needGrading} Siswa
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem' }}>
                  Sudah Selesai:
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.84rem' }}>
                  {summary.graded} Siswa
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem' }}>
                  Rata-rata Nilai:
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.9rem' }}>
                  {summary.avgScore}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

AssignmentDetailView.propTypes = {
  assignment: PropTypes.object.isRequired,
  onBack: PropTypes.func.isRequired,
  onOpenGrading: PropTypes.func.isRequired,
  onOpenEdit: PropTypes.func.isRequired,
  onOpenDelete: PropTypes.func.isRequired,
  onPreviewSubmission: PropTypes.func.isRequired
};
