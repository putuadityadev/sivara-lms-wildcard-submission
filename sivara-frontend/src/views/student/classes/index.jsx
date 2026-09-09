import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';

// assets
import {
  IconCalendarEvent,
  IconClockPlay
} from '@tabler/icons-react';

import { AttendanceIllustration } from 'ui-component/illustrations/MetricIllustrations';
import useAuth from 'hooks/useAuth';

// student mobile components
import DaySelectorPills from '../components/DaySelectorPills';
import ClassScheduleCard from '../components/ClassScheduleCard';
import ClassDetailModal from '../components/ClassDetailModal';
import WeeklyScheduleModal from '../components/WeeklyScheduleModal';

// mock data
import {
  mockWeeklyDays,
  mockScheduleByDay
} from '../components/mockStudentData';

export default function StudentClasses() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Day & Schedule State
  const [selectedDay, setSelectedDay] = useState('senin');
  const [days] = useState(mockWeeklyDays);
  const [schedules] = useState(mockScheduleByDay);

  // Weekly Timetable Modal
  const [weeklyModalOpen, setWeeklyModalOpen] = useState(false);

  // Detail Modal
  const [detailItem, setDetailItem] = useState(null);

  const handleOpenDetail = (item) => setDetailItem(item);

  // Filter out break periods so schedule stream is pure and clean
  const currentDaySchedules = (schedules[selectedDay] || []).filter((s) => !s.isBreak);
  const selectedDayInfo = days.find((d) => d.key === selectedDay);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header with Jadwal Lengkap modal trigger */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '1.05rem', color: 'grey.900' }}>
            Jadwal Belajar
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
            {user?.className || 'Kelas 7A'} • Semester Genap 2025/2026
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          onClick={() => setWeeklyModalOpen(true)}
          startIcon={<IconCalendarEvent size="15px" />}
          sx={{
            borderRadius: '10px',
            textTransform: 'none',
            fontSize: '0.76rem',
            fontWeight: 600,
            borderColor: 'primary.200',
            color: 'primary.main',
            bgcolor: 'background.paper',
            py: 0.5,
            px: 1.25,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'primary.light'
            }
          }}
        >
          Jadwal Lengkap
        </Button>
      </Stack>

      {/* Schedule Content Stream */}
      <Stack spacing={2.5}>
        {/* A. Horizontal Day Selector Strip */}
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '0.9rem', color: 'grey.900' }}>
              Pilih Hari KBM
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
              {selectedDayInfo?.label}, {selectedDayInfo?.dateNumber} Sep 2026
            </Typography>
          </Stack>

          <DaySelectorPills
            days={days}
            activeDayKey={selectedDay}
            onSelectDay={(dayKey) => setSelectedDay(dayKey)}
          />
        </Box>

        {/* B. Class Schedule Stream */}
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 1.5 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '0.98rem', color: 'grey.900' }}>
                Jadwal Hari {selectedDayInfo?.label}
              </Typography>
              {selectedDayInfo?.isToday && (
                <Chip
                  icon={<IconClockPlay size="12px" color="#d84315" />}
                  label="Hari Ini"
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
              )}
            </Stack>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
              {currentDaySchedules.length} Mata Pelajaran
            </Typography>
          </Stack>

          {/* Empty State when no classes */}
          {currentDaySchedules.length === 0 ? (
            <Card
              elevation={0}
              sx={{
                p: 3.5,
                textAlign: 'center',
                borderRadius: '20px',
                bgcolor: 'grey.50',
                border: '1.5px dashed',
                borderColor: 'grey.300'
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1.25
                }}
              >
                <AttendanceIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />
              </Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.92rem', mb: 0.25 }}>
                Tidak Ada Jadwal KBM
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', maxWidth: 260, mx: 'auto' }}>
                Hari ini bebas kelas tatap muka reguler. Siswa dapat menggunakan waktu untuk belajar mandiri atau ekstrakurikuler.
              </Typography>
            </Card>
          ) : (
            <Stack spacing={1.5}>
              {currentDaySchedules.map((schedule) => (
                <ClassScheduleCard
                  key={schedule.id}
                  schedule={schedule}
                  onClick={() => handleOpenDetail(schedule)}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Stack>

      {/* Class Detail Bottom Sheet */}
      <ClassDetailModal
        open={Boolean(detailItem)}
        schedule={detailItem}
        onClose={() => setDetailItem(null)}
        onOpenMaterials={() => navigate('/student/materials')}
        onOpenAssignments={() => navigate('/student/assignments')}
      />

      {/* Weekly Schedule Bottom Sheet */}
      <WeeklyScheduleModal
        open={weeklyModalOpen}
        onClose={() => setWeeklyModalOpen(false)}
      />
    </Box>
  );
}
