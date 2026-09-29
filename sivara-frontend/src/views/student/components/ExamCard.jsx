import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';

// assets - Tabler Icons
import {
  IconFileCheck,
  IconClockPlay,
  IconAward,
  IconClock,
  IconCalendar,
  IconLock,
  IconPlayerPlay,
  IconCheck
} from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT MOBILE — EXAM CARD ||============================== //
// Follows Sivara LMS Student Mobile Design Guidelines:
// 1. One Card, One Concept.
// 2. Strict Typographic Restraint: ONLY the title is fontWeight 600; metadata is 400 or 500.
// 3. Leading 42x42 Squircle Icon: Instant visual status anchor.
// 4. Clean Scannable Layout with generous breathing room and zero text clutter.

function formatIndoDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

export default function ExamCard({ exam, onStartExam }) {
  const subjectName = exam?.subject?.name || 'Mata Pelajaran';

  const sessionStatus = exam?.session?.status?.toLowerCase();
  const displayStatus = exam?.display_status?.toLowerCase();

  const isOngoing =
    displayStatus === 'ongoing' ||
    sessionStatus === 'ongoing' ||
    sessionStatus === 'in_progress';

  const isNeedsGrading =
    displayStatus === 'needs_grading' ||
    sessionStatus === 'needs_grading';

  const isCompleted =
    displayStatus === 'completed' ||
    displayStatus === 'completed_hidden' ||
    sessionStatus === 'completed';

  const isSubmitted =
    isNeedsGrading ||
    isCompleted ||
    displayStatus === 'submitted' ||
    displayStatus === 'graded' ||
    displayStatus === 'late_submitted' ||
    sessionStatus === 'submitted' ||
    sessionStatus === 'graded';

  const isExpired = displayStatus === 'expired' || displayStatus === 'missed';
  const isUpcoming = displayStatus === 'upcoming';

  const isScorePublished = exam?.score_published;
  const score = exam?.session?.final_score ?? exam?.session?.score;

  // Status-specific visual and button configuration
  let leadingIcon = <IconFileCheck size="20px" stroke={1.6} />;
  let leadingBg = 'primary.light';
  let leadingColor = 'primary.main';

  let statusLabel = 'Tersedia';
  let statusBg = '#e8f5e9';
  let statusColor = '#2e7d32';

  let btnText = 'Mulai Kerjakan';
  let btnIcon = <IconPlayerPlay size="16px" />;
  let btnBg = 'primary.main';
  let btnHoverBg = 'primary.dark';
  let btnColor = '#ffffff';
  let isDisabled = false;

  if (isSubmitted) {
    leadingIcon = <IconAward size="20px" stroke={1.6} />;
    leadingBg = isNeedsGrading ? '#fff8e1' : 'success.light';
    leadingColor = isNeedsGrading ? '#b78103' : 'success.dark';

    if (isNeedsGrading) {
      statusLabel = 'Menunggu Koreksi Guru';
      statusBg = '#fff8e1';
      statusColor = '#b78103';
      btnText = 'Sudah Dikumpulkan';
    } else if (isScorePublished && score !== null && score !== undefined) {
      statusLabel = `Nilai: ${score}`;
      statusBg = '#e8f5e9';
      statusColor = '#2e7d32';
      btnText = 'Sudah Dinilai';
    } else {
      statusLabel = 'Selesai';
      statusBg = '#e3f2fd';
      statusColor = '#1565c0';
      btnText = 'Sudah Dikumpulkan';
    }

    btnIcon = <IconCheck size="16px" />;
    btnBg = 'grey.100';
    btnHoverBg = 'grey.100';
    btnColor = 'grey.500';
    isDisabled = true;
  } else if (isOngoing) {
    leadingIcon = <IconClockPlay size="20px" stroke={1.6} />;
    leadingBg = '#fff3e0';
    leadingColor = '#e65100';

    statusLabel = 'Sedang Berjalan';
    statusBg = '#fff8e1';
    statusColor = '#b78103';

    btnText = 'Lanjutkan Ujian';
    btnIcon = <IconPlayerPlay size="16px" />;
    btnBg = '#f57c00';
    btnHoverBg = '#e65100';
    btnColor = '#ffffff';
    isDisabled = false;
  } else if (isExpired) {
    leadingIcon = <IconClock size="20px" stroke={1.6} />;
    leadingBg = 'grey.100';
    leadingColor = 'grey.500';

    statusLabel = 'Waktu Habis';
    statusBg = 'grey.100';
    statusColor = 'text.secondary';

    btnText = 'Ujian Berakhir';
    btnIcon = <IconClock size="16px" />;
    btnBg = 'grey.100';
    btnHoverBg = 'grey.100';
    btnColor = 'grey.400';
    isDisabled = true;
  } else if (isUpcoming) {
    leadingIcon = <IconCalendar size="20px" stroke={1.6} />;
    leadingBg = '#e3f2fd';
    leadingColor = '#1565c0';

    statusLabel = 'Mendatang';
    statusBg = '#e3f2fd';
    statusColor = '#1565c0';

    btnText = 'Belum Dimulai';
    btnIcon = <IconCalendar size="16px" />;
    btnBg = 'grey.100';
    btnHoverBg = 'grey.100';
    btnColor = 'grey.400';
    isDisabled = true;
  }

  // Format time text
  const timeText =
    exam?.start_time && exam?.end_time
      ? `${exam.start_time.slice(0, 5)} - ${exam.end_time.slice(0, 5)} WITA`
      : '';

  const formattedDate = exam?.date ? formatIndoDate(exam.date) : '';

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: isOngoing
          ? 'rgba(245, 124, 0, 0.4)'
          : isSubmitted
          ? 'rgba(46, 125, 50, 0.25)'
          : 'grey.200',
        p: 2,
        boxShadow: isOngoing
          ? '0 2px 10px rgba(245, 124, 0, 0.06)'
          : '0 1px 4px rgba(0, 0, 0, 0.02)',
        transition: 'all 0.16s ease',
        '&:hover': {
          borderColor: isOngoing ? '#f57c00' : 'primary.main',
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 14px rgba(103, 58, 183, 0.06)'
        }
      }}
    >
      <Stack spacing={1.75}>
        {/* Upper Content: Squircle Status Icon + Details */}
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          {/* 1. Leading Squircle Status Icon (42x42) */}
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '12px',
              bgcolor: leadingBg,
              color: leadingColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              mt: 0.25
            }}
          >
            {leadingIcon}
          </Box>

          {/* 2. Middle Content Column */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {/* Row 1: Subject Name + Trailing Status Chip */}
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.35 }}>
              <Typography
                variant="caption"
                sx={{
                  color: 'grey.500',
                  fontWeight: 500,
                  fontSize: '0.72rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {subjectName}
              </Typography>

              <Chip
                label={statusLabel}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.66rem',
                  fontWeight: 600,
                  bgcolor: statusBg,
                  color: statusColor,
                  borderRadius: '5px'
                }}
              />
            </Stack>

            {/* Row 2: Exam Title */}
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                fontSize: '0.92rem',
                color: 'grey.900',
                lineHeight: 1.4,
                mb: 0.5,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {exam?.title}
            </Typography>

            {/* Row 3: Metadata (Date, Duration, Token requirement) */}
            <Stack direction="row" flexWrap="wrap" gap={1.25} alignItems="center" sx={{ mt: 0.5 }}>
              {formattedDate && (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <IconCalendar size="13px" color="#9e9e9e" />
                  <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                    {formattedDate} {timeText ? `• ${timeText}` : ''}
                  </Typography>
                </Stack>
              )}

              <Stack direction="row" spacing={0.5} alignItems="center">
                <IconClock size="13px" color="#9e9e9e" />
                <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                  {exam?.duration_minutes || 30} mnt
                </Typography>
              </Stack>

              {exam?.has_token && !isSubmitted && !isOngoing && (
                <Stack direction="row" spacing={0.4} alignItems="center">
                  <IconLock size="12px" color="#ed6c02" />
                  <Typography variant="caption" sx={{ color: 'warning.dark', fontWeight: 600, fontSize: '0.7rem' }}>
                    Perlu Token
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Box>
        </Stack>

        {/* Bottom Action Button */}
        <Button
          variant="contained"
          fullWidth
          disabled={isDisabled}
          startIcon={btnIcon}
          onClick={() => onStartExam && onStartExam(exam)}
          sx={{
            borderRadius: '10px',
            fontWeight: 600,
            fontSize: '0.82rem',
            py: 0.85,
            textTransform: 'none',
            boxShadow: 'none',
            bgcolor: btnBg,
            color: btnColor,
            '&:hover': {
              bgcolor: btnHoverBg,
              boxShadow: 'none'
            },
            '&.Mui-disabled': {
              bgcolor: 'grey.100',
              color: 'grey.400'
            }
          }}
        >
          {btnText}
        </Button>
      </Stack>
    </Card>
  );
}

ExamCard.propTypes = {
  exam: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    date: PropTypes.string,
    start_time: PropTypes.string,
    end_time: PropTypes.string,
    duration_minutes: PropTypes.number,
    has_token: PropTypes.bool,
    display_status: PropTypes.string,
    score_published: PropTypes.bool,
    subject: PropTypes.shape({
      name: PropTypes.string,
      code: PropTypes.string
    }),
    session: PropTypes.shape({
      status: PropTypes.string,
      score: PropTypes.number,
      final_score: PropTypes.number
    })
  }).isRequired,
  onStartExam: PropTypes.func.isRequired
};
