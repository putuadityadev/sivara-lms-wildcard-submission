import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets - Tabler Icons
import {
  IconClock,
  IconFileCheck,
  IconAward,
  IconClipboardList,
  IconChevronRight
} from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT MOBILE — BEST PRACTICE ASSIGNMENT CARD ||============================== //
// Follows Google Classroom & iOS HIG mobile task card patterns:
// 1. One Card, One Concept.
// 2. Strict Typographic Restraint: ONLY the title is fontWeight 600; all metadata is 400 or 500.
// 3. Leading Icon Container: Instant visual status anchor.
// 4. Clean Scannable Layout with generous breathing room and zero text clutter.

export default function AssignmentCard({ assignment, onClick }) {
  const isPending = assignment.status === 'pending';
  const isSubmitted = assignment.status === 'submitted';
  const isGraded = assignment.status === 'graded';
  const isUrgent = assignment.isUrgent;

  // Leading Icon & Color styling based on status
  let leadingIcon = <IconClipboardList size="20px" stroke={1.6} />;
  let leadingBg = 'primary.light';
  let leadingColor = 'primary.main';

  if (isUrgent) {
    leadingIcon = <IconClock size="20px" stroke={1.6} />;
    leadingBg = 'orange.light';
    leadingColor = 'orange.dark';
  } else if (isSubmitted) {
    leadingIcon = <IconFileCheck size="20px" stroke={1.6} />;
    leadingBg = '#f3e8ff';
    leadingColor = '#7c3aed';
  } else if (isGraded) {
    leadingIcon = <IconAward size="20px" stroke={1.6} />;
    leadingBg = 'success.light';
    leadingColor = 'success.dark';
  }

  return (
    <Card
      elevation={0}
      onClick={() => onClick && onClick(assignment)}
      sx={{
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: isUrgent ? 'rgba(255, 107, 53, 0.4)' : 'grey.200',
        p: 2,
        cursor: 'pointer',
        boxShadow: isUrgent
          ? '0 2px 10px rgba(255, 107, 53, 0.06)'
          : '0 1px 4px rgba(0, 0, 0, 0.02)',
        transition: 'all 0.16s ease',
        '&:hover': {
          borderColor: isUrgent ? 'orange.main' : 'primary.main',
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 14px rgba(103, 58, 183, 0.06)'
        },
        '&:active': {
          transform: 'scale(0.99)'
        }
      }}
    >
      <Stack direction="row" spacing={1.75} alignItems="flex-start">
        {/* 1. Leading Status Anchor Icon (Consistent 42x42 Squircle) */}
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
          {/* Row 1: Subject & Points (Subtle, Muted, Normal Weight) */}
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
              {assignment.subject}
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: 'grey.500',
                fontWeight: 400,
                fontSize: '0.72rem',
                flexShrink: 0,
                ml: 1
              }}
            >
              {assignment.points} Poin
            </Typography>
          </Stack>

          {/* Row 2: Assignment Title (The ONLY bold/semibold entity name) */}
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              fontSize: '0.92rem',
              color: 'grey.900',
              lineHeight: 1.4,
              mb: 0.75,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {assignment.title}
          </Typography>

          {/* Row 3: Due Date / Grading Status (Muted, Informative, Normal Weight) */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            {isUrgent ? (
              <Typography
                variant="caption"
                sx={{
                  color: 'orange.dark',
                  fontWeight: 500,
                  fontSize: '0.74rem'
                }}
              >
                Tenggat: Besok, 23:59 WITA
              </Typography>
            ) : isSubmitted ? (
              <Typography
                variant="caption"
                sx={{
                  color: 'grey.500',
                  fontWeight: 400,
                  fontSize: '0.74rem'
                }}
              >
                Sudah dikumpulkan
              </Typography>
            ) : isGraded ? (
              <Typography
                variant="caption"
                sx={{
                  color: 'success.dark',
                  fontWeight: 500,
                  fontSize: '0.74rem'
                }}
              >
                Selesai Dinilai ({assignment.score}/{assignment.maxScore || 100})
              </Typography>
            ) : (
              <Typography
                variant="caption"
                sx={{
                  color: 'grey.500',
                  fontWeight: 400,
                  fontSize: '0.74rem'
                }}
              >
                Tenggat: {assignment.dueDate?.split('•')[0]?.trim() || assignment.dueDate}
              </Typography>
            )}

            {/* Trailing Status Badge for quick scanning */}
            {isGraded ? (
              <Chip
                label={`Nilai ${assignment.score}`}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.66rem',
                  fontWeight: 500,
                  bgcolor: 'success.light',
                  color: 'success.dark',
                  borderRadius: '5px'
                }}
              />
            ) : isSubmitted ? (
              <Chip
                label="Terkirim"
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.66rem',
                  fontWeight: 500,
                  bgcolor: '#f3e8ff',
                  color: '#7c3aed',
                  borderRadius: '5px'
                }}
              />
            ) : isUrgent ? (
              <Chip
                label="Besok"
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.66rem',
                  fontWeight: 500,
                  bgcolor: 'orange.light',
                  color: 'orange.dark',
                  borderRadius: '5px'
                }}
              />
            ) : (
              <IconChevronRight size="15px" color="#cbd5e1" />
            )}
          </Stack>
        </Box>
      </Stack>
    </Card>
  );
}

AssignmentCard.propTypes = {
  assignment: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    subject: PropTypes.string.isRequired,
    dueDate: PropTypes.string,
    isUrgent: PropTypes.bool,
    points: PropTypes.number,
    status: PropTypes.string.isRequired,
    score: PropTypes.number,
    maxScore: PropTypes.number
  }).isRequired,
  onClick: PropTypes.func
};
