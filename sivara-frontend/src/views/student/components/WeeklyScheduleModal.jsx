import PropTypes from 'prop-types';
import { forwardRef } from 'react';

// material-ui
import Dialog from '@mui/material/Dialog';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Slide from '@mui/material/Slide';
import Divider from '@mui/material/Divider';

// assets
import {
  IconX,
  IconClock,
  IconMapPin,
  IconCalendarEvent
} from '@tabler/icons-react';

import { getWeeklyDays } from '../utils/scheduleUtils';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// ==============================|| SIVARA STUDENT MOBILE — FULL WEEKLY TIMETABLE MODAL ||============================== //

export default function WeeklyScheduleModal({
  open,
  onClose,
  days = [],
  schedules = {},
  className = '',
  academicYear = ''
}) {
  const activeDays = (days.length > 0 ? days : getWeeklyDays()).filter((d) => d.key !== 'sabtu' && d.key !== 'minggu');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      fullWidth
      maxWidth={false}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: { xs: '100%', sm: 480, md: 520 },
          m: 0,
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          borderRadius: '24px 24px 0 0',
          maxHeight: '85vh',
          p: 0,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.18)'
        }
      }}
    >
      {/* 1. Header Bar */}
      <Box sx={{ p: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'grey.200', bgcolor: 'grey.50' }}>
        {/* iOS Drag Handle */}
        <Box
          sx={{
            width: 38,
            height: 4,
            borderRadius: 2,
            bgcolor: 'grey.300',
            mx: 'auto',
            mb: 1.5
          }}
        />

        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'primary.light',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <IconCalendarEvent size="20px" />
            </Box>
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.05rem' }}>
                Jadwal Lengkap Siswa
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                {className || 'Kelas Siswa'} • {academicYear || 'Tahun Ajaran Aktif'}
              </Typography>
            </Box>
          </Stack>

          <IconButton onClick={onClose} size="small" sx={{ color: 'grey.500', bgcolor: 'background.paper' }}>
            <IconX size="18px" />
          </IconButton>
        </Stack>
      </Box>

      {/* 2. Scrollable Days Stream */}
      <Box
        sx={{
          p: 2,
          maxHeight: 'calc(85vh - 75px)',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        <Stack spacing={2.5} sx={{ pb: 3 }}>
          {activeDays.map((day) => {
            const daySchedules = (schedules[day.key] || []).filter((s) => !s.isBreak);

            return (
              <Box key={day.key}>
                {/* Day Header Pill */}
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.88rem' }}>
                    Hari {day.label}
                  </Typography>
                  <Chip
                    label={`${daySchedules.length} Mapel`}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.64rem',
                      fontWeight: 600,
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      borderRadius: '6px'
                    }}
                  />
                </Stack>

                {/* Day Schedules Cards */}
                {daySchedules.length > 0 ? (
                  <Box
                    sx={{
                      borderRadius: '14px',
                      border: '1px solid',
                      borderColor: 'grey.200',
                      overflow: 'hidden',
                      bgcolor: 'background.paper'
                    }}
                  >
                    {daySchedules.map((item, idx) => (
                      <Box key={item.id}>
                        <Box sx={{ p: 1.5 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem', mb: 0.5 }}>
                            {item.subject}
                          </Typography>

                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Stack direction="row" spacing={0.6} alignItems="center">
                              <IconClock size="13px" color="#64748b" />
                              <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.74rem' }}>
                                {item.timeSlot}
                              </Typography>
                            </Stack>

                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <IconMapPin size="13px" color="#94a3b8" />
                              <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                                {item.room}
                              </Typography>
                            </Stack>
                          </Stack>
                        </Box>
                        {idx < daySchedules.length - 1 && <Divider sx={{ borderColor: 'grey.100' }} />}
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Box sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.50', borderRadius: '14px', border: '1px dashed', borderColor: 'grey.300' }}>
                    <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                      Tidak ada jadwal KBM
                    </Typography>
                  </Box>
                )}
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Dialog>
  );
}

WeeklyScheduleModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  days: PropTypes.array,
  schedules: PropTypes.object,
  className: PropTypes.string,
  academicYear: PropTypes.string
};
