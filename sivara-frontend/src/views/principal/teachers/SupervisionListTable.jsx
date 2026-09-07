// ==============================|| SIVARA LMS — SUPERVISION LIST TABLE (CLEAN & MINIMAL) ||============================== //

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Paper from '@mui/material/Paper';

// assets & icons
import {
  IconSearch,
  IconArrowRight,
  IconPrinter,
  IconCheck,
  IconClock,
  IconClipboardCheck,
  IconEdit
} from '@tabler/icons-react';

import { SUPERVISION_STATUS_OPTIONS } from './mockSupervisionData';

export default function SupervisionListTable({
  supervisions = [],
  onOpenAssessment,
  onOpenPrint
}) {
  const theme = useTheme();
  const navigate = useNavigate();

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Filtered Supervisions
  const filteredData = useMemo(() => {
    return supervisions.filter((item) => {
      const matchSearch =
        item.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.className.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = statusFilter === 'all' || item.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [supervisions, searchTerm, statusFilter]);

  // Clean Status Chip Helper
  const getStatusChip = (status) => {
    switch (status) {
      case 'completed':
        return (
          <Chip
            icon={<IconCheck size="13px" />}
            label="Selesai Supervisi"
            size="small"
            sx={{
              bgcolor: '#e8f5e9',
              color: '#2e7d32',
              fontWeight: 700,
              fontSize: '0.75rem',
              height: 24
            }}
          />
        );
      case 'waiting_feedback':
        return (
          <Chip
            icon={<IconClock size="13px" />}
            label="Menunggu Coaching RTL"
            size="small"
            sx={{
              bgcolor: '#fff8e1',
              color: '#b78103',
              fontWeight: 700,
              fontSize: '0.75rem',
              height: 24
            }}
          />
        );
      case 'scheduled':
        return (
          <Chip
            icon={<IconClock size="13px" />}
            label="Terjadwal Observasi"
            size="small"
            sx={{
              bgcolor: 'primary.light',
              color: 'primary.dark',
              fontWeight: 700,
              fontSize: '0.75rem',
              height: 24
            }}
          />
        );
      default:
        return (
          <Chip
            label="Belum Terjadwal"
            size="small"
            sx={{
              bgcolor: 'grey.100',
              color: 'text.secondary',
              fontWeight: 600,
              fontSize: '0.75rem',
              height: 24
            }}
          />
        );
    }
  };

  return (
    <Card
      sx={{
        borderRadius: '8px',
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.grey[200]}`,
        boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
        overflow: 'hidden'
      }}
    >
      {/* Clean Filter Header */}
      <Box sx={{ p: { xs: 2, sm: 2.5 }, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={2}
        >
          {/* Search Input */}
          <TextField
            size="small"
            placeholder="Cari nama guru, mata pelajaran, atau kelas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconSearch size="18px" color={theme.palette.text.secondary} />
                </InputAdornment>
              )
            }}
            sx={{
              width: { xs: '100%', sm: 360 },
              '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: '8px' }
            }}
          />

          {/* Status Dropdown */}
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
              Filter Status:
            </Typography>
            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{
                width: { xs: '100%', sm: 210 },
                '& .MuiOutlinedInput-root': { bgcolor: 'background.paper', borderRadius: '8px' }
              }}
            >
              {SUPERVISION_STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Stack>
      </Box>

      {/* Streamlined, Minimalist Table with Sekat-Sekat Pattern */}
      <TableContainer>
        <Table sx={{ minWidth: 780 }}>
          <TableHead sx={{ bgcolor: 'grey.50' }}>
            <TableRow
              sx={{
                '& th': {
                  borderBottom: `1px solid ${theme.palette.grey[300]}`,
                  fontWeight: 600,
                  color: 'grey.700',
                  py: 1.5,
                  fontSize: '0.8rem'
                },
                '& th:not(:last-of-type)': {
                  borderRight: `1px solid ${theme.palette.grey[200]}`
                }
              }}
            >
              <TableCell sx={{ py: 1.5, pl: 3 }}>
                Guru
              </TableCell>
              <TableCell sx={{ py: 1.5 }}>
                Kelas Sasaran
              </TableCell>
              <TableCell sx={{ py: 1.5 }}>
                Jadwal Kunjungan
              </TableCell>
              <TableCell sx={{ py: 1.5 }}>
                Tahapan Supervisi
              </TableCell>
              <TableCell sx={{ py: 1.5, textAlign: 'center' }}>
                Nilai Akhir
              </TableCell>
              <TableCell align="right" sx={{ py: 1.5, pr: 3 }}>
                Tindakan
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 4,
                      maxWidth: 380,
                      mx: 'auto',
                      bgcolor: 'grey.50',
                      borderRadius: '8px',
                      border: `1px dashed ${theme.palette.grey[300]}`
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 44,
                        height: 44,
                        mx: 'auto',
                        mb: 1.5,
                        bgcolor: 'primary.light',
                        color: 'primary.main'
                      }}
                    >
                      <IconClipboardCheck size="24px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Data Supervisi
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Tidak ditemukan data guru atau jadwal supervisi yang sesuai dengan filter pencarian.
                    </Typography>
                  </Paper>
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((item) => {
                const hasScore = item.finalScore != null;

                return (
                  <TableRow
                    key={item.id}
                    hover
                    onClick={() => navigate(`/principal/teachers/${item.id}`)}
                    sx={{
                      cursor: 'pointer',
                      '& td': {
                        borderBottom: `1px solid ${theme.palette.grey[200]}`,
                        py: 1.5
                      },
                      '& td:not(:last-of-type)': {
                        borderRight: `1px solid ${theme.palette.grey[200]}`
                      },
                      '&:last-child td': {
                        borderBottom: 0
                      },
                      transition: 'background-color 0.15s ease',
                      '&:hover': {
                        bgcolor: 'rgba(103, 58, 183, 0.025)',
                        '& .btn-detail': {
                          borderColor: 'primary.main',
                          color: 'primary.main',
                          bgcolor: 'primary.light'
                        }
                      }
                    }}
                  >
                    {/* 1. Guru & Mapel */}
                    <TableCell sx={{ pl: 3 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          sx={{
                            width: 38,
                            height: 38,
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            bgcolor: 'primary.main',
                            color: '#ffffff'
                          }}
                        >
                          {item.avatar}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem' }}>
                            {item.teacherName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                            Guru {item.subject}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* 2. Kelas Sasaran */}
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800', fontSize: '0.84rem' }}>
                        {item.className}
                      </Typography>
                    </TableCell>

                    {/* 3. Jadwal Kunjungan */}
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800', fontSize: '0.84rem' }}>
                        {item.scheduledDate}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                        {item.scheduledTime?.split('(')[0]?.trim() || ''}
                      </Typography>
                    </TableCell>

                    {/* 4. Tahapan Supervisi */}
                    <TableCell>
                      {getStatusChip(item.status)}
                    </TableCell>

                    {/* 5. Nilai Akhir */}
                    <TableCell align="center">
                      {hasScore ? (
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark', fontSize: '0.9rem' }}>
                            {item.finalScore}/100
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.72rem' }}>
                            {item.predicate}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* 6. Tindakan */}
                    <TableCell align="right" sx={{ pr: 3 }} onClick={(e) => e.stopPropagation()}>
                      <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
                        <Tooltip title="Cetak Berkas Akreditasi">
                          <IconButton
                            size="small"
                            onClick={() => onOpenPrint(item)}
                            sx={{
                              borderRadius: '8px',
                              color: 'grey.500',
                              '&:hover': { bgcolor: 'grey.100', color: 'primary.main' }
                            }}
                          >
                            <IconPrinter size="16px" />
                          </IconButton>
                        </Tooltip>

                        <Button
                          className="btn-detail"
                          size="small"
                          variant="outlined"
                          endIcon={<IconArrowRight size="14px" />}
                          onClick={() => navigate(`/principal/teachers/${item.id}`)}
                          sx={{
                            borderRadius: '8px',
                            minHeight: 30,
                            px: 1.5,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            borderColor: 'grey.300',
                            color: 'grey.700',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          Buka Supervisi
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}

SupervisionListTable.propTypes = {
  supervisions: PropTypes.array.isRequired,
  onOpenAssessment: PropTypes.func.isRequired,
  onOpenPrint: PropTypes.func.isRequired
};
