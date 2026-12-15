import { useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';

// assets & icons
import {
  IconChevronLeft,
  IconChevronRight,
  IconCalendarEvent,
  IconCalendarTime,
  IconX
} from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT — EXPANDABLE CALENDAR STRIP ||============================== //

export default function ExamCalendarStrip({
  currentDate = new Date(),
  selectedDateStr = null, // 'YYYY-MM-DD' or null
  onSelectDate,
  onPrevWeek,
  onNextWeek,
  onResetToday,
  examDatesMap = {} // { '2026-09-26': 2, ... }
}) {
  // Format current year and month for header in Indonesian
  const monthYearLabel = useMemo(() => {
    return new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric'
    }).format(currentDate);
  }, [currentDate]);

  // Generate 7 days centered around the currentDate's week (Monday to Sunday)
  const weekDays = useMemo(() => {
    const d = new Date(currentDate);
    const dayOfWeek = d.getDay(); // 0 is Sunday, 1 is Monday...
    const distToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const monday = new Date(d);
    monday.setDate(d.getDate() + distToMonday);

    const days = [];
    const todayStr = new Date().toISOString().split('T')[0];

    const shortDayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

    for (let i = 0; i < 7; i++) {
      const itemDate = new Date(monday);
      itemDate.setDate(monday.getDate() + i);

      const yyyy = itemDate.getFullYear();
      const mm = String(itemDate.getMonth() + 1).padStart(2, '0');
      const dd = String(itemDate.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;

      const examCount = examDatesMap[dateStr] || 0;
      const isToday = dateStr === todayStr;
      const isSelected = selectedDateStr === dateStr;

      days.push({
        dateStr,
        dayName: shortDayNames[i],
        dateNumber: dd,
        isToday,
        isSelected,
        hasExam: examCount > 0,
        examCount
      });
    }

    return days;
  }, [currentDate, selectedDateStr, examDatesMap]);

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2 },
        bgcolor: 'background.paper',
        borderRadius: '16px',
        border: '1px solid',
        borderColor: 'grey.200',
        mb: 2,
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)'
      }}
    >
      {/* Calendar Header with Navigation */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 1.5 }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              bgcolor: 'primary.light',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <IconCalendarEvent size="16px" />
          </Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              color: 'grey.900',
              textTransform: 'capitalize',
              fontSize: '0.88rem'
            }}
          >
            {monthYearLabel}
          </Typography>
        </Stack>

        {/* Navigation Controls */}
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Tooltip title="Minggu Sebelumnya">
            <IconButton
              size="small"
              onClick={onPrevWeek}
              sx={{
                border: '1px solid',
                borderColor: 'grey.200',
                borderRadius: '8px',
                p: 0.5,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              <IconChevronLeft size="16px" />
            </IconButton>
          </Tooltip>

          <Button
            size="small"
            variant="text"
            onClick={onResetToday}
            sx={{
              px: 1,
              py: 0.3,
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'primary.main',
              minWidth: 'auto',
              borderRadius: '6px',
              textTransform: 'none'
            }}
          >
            Hari Ini
          </Button>

          <Tooltip title="Minggu Berikutnya">
            <IconButton
              size="small"
              onClick={onNextWeek}
              sx={{
                border: '1px solid',
                borderColor: 'grey.200',
                borderRadius: '8px',
                p: 0.5,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              <IconChevronRight size="16px" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Week Days Strip Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: { xs: 0.5, sm: 0.75 }
        }}
      >
        {weekDays.map((day) => {
          return (
            <Box
              key={day.dateStr}
              onClick={() => onSelectDate(day.isSelected ? null : day.dateStr)}
              sx={{
                py: 1,
                px: 0.25,
                borderRadius: '12px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.16s cubic-bezier(0.4, 0, 0.2, 1)',
                bgcolor: day.isSelected
                  ? 'primary.main'
                  : day.isToday
                  ? 'rgba(103, 58, 183, 0.08)'
                  : 'grey.50',
                color: day.isSelected ? '#ffffff' : 'grey.900',
                border: '1.5px solid',
                borderColor: day.isSelected
                  ? 'primary.main'
                  : day.isToday
                  ? 'primary.main'
                  : 'transparent',
                boxShadow: day.isSelected
                  ? '0 4px 12px rgba(103, 58, 183, 0.28)'
                  : 'none',
                transform: day.isSelected ? 'translateY(-1px)' : 'none',
                userSelect: 'none',
                '&:hover': {
                  borderColor: 'primary.light',
                  bgcolor: day.isSelected ? 'primary.main' : 'rgba(103, 58, 183, 0.05)'
                },
                '&:active': {
                  transform: 'scale(0.94)'
                }
              }}
            >
              {/* Day Name */}
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  fontSize: '0.66rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  color: day.isSelected
                    ? 'rgba(255,255,255,0.85)'
                    : day.isToday
                    ? 'primary.main'
                    : 'grey.500',
                  lineHeight: 1.1,
                  mb: 0.25
                }}
              >
                {day.dayName}
              </Typography>

              {/* Date Number */}
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  lineHeight: 1.2,
                  color: day.isSelected
                    ? '#ffffff'
                    : day.isToday
                    ? 'primary.main'
                    : 'grey.900'
                }}
              >
                {day.dateNumber}
              </Typography>

              {/* Dot Indicator */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mt: 0.5,
                  height: 6
                }}
              >
                {day.hasExam ? (
                  <Box
                    sx={{
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      bgcolor: day.isSelected ? '#ffffff' : 'orange.main',
                      boxShadow: day.isSelected
                        ? 'none'
                        : '0 0 0 2px rgba(255, 107, 53, 0.25)'
                    }}
                  />
                ) : (
                  <Box sx={{ width: 4, height: 4, bgcolor: 'transparent' }} />
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Active Date Filter Chip Note */}
      {selectedDateStr && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            mt: 1.25,
            pt: 1,
            borderTop: '1px dashed',
            borderColor: 'grey.200'
          }}
        >
          <Stack direction="row" spacing={0.75} alignItems="center">
            <IconCalendarTime size="15px" color="#673ab7" />
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.74rem' }}>
              Jadwal:{' '}
              <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>
                {new Intl.DateTimeFormat('id-ID', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short'
                }).format(new Date(selectedDateStr + 'T00:00:00'))}
              </Box>
            </Typography>
          </Stack>

          <Chip
            size="small"
            label="Tampilkan Semua"
            onDelete={() => onSelectDate(null)}
            deleteIcon={<IconX size="12px" />}
            onClick={() => onSelectDate(null)}
            sx={{
              height: 22,
              fontSize: '0.68rem',
              fontWeight: 600,
              bgcolor: 'grey.100',
              cursor: 'pointer'
            }}
          />
        </Stack>
      )}
    </Box>
  );
}

ExamCalendarStrip.propTypes = {
  currentDate: PropTypes.instanceOf(Date),
  selectedDateStr: PropTypes.string,
  onSelectDate: PropTypes.func.isRequired,
  onPrevWeek: PropTypes.func.isRequired,
  onNextWeek: PropTypes.func.isRequired,
  onResetToday: PropTypes.func.isRequired,
  examDatesMap: PropTypes.object
};
