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
  IconCalendarEvent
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
  onSearchChange
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Filter state: 'all', 'active', 'upcoming', 'completed'
  const [filterTab, setFilterTab] = useState('all');

  const filteredExams = useMemo(() => {
    return exams.filter((ex) => {
      const q = (searchQuery || '').toLowerCase().trim();
      const matchSearch =
        ex.title.toLowerCase().includes(q) ||
        (ex.subject && ex.subject.toLowerCase().includes(q));

      const matchFilter =
        filterTab === 'all' || ex.status === filterTab;

      return matchSearch && matchFilter;
    });
  }, [exams, searchQuery, filterTab]);

  return (
    <Box>
      {/* 1. Filter, Search & CTA Bar */}
      <Box
        sx={{
          p: 2,
          mb: 2.5,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {/* Left: Filter Buttons */}
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: { xs: 1, sm: 0 } }}>
          <Button
            variant={filterTab === 'all' ? 'contained' : 'outlined'}
            color="primary"
            size="small"
            onClick={() => setFilterTab('all')}
            sx={{ fontWeight: filterTab === 'all' ? 700 : 600, borderRadius: '8px' }}
          >
            Semua ({exams.length})
          </Button>

          <Button
            variant={filterTab === 'active' ? 'contained' : 'outlined'}
            color="warning"
            size="small"
            startIcon={<IconClockPlay size="16px" />}
            onClick={() => setFilterTab('active')}
            sx={{
              fontWeight: filterTab === 'active' ? 700 : 600,
              borderRadius: '8px',
              color: filterTab === 'active' ? 'white' : 'orange.dark',
              bgcolor: filterTab === 'active' ? 'orange.main' : 'transparent',
              borderColor: 'orange.main',
              '&:hover': {
                bgcolor: filterTab === 'active' ? 'orange.dark' : 'orange.light',
                borderColor: 'orange.dark'
              }
            }}
          >
            Sedang Berlangsung ({exams.filter((e) => e.status === 'active').length})
          </Button>

          <Button
            variant={filterTab === 'upcoming' ? 'contained' : 'outlined'}
            color="primary"
            size="small"
            startIcon={<IconCalendarEvent size="16px" />}
            onClick={() => setFilterTab('upcoming')}
            sx={{ fontWeight: filterTab === 'upcoming' ? 700 : 600, borderRadius: '8px' }}
          >
            Mendatang ({exams.filter((e) => e.status === 'upcoming').length})
          </Button>

          <Button
            variant={filterTab === 'completed' ? 'contained' : 'outlined'}
            color="primary"
            size="small"
            startIcon={<IconCheck size="16px" />}
            onClick={() => setFilterTab('completed')}
            sx={{ fontWeight: filterTab === 'completed' ? 700 : 600, borderRadius: '8px' }}
          >
            Selesai ({exams.filter((e) => e.status === 'completed').length})
          </Button>
        </Stack>

        {/* Right: Search & Create Button */}
        <Stack direction="row" spacing={2} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' } }}>
          <TextField
            placeholder="Cari judul ujian..."
            size="small"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size="18px" style={{ marginRight: '8px', color: theme.palette.grey[400] }} />
            }}
            sx={{
              minWidth: { xs: '100%', sm: '240px' },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px'
              }
            }}
          />

          <AnimateButton>
            <Button
              variant="contained"
              color="primary"
              startIcon={<IconPlus size="18px" />}
              onClick={onOpenCreateExam}
              sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}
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
              <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '32%' }}>Judul Ujian</TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '12%' }}>Soal & Durasi</TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '18%' }}>Jadwal Pelaksanaan</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '8%' }}>KKM</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '12%' }}>Status</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '8%' }}>Peserta</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '10%' }}>Aksi</TableCell>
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
                        </Box>
                      </Stack>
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
                <TableCell colSpan={7} sx={{ py: 6, textAlign: 'center' }}>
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
  onSelectReviewExam: PropTypes.func.isRequired,
  searchQuery: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired
};
