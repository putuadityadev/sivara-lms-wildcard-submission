import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';

// assets
import {
  IconCalendarEvent,
  IconBook,
  IconClipboardList,
  IconChevronRight
} from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT MOBILE — UNIFIED SUBJECT CARD (NO RAINBOW) ||============================== //

export default function SubjectCard({ subject, onClick }) {
  return (
    <Card
      elevation={0}
      onClick={() => onClick && onClick(subject)}
      sx={{
        p: 2,
        borderRadius: '18px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'grey.200',
        cursor: 'pointer',
        transition: 'all 0.16s ease',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: 'grey.50',
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
        },
        '&:active': {
          transform: 'scale(0.99)'
        }
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 1.5 }}>
        {/* Unified Subject Short Badge (Deep Purple) */}
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            bgcolor: 'primary.light',
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.85rem',
            flexShrink: 0
          }}
        >
          {subject.shortCode}
        </Box>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography
              variant="h3"
              sx={{
                fontWeight: 600,
                color: 'grey.900',
                fontSize: '0.94rem',
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {subject.name}
            </Typography>
            <IconChevronRight size="16px" color="#9e9e9e" />
          </Stack>

          <Typography
            variant="caption"
            sx={{
              color: 'grey.600',
              fontWeight: 500,
              display: 'block',
              fontSize: '0.74rem',
              mt: 0.2
            }}
          >
            {subject.teacher}
          </Typography>

          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.4 }}>
            <IconCalendarEvent size="12px" color="#9e9e9e" />
            <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
              {subject.scheduleInfo}
            </Typography>
          </Stack>
        </Box>
      </Stack>

      {/* Unified Attendance Progress Bar */}
      <Box sx={{ bgcolor: 'grey.50', p: 1.25, borderRadius: '10px', mb: 1.25 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
          <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600, fontSize: '0.7rem' }}>
            Kehadiran Sesi
          </Typography>
          <Typography variant="caption" sx={{ color: 'primary.dark', fontWeight: 600, fontSize: '0.72rem' }}>
            {subject.attendanceRate}% ({subject.attendedCount}/{subject.totalCount} Sesi)
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={subject.attendanceRate}
          sx={{
            height: 5,
            borderRadius: 3,
            bgcolor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              bgcolor: 'primary.main',
              borderRadius: 3
            }
          }}
        />
      </Box>

      {/* Unified Badges: Materials & Assignments (Muted, not rainbow) */}
      <Stack direction="row" spacing={1}>
        <Chip
          icon={<IconBook size="12px" color="#673ab7" />}
          label={`${subject.materialsCount} Modul Ajar`}
          size="small"
          sx={{
            bgcolor: 'primary.light',
            color: 'primary.main',
            fontWeight: 600,
            fontSize: '0.68rem',
            height: '22px',
            borderRadius: '6px'
          }}
        />
        {subject.activeAssignmentCount > 0 ? (
          <Chip
            icon={<IconClipboardList size="12px" color="#d84315" />}
            label={`${subject.activeAssignmentCount} Tugas Aktif`}
            size="small"
            sx={{
              bgcolor: 'orange.light',
              color: 'orange.dark',
              fontWeight: 600,
              fontSize: '0.68rem',
              height: '22px',
              borderRadius: '6px'
            }}
          />
        ) : (
          <Chip
            label="Semua Tugas Tuntas"
            size="small"
            sx={{
              bgcolor: 'grey.100',
              color: 'grey.600',
              fontWeight: 500,
              fontSize: '0.68rem',
              height: '22px',
              borderRadius: '6px'
            }}
          />
        )}
      </Stack>
    </Card>
  );
}

SubjectCard.propTypes = {
  subject: PropTypes.object.isRequired,
  onClick: PropTypes.func
};
