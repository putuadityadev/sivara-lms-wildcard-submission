import PropTypes from 'prop-types';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import { useTheme } from '@mui/material/styles';

// icons
import EditIcon from '@mui/icons-material/Edit';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import LockIcon from '@mui/icons-material/Lock';

function formatSessionDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
}

export default function AttendanceHistory({ activeClass, sessions, onStartAttendance }) {
  const theme = useTheme();

  return (
    <TableContainer component={Paper} sx={{ borderRadius: '8px', boxShadow: 'none', border: `1px solid ${theme.palette.grey[200]}`, overflow: 'hidden' }}>
      <Table sx={{ minWidth: 650 }} aria-label="history table">
        <TableHead sx={{ bgcolor: 'grey.50' }}>
          <TableRow
            sx={{
              '& th': {
                borderBottom: `1px solid ${theme.palette.grey[300]}`
              },
              '& th:not(:last-of-type)': {
                borderRight: `1px solid ${theme.palette.grey[200]}`
              }
            }}
          >
            <TableCell sx={{ fontWeight: 600 }}>Pertemuan</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Hari / Tanggal</TableCell>
            <TableCell align="center" sx={{ fontWeight: 600, color: 'success.main' }}>Hadir</TableCell>
            <TableCell align="center" sx={{ fontWeight: 600, color: 'orange.dark' }}>Izin</TableCell>
            <TableCell align="center" sx={{ fontWeight: 600, color: 'primary.main' }}>Sakit</TableCell>
            <TableCell align="center" sx={{ fontWeight: 600, color: 'error.main' }}>Alfa</TableCell>
            <TableCell align="center" sx={{ fontWeight: 600 }}>Status</TableCell>
            <TableCell align="right" sx={{ fontWeight: 600, pr: 3 }}>Aksi</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sessions.map((session) => {
            const rawStatus = (session.status || '').toLowerCase();
            const isCompleted = rawStatus === 'completed';
            const isPending = rawStatus === 'pending' || rawStatus === 'in_progress' || rawStatus === 'scheduled';
            const isLocked = rawStatus === 'locked';

            return (
              <TableRow
                key={session.id}
                hover
                sx={{
                  bgcolor: isLocked ? 'grey.50' : 'inherit',
                  opacity: isLocked ? 0.75 : 1,
                  '& td, & th': {
                    borderBottom: `1px solid ${theme.palette.grey[200]}`
                  },
                  '& td:not(:last-of-type), & th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`
                  },
                  '&:last-child td, &:last-child th': {
                    borderBottom: 0
                  }
                }}
              >
                {/* Pertemuan */}
                <TableCell sx={{ fontWeight: 700, color: isLocked ? 'grey.500' : 'grey.900' }}>
                  Pertemuan Ke-{session.number}
                </TableCell>

                {/* Hari / Tanggal */}
                <TableCell sx={{ color: isLocked ? 'grey.500' : 'grey.800', fontWeight: 500 }}>
                  {formatSessionDate(session.date)}
                </TableCell>

                {/* Hadir */}
                <TableCell align="center" sx={{ fontWeight: 700, color: isCompleted ? 'success.main' : 'grey.400' }}>
                  {isCompleted ? (session.summary?.Hadir ?? '-') : '-'}
                </TableCell>

                {/* Izin */}
                <TableCell align="center" sx={{ fontWeight: 700, color: isCompleted ? 'orange.dark' : 'grey.400' }}>
                  {isCompleted ? (session.summary?.Izin ?? '-') : '-'}
                </TableCell>

                {/* Sakit */}
                <TableCell align="center" sx={{ fontWeight: 700, color: isCompleted ? 'primary.main' : 'grey.400' }}>
                  {isCompleted ? (session.summary?.Sakit ?? '-') : '-'}
                </TableCell>

                {/* Alfa */}
                <TableCell align="center" sx={{ fontWeight: 700, color: isCompleted ? 'error.main' : 'grey.400' }}>
                  {isCompleted ? (session.summary?.Alpa ?? '-') : '-'}
                </TableCell>

                {/* Status */}
                <TableCell align="center">
                  {isCompleted && (
                    <Chip
                      label="Sudah Diisi"
                      size="small"
                      sx={{
                        bgcolor: 'success.light',
                        color: 'success.dark',
                        fontWeight: 600,
                        fontSize: '0.75rem'
                      }}
                    />
                  )}
                  {isPending && (
                    <Chip
                      label="Belum Diisi"
                      size="small"
                      sx={{
                        bgcolor: 'primary.light',
                        color: 'primary.main',
                        fontWeight: 600,
                        fontSize: '0.75rem'
                      }}
                    />
                  )}
                  {isLocked && (
                    <Chip
                      icon={<LockIcon style={{ fontSize: '13px', color: 'inherit' }} />}
                      label="Terkunci"
                      size="small"
                      sx={{
                        bgcolor: 'grey.200',
                        color: 'grey.500',
                        fontWeight: 600,
                        fontSize: '0.75rem'
                      }}
                    />
                  )}
                </TableCell>

                {/* Actions */}
                <TableCell align="right" sx={{ pr: 3 }}>
                  {isCompleted && (
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<EditIcon style={{ fontSize: '14px' }} />}
                      onClick={() => onStartAttendance(session, true)}
                    >
                      Edit
                    </Button>
                  )}

                  {isPending && (
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<PlayArrowIcon style={{ fontSize: '14px' }} />}
                      onClick={() => onStartAttendance(session, false)}
                    >
                      Mulai Absensi
                    </Button>
                  )}

                  {isLocked && (
                    <Chip
                      label="Terkunci"
                      variant="outlined"
                      size="small"
                      disabled
                      sx={{
                        fontSize: '0.75rem',
                        fontWeight: 500
                      }}
                    />
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

AttendanceHistory.propTypes = {
  activeClass: PropTypes.object.isRequired,
  sessions: PropTypes.array.isRequired,
  onStartAttendance: PropTypes.func.isRequired
};
