import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';

// assets & icons
import { IconCalendar, IconClock, IconPlayerPlay, IconAward, IconFileText, IconUser } from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT — EXAM AGENDA CARD ||============================== //

export default function ExamAgendaCard({ exam, onSelectExam }) {
  const theme = useTheme();

  const subjectName = exam?.subject?.name || 'Mata Pelajaran';
  const teacherName = exam?.created_by?.name || exam?.teacher?.fullName || null;
  const questionsCount = exam?.questions?.total || 0;
  const mcCount = exam?.questions?.multiple_choice || 0;
  const essayCount = exam?.questions?.essay || 0;

  const displayStatus = exam?.display_status || 'upcoming';
  const sessionStatus = exam?.session?.status;
  const score = exam?.session?.score ?? exam?.session?.final_score;
  const isScorePublished = exam?.score_published;

  // Determine status configuration
  let statusConfig = {
    label: 'Tersedia',
    color: '#2e7d32',
    bg: '#e8f5e9',
    borderColor: '#c8e6c9',
    canStart: true,
    actionText: 'Mulai Ujian',
    actionVariant: 'contained',
    actionColor: 'primary'
  };

  if (displayStatus === 'ongoing' || sessionStatus === 'IN_PROGRESS') {
    statusConfig = {
      label: 'Sedang Dikerjakan',
      color: '#b78103',
      bg: '#fff8e1',
      borderColor: '#ffe082',
      canStart: true,
      actionText: 'Lanjutkan Ujian',
      actionVariant: 'contained',
      actionColor: 'warning'
    };
  } else if (displayStatus === 'upcoming') {
    statusConfig = {
      label: 'Mendatang',
      color: '#1565c0',
      bg: '#e3f2fd',
      borderColor: '#bbdefb',
      canStart: false,
      actionText: 'Belum Dimulai',
      actionVariant: 'outlined',
      actionColor: 'inherit'
    };
  } else if (displayStatus === 'completed' || sessionStatus === 'GRADED') {
    statusConfig = {
      label: isScorePublished && score !== null ? `Nilai: ${score}` : 'Selesai',
      color: '#2e7d32',
      bg: '#e8f5e9',
      borderColor: '#a5d6a7',
      canStart: false,
      actionText: isScorePublished ? 'Sudah Selesai' : 'Selesai Dinilai',
      actionVariant: 'outlined',
      actionColor: 'success'
    };
  } else if (displayStatus === 'needs_grading' || sessionStatus === 'SUBMITTED') {
    statusConfig = {
      label: 'Menunggu Koreksi',
      color: '#6a1b9a',
      bg: '#f3e5f5',
      borderColor: '#ce93d8',
      canStart: false,
      actionText: 'Terkumpul',
      actionVariant: 'outlined',
      actionColor: 'inherit'
    };
  } else if (displayStatus === 'expired') {
    statusConfig = {
      label: 'Berakhir',
      color: '#757575',
      bg: '#f5f5f5',
      borderColor: '#e0e0e0',
      canStart: false,
      actionText: 'Waktu Habis',
      actionVariant: 'outlined',
      actionColor: 'inherit'
    };
  }

  // Format date display
  const formattedDate = exam?.date
    ? new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).format(new Date(exam.date + 'T00:00:00'))
    : '-';

  const timeRange = `${exam?.start_time ? exam.start_time.slice(0, 5) : '08:00'} - ${
    exam?.end_time ? exam.end_time.slice(0, 5) : '10:00'
  } WITA`;

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: statusConfig.canStart ? 'primary.light' : 'grey.200',
        boxShadow: statusConfig.canStart ? '0 4px 16px rgba(103, 58, 183, 0.06)' : 'none',
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.05)'
        }
      }}
    >
      {/* Top Meta Header: Subject Chip & Status Pill */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
        <Chip
          label={subjectName}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: '0.72rem',
            bgcolor: 'primary.light',
            color: 'primary.dark',
            borderRadius: '6px'
          }}
        />

        <Chip
          label={statusConfig.label}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: '0.72rem',
            bgcolor: statusConfig.bg,
            color: statusConfig.color,
            border: `1px solid ${statusConfig.borderColor}`,
            borderRadius: '6px'
          }}
        />
      </Stack>

      {/* Exam Title */}
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          color: 'grey.900',
          fontSize: { xs: '1rem', sm: '1.05rem' },
          lineHeight: 1.35,
          mb: 0.75
        }}
      >
        {exam?.title}
      </Typography>

      {/* Teacher & Class Subtitle if exists */}
      {teacherName && (
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.5 }}>
          <IconUser size="14px" color={theme.palette.grey[500]} />
          <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.76rem' }}>
            Pengampu: {teacherName}
          </Typography>
        </Stack>
      )}

      {/* Schedule & Timing Info Strip */}
      <Box
        sx={{
          p: 1.25,
          bgcolor: 'grey.50',
          borderRadius: '10px',
          mb: 2
        }}
      >
        <Stack spacing={0.75}>
          {/* Date & Hours */}
          <Stack direction="row" spacing={1} alignItems="center">
            <IconCalendar size="15px" color={theme.palette.primary.main} />
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.76rem' }}>
              {formattedDate} • {timeRange}
            </Typography>
          </Stack>

          {/* Duration & Questions Count */}
          <Stack direction="row" spacing={2} alignItems="center">
            <Stack direction="row" spacing={0.75} alignItems="center">
              <IconClock size="14px" color={theme.palette.grey[600]} />
              <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.74rem' }}>
                {exam?.duration_minutes || 60} Menit
              </Typography>
            </Stack>

            <Divider orientation="vertical" flexItem sx={{ height: 12, my: 'auto' }} />

            <Stack direction="row" spacing={0.75} alignItems="center">
              <IconFileText size="14px" color={theme.palette.grey[600]} />
              <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.74rem' }}>
                {questionsCount > 0
                  ? `${questionsCount} Soal${mcCount > 0 ? ` (${mcCount} PG` : ''}${
                      essayCount > 0 ? `, ${essayCount} Esai)` : mcCount > 0 ? ')' : ''
                    }`
                  : 'Pilihan Ganda & Esai'}
              </Typography>
            </Stack>

            {exam?.kkm && (
              <>
                <Divider orientation="vertical" flexItem sx={{ height: 12, my: 'auto' }} />
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <IconAward size="14px" color={theme.palette.orange?.main || '#ff6b35'} />
                  <Typography variant="caption" sx={{ color: 'grey.700', fontWeight: 600, fontSize: '0.74rem' }}>
                    KKM: {exam.kkm}
                  </Typography>
                </Stack>
              </>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* Action Footer */}
      <Stack direction="row" spacing={1.5} alignItems="center">
        {statusConfig.canStart ? (
          <Button
            variant="contained"
            fullWidth
            startIcon={<IconPlayerPlay size="16px" />}
            onClick={() => onSelectExam(exam)}
            color={statusConfig.actionColor === 'warning' ? 'warning' : 'primary'}
            sx={{
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '0.84rem',
              py: 0.9,
              textTransform: 'none',
              boxShadow:
                statusConfig.actionColor === 'warning' ? '0 4px 14px rgba(237, 108, 2, 0.28)' : '0 4px 14px rgba(103, 58, 183, 0.28)'
            }}
          >
            {statusConfig.actionText}
          </Button>
        ) : (
          <Button
            variant={statusConfig.actionVariant}
            fullWidth
            disabled={displayStatus === 'upcoming' || displayStatus === 'expired'}
            onClick={() => onSelectExam(exam)}
            sx={{
              borderRadius: '10px',
              fontWeight: 600,
              fontSize: '0.82rem',
              py: 0.85,
              textTransform: 'none',
              borderColor: 'grey.300',
              color: 'grey.700'
            }}
          >
            {statusConfig.actionText}
          </Button>
        )}
      </Stack>
    </Card>
  );
}

ExamAgendaCard.propTypes = {
  exam: PropTypes.object.isRequired,
  onSelectExam: PropTypes.func.isRequired
};
