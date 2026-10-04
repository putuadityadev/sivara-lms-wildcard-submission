// ==============================|| EXAMS LIST & TABLE COMPONENT ||============================== //

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconChartBar,
  IconEdit,
  IconTrash,
  IconFileText,
  IconCheck,
  IconClockPlay,
  IconCalendarEvent,
  IconX,
  IconKey
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

export default function ExamListTable({
  exams = [],
  onOpenCreateExam,
  onOpenEditExam,
  onOpenDeleteExam,
  onPublishExam,
  onSelectReviewExam,
  searchQuery,
  onSearchChange,
  showToast
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Filter state: 'all', 'active', 'upcoming', 'completed'
  const [filterTab, setFilterTab] = useState('all');

  // Copy Token State
  const [copiedTokenId, setCopiedTokenId] = useState(null);

  const handleCopyToken = (token, examId) => {
    if (!token || token === '-') return;
    navigator.clipboard.writeText(token);
    setCopiedTokenId(examId);
    if (showToast) {
      showToast(`Token ujian "${token}" disalin ke clipboard! Bagikan kepada siswa untuk memulai ujian.`, 'success');
    }
    setTimeout(() => setCopiedTokenId(null), 2500);
  };

  const filteredExams = useMemo(() => {
    return exams.filter((ex) => {
      const q = (searchQuery || '').toLowerCase().trim();
      const matchSearch = ex.title.toLowerCase().includes(q) || (ex.subject && ex.subject.toLowerCase().includes(q));

      const matchFilter = filterTab === 'all' || ex.status === filterTab;

      return matchSearch && matchFilter;
    });
  }, [exams, searchQuery, filterTab]);

  return (
    <Box>
      {/* 1. Filter, Search & CTA Toolbar */}
      <Box
        sx={{
          p: { xs: 2, sm: 2.25 },
          mb: 3,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 2,
          alignItems: { xs: 'stretch', lg: 'center' },
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
        }}
      >
        {/* Left: Segmented Filter Control Pills */}
        <Box
          sx={{
            display: 'inline-flex',
            p: 0.5,
            bgcolor: 'grey.100',
            borderRadius: '10px',
            overflowX: 'auto',
            maxWidth: '100%',
            '&::-webkit-scrollbar': { height: 4 }
          }}
        >
          {[
            { id: 'all', label: 'Semua', count: exams.length, icon: null },
            {
              id: 'active',
              label: 'Sedang Berlangsung',
              count: exams.filter((e) => e.status === 'active').length,
              icon: <IconClockPlay size="15px" style={{ marginRight: 6 }} />,
              activeColor: 'warning.main',
              dot: true
            },
            {
              id: 'upcoming',
              label: 'Mendatang',
              count: exams.filter((e) => e.status === 'upcoming').length,
              icon: <IconCalendarEvent size="15px" style={{ marginRight: 6 }} />,
              activeColor: 'primary.main'
            },
            {
              id: 'completed',
              label: 'Selesai',
              count: exams.filter((e) => e.status === 'completed').length,
              icon: <IconCheck size="15px" style={{ marginRight: 6 }} />,
              activeColor: 'success.main'
            }
          ].map((tab) => {
            const isSelected = filterTab === tab.id;
            return (
              <Button
                key={tab.id}
                size="small"
                onClick={() => setFilterTab(tab.id)}
                sx={{
                  px: { xs: 1.5, sm: 2 },
                  py: 0.75,
                  minHeight: 36,
                  borderRadius: '8px',
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  fontSize: '0.85rem',
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? tab.activeColor || 'primary.main' : 'grey.600',
                  bgcolor: isSelected ? 'background.paper' : 'transparent',
                  boxShadow: isSelected ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.18s ease-in-out',
                  '&:hover': {
                    bgcolor: isSelected ? 'background.paper' : 'grey.200',
                    color: isSelected ? tab.activeColor || 'primary.main' : 'grey.900'
                  }
                }}
              >
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  {tab.dot && isSelected && (
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: 'warning.main',
                        mr: 0.5,
                        animation: 'pulse 1.8s infinite'
                      }}
                    />
                  )}
                  {tab.icon}
                  <span>{tab.label}</span>
                  <Chip
                    label={tab.count}
                    size="small"
                    sx={{
                      height: 19,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      bgcolor: isSelected ? (tab.id === 'active' ? 'warning.light' : 'primary.light') : 'grey.200',
                      color: isSelected ? (tab.id === 'active' ? 'warning.dark' : 'primary.main') : 'grey.600',
                      ml: 0.5
                    }}
                  />
                </Stack>
              </Button>
            );
          })}
        </Box>

        {/* Right: Search & Create Button */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ width: { xs: '100%', lg: 'auto' } }}>
          <TextField
            placeholder="Cari judul ujian atau mata pelajaran..."
            size="small"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconSearch size="18px" style={{ color: theme.palette.grey[400] }} />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => onSearchChange('')} edge="end">
                    <IconX size="15px" />
                  </IconButton>
                </InputAdornment>
              ) : null
            }}
            sx={{
              width: { xs: '100%', sm: 280 },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                bgcolor: 'background.paper',
                fontSize: '0.875rem'
              }
            }}
          />

          <AnimateButton>
            <Button
              variant="contained"
              color="primary"
              startIcon={<IconPlus size="18px" />}
              onClick={onOpenCreateExam}
              sx={{
                fontWeight: 600,
                borderRadius: '8px',
                height: 40,
                px: 2.5,
                whiteSpace: 'nowrap',
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              Buat Ujian Baru
            </Button>
          </AnimateButton>
        </Stack>
      </Box>

      {/* 2. Exams Clean Data Table with Distinct Uncrammed Columns */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          boxShadow: 'none',
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 850 }} aria-label="exams list table">
          <TableHead sx={{ bgcolor: 'grey.50' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '28%' }}>Judul Ujian</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '13%' }}>
                Token Ujian
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '12%' }}>Soal & Durasi</TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '17%' }}>Jadwal Pelaksanaan</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '6%' }}>
                KKM
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '11%' }}>
                Status
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '6%' }}>
                Peserta
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '7%' }}>
                Aksi
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredExams.length > 0 ? (
              filteredExams.map((exam) => {
                const isOngoing = exam.status === 'active';
                const isUpcoming = exam.status === 'upcoming';
                const isDone = exam.status === 'completed';

                return (
                  <TableRow
                    key={exam.id}
                    hover
                    sx={{
                      transition: 'background-color 0.2s',
                      bgcolor: isOngoing ? 'rgba(255, 107, 53, 0.02)' : 'inherit',
                      '&:last-child td, &:last-child th': { border: 0 }
                    }}
                  >
                    {/* 1. Judul Ujian */}
                    <TableCell sx={{ py: 1.75 }}>
                      <Stack direction="row" spacing={1.75} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: isOngoing ? 'orange.light' : isDone ? 'primary.light' : 'grey.100',
                            color: isOngoing ? 'orange.dark' : isDone ? 'primary.main' : 'grey.700',
                            width: 38,
                            height: 38,
                            borderRadius: '10px'
                          }}
                        >
                          <IconFileText size="20px" />
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 600,
                              color: 'grey.900',
                              fontSize: '0.875rem',
                              lineHeight: 1.3,
                              cursor: 'pointer',
                              '&:hover': { color: 'primary.main' }
                            }}
                            onClick={() => onSelectReviewExam(exam)}
                          >
                            {exam.title}
                          </Typography>
                          {exam.token && exam.token !== '-' && (
                            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.35 }}>
                              <IconKey size="12px" color={theme.palette.primary.main} />
                              <Typography
                                variant="caption"
                                sx={{
                                  fontWeight: 600,
                                  color: 'primary.main',
                                  fontFamily: 'monospace',
                                  fontSize: '0.72rem'
                                }}
                              >
                                Token: {exam.token}
                              </Typography>
                            </Stack>
                          )}
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* 2. Token Ujian */}
                    <TableCell align="center" sx={{ py: 1.75 }}>
                      {exam.token && exam.token !== '-' ? (
                        <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                          <Tooltip title={copiedTokenId === exam.id ? 'Token tersalin!' : 'Klik untuk salin token pengawas'} arrow>
                            <Chip
                              icon={copiedTokenId === exam.id ? <IconCheck size="13px" /> : <IconKey size="13px" />}
                              label={exam.token}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyToken(exam.token, exam.id);
                              }}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                letterSpacing: '0.08em',
                                fontFamily: 'monospace',
                                fontSize: '0.82rem',
                                bgcolor: copiedTokenId === exam.id ? 'success.light' : 'primary.light',
                                color: copiedTokenId === exam.id ? 'success.dark' : 'primary.main',
                                cursor: 'pointer',
                                border: '1px solid',
                                borderColor: copiedTokenId === exam.id ? 'success.main' : 'primary.main',
                                px: 0.5,
                                transition: 'all 0.15s ease',
                                '&:hover': {
                                  bgcolor: 'primary.main',
                                  color: '#ffffff',
                                  transform: 'scale(1.04)',
                                  boxShadow: '0 2px 8px rgba(103, 58, 183, 0.25)'
                                }
                              }}
                            />
                          </Tooltip>
                          {Boolean(exam.group || exam.raw?.group || exam.exam_group_id) && (
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                color: 'primary.dark',
                                bgcolor: 'primary.light',
                                px: 0.75,
                                py: 0.1,
                                borderRadius: '4px',
                                mt: 0.5,
                                display: 'inline-block'
                              }}
                            >
                              Token Bersama
                            </Typography>
                          )}
                        </Box>
                      ) : (
                        <Chip
                          label="Belum Ada"
                          size="small"
                          sx={{
                            fontSize: '0.7rem',
                            fontWeight: 500,
                            bgcolor: 'grey.100',
                            color: 'grey.500'
                          }}
                        />
                      )}
                    </TableCell>

                    {/* 2. Soal & Durasi */}
                    <TableCell sx={{ py: 1.75 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800' }}>
                        {exam.totalQuestions || 20} Butir Soal
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
                        {exam.durationMinutes} Menit
                      </Typography>
                    </TableCell>

                    {/* 3. Jadwal Pelaksanaan */}
                    <TableCell sx={{ py: 1.75 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800' }}>
                        {exam.date}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
                        {exam.timeRange}
                      </Typography>
                    </TableCell>

                    {/* 4. KKM */}
                    <TableCell align="center" sx={{ py: 1.75 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                        {exam.kkm || 75}
                      </Typography>
                    </TableCell>

                    {/* 5. Status */}
                    <TableCell align="center" sx={{ py: 1.75 }}>
                      <Chip
                        label={isOngoing ? 'Sedang Berlangsung' : isUpcoming ? 'Mendatang' : 'Selesai'}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.725rem',
                          height: '22px',
                          bgcolor: isOngoing ? 'orange.light' : isUpcoming ? 'primary.light' : '#e8f5e9',
                          color: isOngoing ? 'orange.dark' : isUpcoming ? 'primary.main' : '#2e7d32'
                        }}
                      />
                    </TableCell>

                    {/* 6. Partisipasi Peserta */}
                    <TableCell align="center" sx={{ py: 1.75 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                        {exam.submittedCount} / {exam.totalStudents || 0}
                      </Typography>
                    </TableCell>

                    {/* 7. Aksi */}
                    <TableCell align="center" sx={{ py: 1.75 }}>
                      <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                        {exam.status === 'upcoming' && onPublishExam && (
                          <Tooltip title="Terbitkan Ujian (Dapatkan Token)">
                            <Button
                              variant="contained"
                              size="small"
                              color="success"
                              startIcon={<IconClockPlay size="14px" />}
                              onClick={() => onPublishExam(exam)}
                              sx={{ fontWeight: 600, fontSize: '0.75rem', px: 1, py: 0.3 }}
                            >
                              Terbitkan
                            </Button>
                          </Tooltip>
                        )}

                        <Tooltip title="Review Hasil & Nilai Siswa">
                          <Button
                            variant="outlined"
                            size="small"
                            color="primary"
                            startIcon={<IconChartBar size="14px" />}
                            onClick={() => onSelectReviewExam(exam)}
                            sx={{ fontWeight: 600, fontSize: '0.75rem', px: 1, py: 0.3 }}
                          >
                            Hasil
                          </Button>
                        </Tooltip>

                        <Tooltip title="Ubah Pengaturan Ujian">
                          <IconButton
                            size="small"
                            color="inherit"
                            onClick={() => onOpenEditExam(exam)}
                            sx={{
                              color: 'grey.600',
                              border: `1px solid ${theme.palette.grey[300]}`,
                              borderRadius: '6px',
                              p: 0.45,
                              '&:hover': { color: 'primary.main', bgcolor: 'primary.light', borderColor: 'primary.main' }
                            }}
                          >
                            <IconEdit size="15px" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Hapus Ujian">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onOpenDeleteExam(exam)}
                            sx={{
                              color: 'error.main',
                              border: `1px solid ${theme.palette.grey[300]}`,
                              borderRadius: '6px',
                              p: 0.45,
                              '&:hover': { bgcolor: 'error.light', borderColor: 'error.main' }
                            }}
                          >
                            <IconTrash size="15px" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                  <Box sx={{ maxWidth: 360, mx: 'auto' }}>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: 'grey.700', mb: 1 }}>
                      Belum Ada Ujian Ditemukan
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'grey.500', mb: 2 }}>
                      {searchQuery || filterTab !== 'all'
                        ? 'Tidak ada data ujian yang cocok dengan kriteria pencarian.'
                        : 'Belum ada ujian atau penilaian yang dibuat untuk kelas ini.'}
                    </Typography>
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<IconPlus size="16px" />}
                      onClick={onOpenCreateExam}
                      sx={{ fontWeight: 600 }}
                    >
                      Buat Ujian Sekarang
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

ExamListTable.propTypes = {
  exams: PropTypes.array.isRequired,
  onOpenCreateExam: PropTypes.func.isRequired,
  onOpenEditExam: PropTypes.func.isRequired,
  onOpenDeleteExam: PropTypes.func.isRequired,
  onPublishExam: PropTypes.func,
  onSelectReviewExam: PropTypes.func.isRequired,
  searchQuery: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  showToast: PropTypes.func
};
