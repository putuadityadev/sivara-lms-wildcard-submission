// ==============================|| SIVARA LMS — STUDENT DASHBOARD (MOBILE FIRST HOME) ||============================== //

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';

// assets
import {
  IconClock,
  IconMapPin,
  IconChevronRight
} from '@tabler/icons-react';

// Sivara bespoke SVG illustrations
import {
  AttendanceIllustration,
  TaskIllustration,
  BookIllustration,
  GradeIllustration,
  StudentIllustration
} from 'ui-component/illustrations/MetricIllustrations';

import useAuth from 'hooks/useAuth';
import { mockScheduleByDay } from '../components/mockStudentData';
import ClassScheduleCard from '../components/ClassScheduleCard';
import ClassDetailModal from '../components/ClassDetailModal';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [detailItem, setDetailItem] = useState(null);

  const todaySchedules = mockScheduleByDay.senin || [];
  // Find currently active live session
  const activeClass = todaySchedules.find((s) => s.status === 'active');

  const quickMenus = [
    {
      label: 'Jadwal KBM',
      desc: '4 Sesi Hari Ini',
      illustration: <AttendanceIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/classes'
    },
    {
      label: 'Tugas Saya',
      desc: '2 Perlu Dikerjakan',
      illustration: <TaskIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/assignments',
      badge: '2 Tugas'
    },
    {
      label: 'Materi Belajar',
      desc: '8 Modul Pelajaran',
      illustration: <BookIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/materials'
    },
    {
      label: 'Nilai & Rapor',
      desc: 'Rapor Semester Ganjil',
      illustration: <GradeIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/grades'
    }
  ];

  return (
    <Stack spacing={2.5}>
      {/* 1. Greeting Banner (Clean, without academic year clutter) */}
      <Box sx={{ px: 0.5 }}>
        <Typography variant="h2" sx={{ fontWeight: 700, fontSize: '1.35rem', color: 'grey.900' }}>
          Hai, {user?.name?.split(' ')[0] || 'Budi'}! 👋
        </Typography>
        <Typography variant="body2" sx={{ color: 'grey.600', mt: 0.25, fontSize: '0.82rem' }}>
          Kelas 7-A • SMP Negeri 1 Nusantara
        </Typography>
      </Box>

      {/* 2. Live Active KBM Hero Card or Friendly Empty State */}
      {activeClass ? (
        <Card
          elevation={0}
          sx={{
            p: 2.25,
            borderRadius: '20px',
            bgcolor: 'primary.main', // Deep Purple brand
            color: '#ffffff',
            boxShadow: '0 8px 24px rgba(103, 58, 183, 0.22)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Subtle background decoration */}
          <Box
            sx={{
              position: 'absolute',
              right: -15,
              bottom: -15,
              width: 110,
              height: 110,
              borderRadius: '50%',
              bgcolor: 'rgba(255, 255, 255, 0.08)',
              pointerEvents: 'none'
            }}
          />

          {/* Top Row: Sedang Berlangsung Pill (Dedicated row, not forced horizontally against time) */}
          <Box sx={{ mb: 1.5 }}>
            <Chip
              label="● Sedang Berlangsung"
              size="small"
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.68rem',
                height: '22px',
                borderRadius: '6px'
              }}
            />
          </Box>

          {/* Subject & Topic */}
          <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.2rem', color: '#ffffff', mb: 0.5, lineHeight: 1.3 }}>
            {activeClass.subject}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'rgba(255, 255, 255, 0.88)',
              fontSize: '0.82rem',
              mb: 1.75,
              lineHeight: 1.4
            }}
          >
            Materi: {activeClass.topic}
          </Typography>

          {/* Time & Room (Clean vertical/stacked metadata, completely unhurried) */}
          <Stack spacing={0.6} sx={{ mb: 2 }}>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <IconClock size="14px" color="rgba(255,255,255,0.85)" />
              <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 600, fontSize: '0.78rem' }}>
                {activeClass.timeSlot}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={0.75} alignItems="center">
              <IconMapPin size="14px" color="rgba(255,255,255,0.75)" />
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.76rem' }}>
                {activeClass.room} • {activeClass.teacher}
              </Typography>
            </Stack>
          </Stack>

          {/* Action Button: Minimalist, cleanly proportioned, never colliding */}
          <Box>
            <Button
              variant="contained"
              size="small"
              endIcon={<IconChevronRight size="14px" />}
              onClick={() => navigate('/student/classes')}
              sx={{
                bgcolor: '#ffffff',
                color: 'primary.main',
                fontWeight: 700,
                fontSize: '0.76rem',
                borderRadius: '8px',
                px: 2,
                py: 0.65,
                textTransform: 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                '&:hover': {
                  bgcolor: 'grey.100'
                },
                '&:active': {
                  transform: 'scale(0.97)'
                }
              }}
            >
              Lihat Kelas
            </Button>
          </Box>
        </Card>
      ) : (
        /* Empty State when no live class */
        <Card
          elevation={0}
          sx={{
            p: 2.25,
            borderRadius: '20px',
            bgcolor: 'grey.50',
            border: '1.5px dashed',
            borderColor: 'grey.300',
            textAlign: 'center'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1
            }}
          >
            <StudentIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />
          </Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.88rem' }}>
            Tidak Ada Sesi KBM Sedang Berlangsung
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
            Semua kelas aktif saat ini sedang jeda atau telah selesai.
          </Typography>
        </Card>
      )}

      {/* 3. Quick Action Menu Grid (2x2) with Sivara Bespoke Illustrations */}
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '0.92rem', color: 'grey.900', px: 0.5, mb: 1.25 }}>
          Menu Pembelajaran Siswa
        </Typography>

        <Grid container spacing={1.5}>
          {quickMenus.map((menu, idx) => (
            <Grid key={idx} size={{ xs: 6 }}>
              <Card
                elevation={0}
                onClick={() => navigate(menu.path)}
                sx={{
                  p: 1.75,
                  height: '100%',
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: 'grey.200',
                  cursor: 'pointer',
                  bgcolor: 'background.paper',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: 135,
                  position: 'relative',
                  transition: 'all 0.18s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: '0 4px 16px rgba(103, 58, 183, 0.08)',
                    transform: 'translateY(-2px)'
                  },
                  '&:active': {
                    transform: 'scale(0.97)'
                  }
                }}
              >
                {/* Top: Illustration & Badge */}
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                  <Box sx={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {menu.illustration}
                  </Box>
                  {menu.badge && (
                    <Chip
                      label={menu.badge}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        bgcolor: 'orange.light',
                        color: 'orange.dark',
                        borderRadius: '6px'
                      }}
                    />
                  )}
                </Stack>

                {/* Bottom: Label & Muted Desc */}
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem', lineHeight: 1.3 }}>
                    {menu.label}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem', display: 'block', mt: 0.25 }}>
                    {menu.desc}
                  </Typography>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* 4. Today's Class Schedule Preview (Clean, no student self-attendance button) */}
      <Box>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 1.25 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.92rem', color: 'grey.900' }}>
            Jadwal Hari Ini (Senin)
          </Typography>
          <Button
            size="small"
            variant="text"
            endIcon={<IconChevronRight size="14px" />}
            onClick={() => navigate('/student/classes')}
            sx={{ fontWeight: 700, fontSize: '0.75rem', p: 0 }}
          >
            Lihat Semua
          </Button>
        </Stack>

        <Stack spacing={1.5}>
          {todaySchedules.map((item) => (
            <ClassScheduleCard
              key={item.id}
              schedule={item}
              onClick={(sched) => setDetailItem(sched)}
            />
          ))}
        </Stack>
      </Box>

      {/* Class Detail Modal */}
      <ClassDetailModal
        open={Boolean(detailItem)}
        schedule={detailItem}
        onClose={() => setDetailItem(null)}
        onOpenMaterials={() => navigate('/student/materials')}
        onOpenAssignments={() => navigate('/student/assignments')}
      />
    </Stack>
  );
}
