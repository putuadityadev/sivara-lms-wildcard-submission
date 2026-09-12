// ==============================|| CLASS ASSIGNMENTS TAB COMPONENT ||============================== //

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
import LinearProgress from '@mui/material/LinearProgress';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconClock,
  IconFileText,
  IconCheck,
  IconAlertCircle
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import EmptyState from 'ui-component/cards/EmptyState';

export default function AssignmentsTab({
  assignments = [],
  totalStudents = 0,
  onAddAssignment,
  onGradeAssignment,
  showToast
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Search query & Status filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'need_grading', 'graded'

  // Summary counts
  const counts = useMemo(() => {
    let needGrading = 0;
    let graded = 0;
    assignments.forEach((a) => {
      const submitted = a.submittedCount || 0;
      const gradedCount = a.gradedCount || 0;
      const isGradedAll = (submitted > 0 && gradedCount >= submitted) || a.status === 'Graded';
      const needsGrading = submitted > 0 && gradedCount < submitted;
      if (isGradedAll) {
        graded += 1;
      } else if (needsGrading) {
        needGrading += 1;
      }
    });
    return { all: assignments.length, needGrading, graded };
  }, [assignments]);

  // Filtered assignments
  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      const matchSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      const submitted = item.submittedCount || 0;
      const gradedCount = item.gradedCount || 0;
      const isGradedAll = (submitted > 0 && gradedCount >= submitted) || item.status === 'Graded';
      const needsGrading = submitted > 0 && gradedCount < submitted;

      let matchStatus = true;
      if (statusFilter === 'need_grading') {
        matchStatus = needsGrading;
      } else if (statusFilter === 'graded') {
        matchStatus = isGradedAll;
      }
      return matchSearch && matchStatus;
    });
  }, [assignments, searchQuery, statusFilter]);

  return (
    <Box>
      {/* Control Bar: Filter Tabs, Search & Action Button */}
      <Box
        sx={{
          p: 2,
          mb: 2.5,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between'
        }}
      >
        {/* Status Filter Tabs */}
        <Tabs
          value={statusFilter}
          onChange={(e, val) => setStatusFilter(val)}
          indicatorColor="primary"
          textColor="primary"
          sx={{
            minHeight: '38px',
            '& .MuiTab-root': {
              minHeight: '38px',
              py: 0.5,
              px: 2,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem'
            }
          }}
        >
          <Tab value="all" label={`Semua (${counts.all})`} />
          <Tab value="need_grading" label={`Perlu Dinilai (${counts.needGrading})`} />
          <Tab value="graded" label={`Selesai (${counts.graded})`} />
        </Tabs>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          {/* Search Field */}
          <TextField
            placeholder="Cari judul tugas..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size="18px" style={{ marginRight: '8px', color: theme.palette.grey[400] }} />
            }}
            sx={{
              width: { xs: '100%', sm: '220px' },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px'
              }
            }}
          />

          {/* Action Button */}
          <AnimateButton>
            <Button
              variant="contained"
              color="primary"
              startIcon={<IconPlus size="18px" />}
              onClick={onAddAssignment}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Terbitkan Tugas
            </Button>
          </AnimateButton>
        </Stack>
      </Box>

      {/* Simple & Clean Assignments Table */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          boxShadow: 'none',
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 700 }} aria-label="class assignments table">
          <TableHead sx={{ bgcolor: 'grey.50' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700, color: 'grey.700', py: 2 }}>Judul Tugas & Tenggat</TableCell>
              <TableCell sx={{ fontWeight: 700, color: 'grey.700', py: 2, minWidth: 200 }}>Progres Pengumpulan</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.700', py: 2 }}>Status</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, color: 'grey.700', py: 2 }}>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAssignments.length > 0 ? (
              filteredAssignments.map((tugas) => {
                const total = tugas.totalCount || totalStudents || 32;
                const submitted = tugas.submittedCount || 0;
                const graded = tugas.gradedCount || 0;
                const percent = total > 0 ? Math.min(100, Math.round((submitted / total) * 100)) : 0;
                const isGraded = (submitted > 0 && graded >= submitted) || tugas.status === 'Graded';
                const needsGrading = submitted > 0 && graded < submitted;

                return (
                  <TableRow
                    key={tugas.id}
                    hover
                    sx={{
                      transition: 'background-color 0.2s',
                      '&:last-child td, &:last-child th': { border: 0 }
                    }}
                  >
                    {/* Assignment Title & Deadline */}
                    <TableCell sx={{ py: 2.25 }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: isGraded ? 'success.light' : needsGrading ? '#fff3e0' : 'grey.100',
                            color: isGraded ? 'success.dark' : needsGrading ? '#e65100' : 'grey.600',
                            width: 42,
                            height: 42,
                            borderRadius: '10px'
                          }}
                        >
                          {isGraded ? <IconCheck size="20px" /> : <IconFileText size="20px" />}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 600,
                              color: 'grey.900',
                              fontSize: '0.925rem',
                              lineHeight: 1.3
                            }}
                          >
                            {tugas.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'grey.500',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                              mt: 0.5
                            }}
                          >
                            <IconClock size="14px" style={{ color: theme.palette.grey[400] }} />
                            <span>Batas Waktu: {tugas.deadline || 'Tidak ada tenggat'}</span>
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* Submission Progress */}
                    <TableCell sx={{ py: 2.25 }}>
                      <Box sx={{ maxWidth: 220 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                          <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600 }}>
                            {submitted} dari {total} Siswa
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.800', fontWeight: 700 }}>
                            {percent}%
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={percent}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: 'grey.100',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: percent === 100 ? 'success.main' : 'primary.main',
                              borderRadius: 3
                            }
                          }}
                        />
                      </Box>
                    </TableCell>

                    {/* Status Chip */}
                    <TableCell align="center" sx={{ py: 2.25 }}>
                      {isGraded ? (
                        <Chip
                          label="Selesai Dinilai"
                          size="small"
                          sx={{
                            bgcolor: 'success.light',
                            color: 'success.dark',
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}
                        />
                      ) : needsGrading ? (
                        <Chip
                          label={`Perlu Dinilai (${graded}/${submitted})`}
                          size="small"
                          sx={{
                            bgcolor: '#fff3e0',
                            color: '#e65100',
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}
                        />
                      ) : (
                        <Chip
                          label="Belum Ada Pengumpulan"
                          size="small"
                          sx={{
                            bgcolor: 'grey.100',
                            color: 'grey.600',
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}
                        />
                      )}
                    </TableCell>

                    {/* Action Button */}
                    <TableCell align="center" sx={{ py: 2.25 }}>
                      <Button
                        variant={needsGrading ? 'contained' : 'outlined'}
                        color="primary"
                        size="small"
                        onClick={() => {
                          if (onGradeAssignment) {
                            onGradeAssignment(tugas);
                          } else {
                            showToast(`Membuka penilaian untuk ${tugas.title}`, 'info');
                          }
                        }}
                      >
                        {isGraded ? 'Lihat Nilai' : needsGrading ? 'Buka & Nilai' : 'Detail Tugas'}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} sx={{ py: 4, textAlign: 'center' }}>
                  <EmptyState
                    type="assignments"
                    title={searchQuery || statusFilter !== 'all' ? 'Tugas Tidak Ditemukan' : 'Belum Ada Tugas Kelas'}
                    description={
                      searchQuery || statusFilter !== 'all'
                        ? 'Tidak ada penugasan yang sesuai dengan filter atau kata kunci pencarian.'
                        : 'Belum ada tugas atau latihan yang diterbitkan untuk kelas ini. Terbitkan tugas sekarang untuk memulai penilaian siswa.'
                    }
                    actionLabel="Terbitkan Tugas Baru"
                    actionIcon={<IconPlus size={18} />}
                    onAction={onAddAssignment}
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

AssignmentsTab.propTypes = {
  assignments: PropTypes.array,
  totalStudents: PropTypes.number,
  onAddAssignment: PropTypes.func.isRequired,
  onGradeAssignment: PropTypes.func,
  showToast: PropTypes.func.isRequired
};
