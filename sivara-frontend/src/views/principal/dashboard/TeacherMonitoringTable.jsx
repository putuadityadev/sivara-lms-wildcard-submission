import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';

// assets
import {
  IconClockPlay,
  IconArrowRight,
  IconEye
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA LMS — TEACHER MONITORING TABLE (SEKAT-SEKAT PATTERN) ||============================== //

export default function TeacherMonitoringTable({ monitoringList = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const getStatusChip = (status, label) => {
    switch (status) {
      case 'observing':
        return (
          <Chip
            label={label}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.72rem',
              bgcolor: 'orange.light',
              color: 'orange.dark',
              borderRadius: '6px',
              height: '24px'
            }}
          />
        );
      case 'teaching':
        return (
          <Chip
            label={label}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.72rem',
              bgcolor: '#e8f5e9',
              color: '#2e7d32',
              borderRadius: '6px',
              height: '24px'
            }}
          />
        );
      case 'completed':
        return (
          <Chip
            label={label}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.72rem',
              bgcolor: 'primary.light',
              color: 'primary.main',
              borderRadius: '6px',
              height: '24px'
            }}
          />
        );
      default:
        return (
          <Chip
            label={label}
            size="small"
            sx={{
              fontWeight: 500,
              fontSize: '0.72rem',
              bgcolor: 'grey.100',
              color: 'grey.700',
              borderRadius: '6px',
              height: '24px'
            }}
          />
        );
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: `${borderRadius}px`,
        border: '1px solid',
        borderColor: 'grey.200',
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      {/* 1. Header */}
      <Box sx={{ p: 2.5, pb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '1.05rem' }}>
              Pantauan Aktivitas KBM & Supervisi Guru Hari Ini
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
              Status real-time kegiatan belajar mengajar dan pelaksanaan supervisi kelas.
            </Typography>
          </Box>

          <Chip
            icon={<IconClockPlay size="14px" color={theme.palette.orange?.dark || '#d84315'} />}
            label="Sesi Aktif Real-Time"
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              bgcolor: 'orange.light',
              color: 'orange.dark',
              height: '26px',
              borderRadius: '8px'
            }}
          />
        </Stack>
      </Box>

      {/* 2. Table with Sekat-Sekat (Explicit Cell Borders) */}
      <Box sx={{ px: 2.5, pb: 2.5 }}>
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: '8px',
            boxShadow: 'none',
            border: '1px solid',
            borderColor: 'grey.200',
            overflow: 'hidden'
          }}
        >
          <Table sx={{ minWidth: 700 }}>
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
                <TableCell sx={{ pl: 2.5 }}>Guru & Mapel</TableCell>
                <TableCell>Kelas & Jam</TableCell>
                <TableCell>Materi Pembelajaran</TableCell>
                <TableCell>Status KBM</TableCell>
                <TableCell align="right" sx={{ pr: 2.5 }}>Tindakan</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {monitoringList.map((item) => {
                const initials = item.teacherName
                  .replace(/^(Drs\.|Dr\.|H\.|Hj\.)\s*/, '')
                  .split(' ')
                  .map((n) => n[0])
                  .filter(Boolean)
                  .slice(0, 2)
                  .join('');

                return (
                  <TableRow
                    key={item.id}
                    hover
                    sx={{
                      transition: 'background-color 0.12s ease',
                      '& td': {
                        py: 1.5,
                        borderBottom: `1px solid ${theme.palette.grey[200]}`
                      },
                      '& td:not(:last-of-type)': {
                        borderRight: `1px solid ${theme.palette.grey[200]}`
                      },
                      '&:last-child td': {
                        borderBottom: 0
                      }
                    }}
                  >
                    {/* 1. Guru & Mapel */}
                    <TableCell sx={{ pl: 2.5 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            bgcolor: 'primary.light',
                            color: 'primary.dark',
                            fontWeight: 600,
                            fontSize: '0.8rem'
                          }}
                        >
                          {initials}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 600,
                              color: 'grey.900',
                              fontSize: '0.85rem'
                            }}
                          >
                            {item.teacherName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                            {item.subject}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* 2. Kelas & Jam */}
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800', fontSize: '0.82rem' }}>
                        {item.className}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                        {item.timeSlot}
                      </Typography>
                    </TableCell>

                    {/* 3. Materi */}
                    <TableCell sx={{ maxWidth: 220 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: 'grey.700',
                          fontSize: '0.82rem',
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {item.topic}
                      </Typography>
                    </TableCell>

                    {/* 4. Status */}
                    <TableCell>
                      {getStatusChip(item.status, item.statusLabel)}
                    </TableCell>

                    {/* 5. Aksi */}
                    <TableCell align="right" sx={{ pr: 2.5 }}>
                      {item.isSupervised && item.supervisionId ? (
                        <Button
                          size="small"
                          variant="outlined"
                          endIcon={<IconArrowRight size="13px" />}
                          onClick={() => navigate(`/principal/teachers/${item.supervisionId}`)}
                          sx={{
                            borderRadius: '8px',
                            minHeight: 28,
                            px: 1.25,
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            borderColor: 'grey.300',
                            color: 'grey.800',
                            '&:hover': {
                              borderColor: 'primary.main',
                              bgcolor: 'primary.light',
                              color: 'primary.main'
                            }
                          }}
                        >
                          Buka Supervisi
                        </Button>
                      ) : (
                        <Button
                          size="small"
                          variant="text"
                          startIcon={<IconEye size="13px" />}
                          onClick={() => navigate('/principal/teachers')}
                          sx={{
                            borderRadius: '8px',
                            minHeight: 28,
                            px: 1,
                            fontSize: '0.72rem',
                            fontWeight: 500,
                            color: 'grey.600'
                          }}
                        >
                          Detail
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Card>
  );
}

TeacherMonitoringTable.propTypes = {
  monitoringList: PropTypes.array.isRequired
};
