import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets
import { IconFlame, IconCheck, IconTrophy } from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT MOBILE — DUOLINGO-STYLE ATTENDANCE STREAK CARD ||============================== //

export default function AttendanceStreakCard({ streakDays = 5, attendanceRate = 98 }) {
  const weekDays = [
    { label: 'Sen', status: 'checked' },
    { label: 'Sel', status: 'checked' },
    { label: 'Rab', status: 'checked' },
    { label: 'Kam', status: 'checked' },
    { label: 'Jum', status: 'today' }
  ];

  return (
    <Card
      elevation={0}
      sx={{
        p: 2,
        borderRadius: '20px',
        bgcolor: '#f0fdf4', // Soft emerald surface
        border: '1.5px solid',
        borderColor: '#bbf7d0',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '12px',
              bgcolor: '#dcfce7',
              color: '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <IconFlame size="22px" color="#16a34a" />
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#14532d', fontSize: '0.92rem', lineHeight: 1.2 }}>
              Streak Presensi {streakDays} Hari! 🔥
            </Typography>
            <Typography variant="caption" sx={{ color: '#15803d', fontWeight: 500, fontSize: '0.72rem' }}>
              Kehadiranmu tepat waktu sepanjang minggu
            </Typography>
          </Box>
        </Stack>

        <Chip
          icon={<IconTrophy size="13px" color="#15803d" />}
          label={`${attendanceRate}% Semester`}
          size="small"
          sx={{
            bgcolor: '#dcfce7',
            color: '#14532d',
            fontWeight: 700,
            fontSize: '0.7rem',
            height: '24px',
            borderRadius: '8px'
          }}
        />
      </Stack>

      {/* 5-Day Duolingo Streak Indicators */}
      <Stack direction="row" spacing={1.5} justifyContent="space-between" alignItems="center" sx={{ pt: 0.5 }}>
        {weekDays.map((d, i) => {
          const isDone = d.status === 'checked';
          const isToday = d.status === 'today';

          return (
            <Stack key={i} spacing={0.5} alignItems="center" sx={{ flex: 1 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: isDone ? '#16a34a' : isToday ? '#22c55e' : '#e2e8f0',
                  color: '#ffffff',
                  boxShadow: isToday ? '0 0 0 3px rgba(34, 197, 94, 0.25)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {isDone || isToday ? <IconCheck size="18px" strokeWidth={3} /> : <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'grey.400' }} />}
              </Box>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.68rem',
                  fontWeight: isToday ? 700 : 600,
                  color: isToday ? '#15803d' : 'grey.600'
                }}
              >
                {d.label}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}

AttendanceStreakCard.propTypes = {
  streakDays: PropTypes.number,
  attendanceRate: PropTypes.number
};
