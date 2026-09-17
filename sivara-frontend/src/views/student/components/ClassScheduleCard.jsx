import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets
import {
  IconClock,
  IconMapPin,
  IconCoffee,
  IconAlertTriangle
} from '@tabler/icons-react';

import { getSubjectIllustration } from 'ui-component/illustrations/SubjectIllustrations';

// ==============================|| SIVARA STUDENT MOBILE — CLASS SCHEDULE CARD WITH ILLUSTRATION ||============================== //

export default function ClassScheduleCard({ schedule, onClick }) {
  // Hide break/intermission cards as requested
  if (schedule.isBreak) return null;

  const isActive = schedule.status === 'active';
  const isAttended = schedule.status === 'attended';

  return (
    <Card
      elevation={0}
      onClick={() => onClick && onClick(schedule)}
      sx={{
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: '1.5px solid',
        borderColor: schedule.hasConflict ? '#fca5a5' : (isActive ? 'orange.main' : 'grey.200'),
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: schedule.hasConflict
          ? '0 4px 14px rgba(220, 38, 38, 0.12)'
          : (isActive ? '0 4px 18px rgba(255, 107, 53, 0.14)' : '0 2px 8px rgba(0,0,0,0.02)'),
        transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          borderColor: schedule.hasConflict ? '#ef4444' : (isActive ? 'orange.dark' : 'primary.light'),
          transform: 'translateY(-2px)',
          boxShadow: '0 6px 20px rgba(0,0,0,0.05)'
        },
        '&:active': {
          transform: 'scale(0.98)'
        }
      }}
    >
      {/* 1. Animated Subject Illustration Banner Header (Vibrant & Fun like Teacher Dashboard) */}
      <Box sx={{ position: 'relative', width: '100%', height: 72, overflow: 'hidden' }}>
        {getSubjectIllustration(schedule.subject, 72)}

        {/* Floating Minimalist Status Pill on Top Right */}
        <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}>
          <Stack direction="row" spacing={0.6} alignItems="center">
            {schedule.hasConflict && (
              <Chip
                icon={<IconAlertTriangle size="12px" color="#b91c1c" />}
                label="Jadwal Bentrok"
                size="small"
                sx={{
                  bgcolor: 'rgba(254, 226, 226, 0.95)',
                  backdropFilter: 'blur(8px)',
                  color: '#b91c1c',
                  fontWeight: 700,
                  fontSize: '0.64rem',
                  height: '22px',
                  borderRadius: '6px',
                  boxShadow: '0 2px 6px rgba(185, 28, 28, 0.15)'
                }}
              />
            )}
            {isActive ? (
              <Chip
                label="● Sedang Berlangsung"
                size="small"
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.94)',
                  backdropFilter: 'blur(8px)',
                  color: '#c2410c',
                  fontWeight: 700,
                  fontSize: '0.66rem',
                  height: '22px',
                  borderRadius: '6px',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                }}
              />
            ) : isAttended ? (
              <Chip
                label="✓ Selesai KBM"
                size="small"
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.92)',
                  backdropFilter: 'blur(8px)',
                  color: '#15803d',
                  fontWeight: 600,
                  fontSize: '0.66rem',
                  height: '22px',
                  borderRadius: '6px',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
                }}
              />
            ) : (
              <Chip
                label="Jadwal Nanti"
                size="small"
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(8px)',
                  color: 'grey.700',
                  fontWeight: 500,
                  fontSize: '0.66rem',
                  height: '22px',
                  borderRadius: '6px'
                }}
              />
            )}
          </Stack>
        </Box>
      </Box>

      {/* 2. Compact, Pure Mobile Content Body (No topic text, no teacher bio overload) */}
      <Box sx={{ px: 1.75, py: 1.35 }}>
        {/* Title Only: Clean & Bold */}
        <Typography
          variant="h3"
          sx={{
            fontWeight: 600,
            color: 'grey.900',
            fontSize: '0.96rem',
            lineHeight: 1.25,
            mb: 0.75
          }}
        >
          {schedule.subject}
        </Typography>

        {schedule.hasConflict && (
          <Box
            sx={{
              mt: 0.25,
              mb: 1,
              px: 1,
              py: 0.5,
              borderRadius: '8px',
              bgcolor: '#fef2f2',
              border: '1px solid #fecaca'
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: '#dc2626',
                fontWeight: 600,
                fontSize: '0.7rem',
                display: 'block'
              }}
            >
              ⚠️ Jam bentrok dengan: {schedule.conflictWith ? schedule.conflictWith.join(', ') : 'mapel lain'}
            </Typography>
          </Box>
        )}

        {/* Clean Meta: Time Slot (Left) & Room (Right) */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={0.6} alignItems="center">
            <IconClock size="13px" color="#64748b" />
            <Typography variant="caption" sx={{ fontWeight: 500, color: 'grey.700', fontSize: '0.76rem' }}>
              {schedule.timeSlot}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={0.5} alignItems="center">
            <IconMapPin size="13px" color="#94a3b8" />
            <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.74rem' }}>
              {schedule.room}
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </Card>
  );
}

ClassScheduleCard.propTypes = {
  schedule: PropTypes.object.isRequired,
  onClick: PropTypes.func
};
