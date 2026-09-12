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
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';

// assets & icons
import {
  IconCalendarCheck,
  IconArrowRight,
  IconClockPlay
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';

// ==============================|| CLEAN SCHEDULE TABLE COMPONENT ||============================== //

export default function ScheduleTableCard({ schedules = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const todaySchedules = schedules.filter((s) => s.isToday);
  const hasTodaySchedule = todaySchedules.length > 0;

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
      {/* 1. Card Header */}
      <Box sx={{ p: 2.5, pb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.1rem' }}>
              Jadwal Mengajar Minggu Ini
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
              Jadwal kelas terstruktur dengan penanda sesi aktif hari ini.
            </Typography>
          </Box>

          {hasTodaySchedule ? (
            <Chip
              icon={<IconClockPlay size="14px" color={theme.palette.orange?.dark || '#d84315'} />}
              label={`${todaySchedules.length} Sesi Aktif Hari Ini`}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: '0.75rem',
                bgcolor: 'orange.light',
                color: 'orange.dark',
                height: '24px'
              }}
            />
          ) : (
            <Chip
              icon={<IconCalendarCheck size="14px" color={theme.palette.grey[600]} />}
              label="Tidak Ada Sesi Hari Ini"
              size="small"
              sx={{
                fontWeight: 500,
                fontSize: '0.75rem',
                bgcolor: 'grey.100',
                color: 'grey.700',
                height: '24px'
              }}
            />
          )}
        </Stack>
      </Box>

      {/* 2. Clean Data Table with Distinct Separated Columns (Attendance History Pattern) */}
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
          <Table sx={{ minWidth: 680 }} aria-label="schedule table">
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
                <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.5, width: '28%' }}>Hari & Tanggal</TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.5, width: '25%' }}>Waktu & Ruang</TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.5, width: '27%' }}>Kelas & Mapel</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.5, width: '20%' }}>Aksi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {schedules.map((item) => {
                const isActive = item.status === 'active';

                return (
                  <TableRow
                    key={item.id}
                    sx={{
                      bgcolor: isActive ? 'rgba(255, 107, 53, 0.025)' : 'inherit',
                      '& td, & th': {
                        borderBottom: `1px solid ${theme.palette.grey[200]}`,
                        py: 1.75
                      },
                      '& td:not(:last-of-type), & th:not(:last-of-type)': {
                        borderRight: `1px solid ${theme.palette.grey[200]}`
                      },
                      '&:last-child td, &:last-child th': {
                        borderBottom: 0
                      }
                    }}
                  >
                    {/* 1. Hari & Tanggal (Real time on left) */}
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: isActive ? 700 : 600, color: isActive ? 'grey.900' : 'grey.800' }}
                        >
                          {item.day || item.date}
                        </Typography>
                        {item.isToday && (
                          <Chip
                            label="Hari Ini"
                            size="small"
                            sx={{
                              height: '20px',
                              fontSize: '0.675rem',
                              fontWeight: 700,
                              bgcolor: 'orange.light',
                              color: 'orange.dark'
                            }}
                          />
                        )}
                      </Stack>
                      {item.sessionProgress && (
                        <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
                          {item.sessionProgress}
                        </Typography>
                      )}
                    </TableCell>

                    {/* 2. Waktu & Ruang */}
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800' }}>
                        {item.time}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                        {item.room}
                      </Typography>
                    </TableCell>

                    {/* 3. Kelas & Mapel */}
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                        {item.className}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                        {item.subject} • {item.totalStudents} Siswa
                      </Typography>
                    </TableCell>

                    {/* 4. Aksi */}
                    <TableCell align="center">
                      {isActive ? (
                        <Stack direction="row" spacing={0.75} justifyContent="center">
                          <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            startIcon={<IconCalendarCheck size="14px" />}
                            onClick={() => navigate(`/attendance?class=${item.classId}`)}
                            sx={{ fontWeight: 600, fontSize: '0.75rem', px: 1, py: 0.3 }}
                          >
                            Absensi
                          </Button>
                          <Button
                            variant="outlined"
                            color="inherit"
                            size="small"
                            onClick={() => navigate(`/classes?class=${item.classId}`)}
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              px: 0.85,
                              py: 0.3,
                              borderColor: 'grey.300',
                              color: 'grey.700',
                              '&:hover': { color: 'primary.main', borderColor: 'primary.main' }
                            }}
                          >
                            Kelas
                          </Button>
                        </Stack>
                      ) : (
                        <Button
                          variant="outlined"
                          color="primary"
                          size="small"
                          endIcon={<IconArrowRight size="13px" />}
                          onClick={() => navigate(`/classes?class=${item.classId}`)}
                          sx={{ fontWeight: 600, fontSize: '0.75rem', px: 1, py: 0.3 }}
                        >
                          Buka Kelas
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

ScheduleTableCard.propTypes = {
  schedules: PropTypes.array
};
