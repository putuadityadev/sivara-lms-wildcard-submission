import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

// ==============================|| SIVARA STUDENT MOBILE — DAY SELECTOR PILLS ||============================== //

export default function DaySelectorPills({ days = [], activeDayKey, onSelectDay }) {
  return (
    <Box
      sx={{
        overflowX: 'auto',
        pb: 1,
        pt: 0.5,
        px: 0.25,
        '&::-webkit-scrollbar': { display: 'none' },
        scrollbarWidth: 'none'
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ minWidth: 'max-content' }}>
        {days.map((day) => {
          const isActive = day.key === activeDayKey;

          return (
            <Box
              key={day.key}
              onClick={() => onSelectDay(day.key)}
              sx={{
                width: 58,
                py: 1.2,
                px: 0.5,
                borderRadius: '16px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                bgcolor: isActive ? 'primary.main' : 'background.paper',
                color: isActive ? '#ffffff' : 'grey.800',
                border: '1.5px solid',
                borderColor: isActive ? 'primary.main' : day.isToday ? 'primary.light' : 'grey.200',
                boxShadow: isActive ? '0 4px 12px rgba(103, 58, 183, 0.28)' : 'none',
                transform: isActive ? 'translateY(-2px)' : 'none',
                '&:hover': {
                  borderColor: isActive ? 'primary.main' : 'primary.light',
                  bgcolor: isActive ? 'primary.main' : 'grey.50'
                },
                '&:active': {
                  transform: 'scale(0.96)'
                }
              }}
            >
              {/* Day Name */}
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isActive ? 'rgba(255,255,255,0.85)' : day.isToday ? 'primary.main' : 'grey.500',
                  lineHeight: 1.2
                }}
              >
                {day.shortLabel}
              </Typography>

              {/* Date Number */}
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  lineHeight: 1.3,
                  mt: 0.2,
                  color: isActive ? '#ffffff' : day.isToday ? 'primary.main' : 'grey.900'
                }}
              >
                {day.dateNumber}
              </Typography>

              {/* Dot indicator */}
              <Box
                sx={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  mx: 'auto',
                  mt: 0.6,
                  bgcolor: isActive
                    ? '#ffffff'
                    : day.isToday
                      ? 'orange.main'
                      : day.hasClass
                        ? 'success.main'
                        : 'transparent'
                }}
              />
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}

DaySelectorPills.propTypes = {
  days: PropTypes.array.isRequired,
  activeDayKey: PropTypes.string.isRequired,
  onSelectDay: PropTypes.func.isRequired
};
