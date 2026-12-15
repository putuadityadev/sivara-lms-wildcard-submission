import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets
import {
  IconFileText,
  IconPresentation,
  IconPlayerPlay,
  IconChevronRight,
  IconCheck,
  IconClockPlay
} from '@tabler/icons-react';

const TYPE_ICONS = {
  pdf: IconFileText,
  slides: IconPresentation,
  video: IconPlayerPlay
};

// ==============================|| SIVARA STUDENT MOBILE — MATERIAL CARD ||============================== //

export default function MaterialCard({ material, onClick }) {
  const FormatIcon = TYPE_ICONS[material.type] || IconFileText;

  const isCompleted = material.learningStatus === 'COMPLETED' || material.isCompleted;
  const isInProgress = material.learningStatus === 'IN_PROGRESS';

  return (
    <Card
      elevation={0}
      onClick={() => onClick && onClick(material)}
      sx={{
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: isCompleted
          ? 'rgba(46, 125, 50, 0.35)'
          : isInProgress
          ? 'rgba(230, 81, 0, 0.35)'
          : 'grey.200',
        p: 2,
        cursor: 'pointer',
        boxShadow: isCompleted
          ? '0 2px 10px rgba(46, 125, 50, 0.05)'
          : isInProgress
          ? '0 2px 10px rgba(230, 81, 0, 0.05)'
          : '0 1px 4px rgba(0, 0, 0, 0.02)',
        transition: 'all 0.16s ease',
        '&:hover': {
          borderColor: 'primary.main',
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 14px rgba(103, 58, 183, 0.06)'
        },
        '&:active': {
          transform: 'scale(0.99)'
        }
      }}
    >
      <Stack direction="row" spacing={1.75} alignItems="flex-start">
        {/* 1. Leading Format Anchor Icon (42x42 Squircle) */}
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: '12px',
            bgcolor: isCompleted
              ? 'success.light'
              : isInProgress
              ? '#fff3e0'
              : 'primary.light',
            color: isCompleted
              ? 'success.dark'
              : isInProgress
              ? '#e65100'
              : 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            mt: 0.25
          }}
        >
          <FormatIcon size="20px" stroke={1.6} />
        </Box>

        {/* 2. Middle Content Column */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Row 1: Subject & Format Tag (Subtle, Muted, Normal Weight) */}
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
              {material.subject}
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
              {material.typeLabel}
            </Typography>
          </Stack>

          {/* Row 2: Title */}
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
            {material.title}
          </Typography>

          {/* Row 3: File details & Completion Badge */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography
              variant="caption"
              sx={{
                color: 'grey.500',
                fontWeight: 400,
                fontSize: '0.74rem'
              }}
            >
              {material.fileSize} {material.pages ? `• ${material.pages}` : ''}
            </Typography>

            {isCompleted ? (
              <Chip
                icon={<IconCheck size="11px" color="#2e7d32" />}
                label="Selesai"
                size="small"
                sx={{
                  height: 22,
                  fontSize: '0.67rem',
                  fontWeight: 600,
                  bgcolor: 'success.light',
                  color: 'success.dark',
                  borderRadius: '6px'
                }}
              />
            ) : isInProgress ? (
              <Chip
                icon={<IconClockPlay size="11px" color="#e65100" />}
                label="Diputar"
                size="small"
                sx={{
                  height: 22,
                  fontSize: '0.67rem',
                  fontWeight: 600,
                  bgcolor: '#fff3e0',
                  color: '#e65100',
                  borderRadius: '6px'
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

MaterialCard.propTypes = {
  material: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    subject: PropTypes.string.isRequired,
    shortCode: PropTypes.string,
    type: PropTypes.string.isRequired,
    typeLabel: PropTypes.string,
    fileSize: PropTypes.string,
    pages: PropTypes.string,
    isCompleted: PropTypes.bool,
    learningStatus: PropTypes.string
  }).isRequired,
  onClick: PropTypes.func
};
