// ==============================|| SIVARA LMS — JADWAL KUNJUNGAN KELAS TABLE (CLEAN & MINIMAL) ||============================== //

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';

// assets & icons
import {
  IconSearch,
  IconArrowRight,
  IconEye,
  IconCalendarTime,
  IconClipboardCheck
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import EmptyState from 'ui-component/cards/EmptyState';

export default function SupervisionScheduleTimeline({
  supervisions = [],
  onOpenAssessment
}) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Filtered & Sorted Data
  const filteredData = useMemo(() => {
    return supervisions
      .filter((item) => {
        const matchSearch =
          (item.teacherName && item.teacherName.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.subject && item.subject.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.className && item.className.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.nip && item.nip.includes(searchTerm));

        const matchStatus =
          statusFilter === 'all' ||
          (statusFilter === 'scheduled' && item.status === 'scheduled') ||
          (statusFilter === 'completed' && item.status === 'completed') ||
          (statusFilter === 'waiting_feedback' && item.status === 'waiting_feedback');

        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        const dateA = a.scheduledDate && a.scheduledDate !== '-' ? new Date(a.scheduledDate) : new Date(0);
        const dateB = b.scheduledDate && b.scheduledDate !== '-' ? new Date(b.scheduledDate) : new Date(0);
        return dateB - dateA;
      });
  }, [supervisions, searchTerm, statusFilter]);

  const getStatusBadge = (item) => {
    switch (item.status) {
      case 'completed':
        return {
          label: 'Selesai',
          bgcolor: 'success.light',
          color: 'success.dark'
        };
      case 'waiting_feedback':
        return {
          label: 'Menunggu RTL',
          bgcolor: 'orange.light',
          color: 'orange.dark'
        };
      case 'scheduled':
        return {
          label: 'Terjadwal',
          bgcolor: 'primary.light',
          color: 'primary.main'
        };
      default:
        return {
          label: 'Belum Terjadwal',
          bgcolor: 'grey.100',
          color: 'grey.700'
        };
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: `${borderRadius}px`,
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.grey[200]}`
      }}
    >
      {/* 1. Header & Quick Controls */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
            Jadwal & Agenda Kunjungan Kelas
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
            Daftar jadwal observasi tatap muka KBM guru semester berjalan.
          </Typography>
        </Box>

        <Chip
          label={`${filteredData.length} Jadwal Terdata`}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: '0.72rem',
            bgcolor: 'primary.light',
            color: 'primary.main',
            borderRadius: '6px'
          }}
        />
      </Stack>

      {/* 2. Filter Bar */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
        <TextField
          size="small"
          placeholder="Cari nama guru, NIP, mapel, atau rombel..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(0);
          }}
          sx={{ width: { xs: '100%', sm: 320 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconSearch size="16px" color={theme.palette.grey[500]} />
              </InputAdornment>
            )
          }}
        />

        <TextField
          select
          size="small"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 160, width: { xs: '100%', sm: 'auto' } }}
        >
          <MenuItem value="all">Semua Status</MenuItem>
          <MenuItem value="scheduled">Terjadwal</MenuItem>
          <MenuItem value="waiting_feedback">Menunggu RTL</MenuItem>
          <MenuItem value="completed">Selesai</MenuItem>
        </TextField>
      </Stack>

      {/* 3. Minimalist Sekat-Sekat Table */}
      {filteredData.length === 0 ? (
        <EmptyState
          type="calendar"
          title="Tidak Ada Jadwal Kunjungan"
          description={
            searchTerm || statusFilter !== 'all'
              ? 'Tidak ada jadwal kunjungan kelas yang cocok dengan filter pencarian.'
              : 'Belum ada jadwal observasi kelas yang diagendakan untuk periode ini.'
          }
          actionLabel={searchTerm || statusFilter !== 'all' ? 'Reset Filter' : undefined}
          onAction={() => {
            setSearchTerm('');
            setStatusFilter('all');
          }}
          sx={{ py: 4 }}
        />
      ) : (
        <>
          <TableContainer sx={{ borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}`, overflow: 'hidden' }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: theme.palette.grey[50] }}>
                <TableRow sx={{ '& th': { borderBottom: `1px solid ${theme.palette.grey[200]}`, py: 1.25 } }}>
                  <TableCell sx={{ fontWeight: 700, width: 44, textAlign: 'center', color: 'text.secondary' }}>No</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Tanggal & Waktu</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Guru & NIP</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Mata Pelajaran</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Rombel</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Fokus Observasi</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: 'center', color: 'text.secondary' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: 'center', width: 140, color: 'text.secondary' }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item, index) => {
                    const finalIndex = page * rowsPerPage + index + 1;
                    const statusInfo = getStatusBadge(item);
                    const isCompleted = item.status === 'completed';

                    return (
                      <TableRow
                        key={item.id}
                        hover
                        sx={{
                          '& td': { borderBottom: `1px solid ${theme.palette.grey[200]}`, py: 1 },
                          '&:last-child td': { borderBottom: 0 }
                        }}
                      >
                        <TableCell sx={{ textAlign: 'center', color: 'text.secondary', fontWeight: 600 }}>
                          {finalIndex}
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {item.scheduledDate}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                            {item.scheduledTime}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                            {item.teacherName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                            {item.nip !== '-' ? `NIP. ${item.nip}` : ''}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">{item.subject}</Typography>
                        </TableCell>

                        <TableCell>
                          <Chip label={item.className} size="small" variant="outlined" sx={{ height: 22, fontSize: '0.6875rem' }} />
                        </TableCell>

                        <TableCell sx={{ maxWidth: 220 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '0.78rem',
                              color: 'text.secondary',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                            title={item.topic}
                          >
                            {item.topic || 'Observasi Pembelajaran'}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ textAlign: 'center' }}>
                          <Chip
                            label={statusInfo.label}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.6875rem',
                              fontWeight: 600,
                              bgcolor: statusInfo.bgcolor,
                              color: statusInfo.color
                            }}
                          />
                        </TableCell>

                        <TableCell sx={{ textAlign: 'center' }}>
                          <Stack direction="row" spacing={0.5} justifyContent="center">
                            <Tooltip title="Lihat Lembar Supervisi">
                              <IconButton
                                size="small"
                                onClick={() => navigate(`/principal/teachers/${item.id}`)}
                                sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                              >
                                <IconEye size="16px" />
                              </IconButton>
                            </Tooltip>

                            {!isCompleted ? (
                              <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                startIcon={<IconClipboardCheck size="14px" />}
                                onClick={() => onOpenAssessment && onOpenAssessment(item)}
                                sx={{
                                  fontSize: '0.7rem',
                                  py: 0.25,
                                  px: 1,
                                  minHeight: 26,
                                  borderRadius: '6px',
                                  boxShadow: 'none',
                                  textTransform: 'none',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                Nilai
                              </Button>
                            ) : (
                              <Button
                                size="small"
                                variant="outlined"
                                color="primary"
                                endIcon={<IconArrowRight size="13px" />}
                                onClick={() => navigate(`/principal/teachers/${item.id}`)}
                                sx={{
                                  fontSize: '0.7rem',
                                  py: 0.25,
                                  px: 1,
                                  minHeight: 26,
                                  borderRadius: '6px',
                                  textTransform: 'none',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                Detail
                              </Button>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredData.length}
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
    </Card>
  );
}

SupervisionScheduleTimeline.propTypes = {
  supervisions: PropTypes.array.isRequired,
  onOpenAssessment: PropTypes.func
};
