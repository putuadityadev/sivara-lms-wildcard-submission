import PropTypes from 'prop-types';
import { forwardRef } from 'react';

// material-ui
import Dialog from '@mui/material/Dialog';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import Slide from '@mui/material/Slide';
import Alert from '@mui/material/Alert';

// assets
import {
  IconX,
  IconClock,
  IconMapPin,
  IconBook,
  IconClipboardList,
  IconMessageCircle,
  IconChevronRight
} from '@tabler/icons-react';

import { getSubjectIllustration } from 'ui-component/illustrations/SubjectIllustrations';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// ==============================|| SIVARA STUDENT MOBILE — FULL-WIDTH CLASS DETAIL BOTTOM SHEET ||============================== //

export default function ClassDetailModal({ open, onClose, schedule, onOpenMaterials, onOpenAssignments }) {
  if (!schedule) return null;

  const isActive = schedule.status === 'active';
  const isAttended = schedule.status === 'attended';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      fullWidth
      maxWidth={false}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: { xs: '100%', sm: 480, md: 520 },
          m: 0,
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          borderRadius: '24px 24px 0 0',
          maxHeight: '85vh',
          p: 0,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.18)'
        }
      }}
    >
      {/* 1. Header with Animated Subject Illustration Banner */}
      <Box sx={{ position: 'relative', width: '100%', height: 110, overflow: 'hidden' }}>
        {getSubjectIllustration(schedule.subject, 110)}

        {/* iOS Drag Handle */}
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 38,
            height: 4,
            borderRadius: 2,
            bgcolor: 'rgba(255, 255, 255, 0.85)',
            zIndex: 10
          }}
        />

        {/* Floating Close Button Top Right */}
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            position: 'absolute',
            top: 10,
            right: 12,
            zIndex: 10,
            bgcolor: 'rgba(0, 0, 0, 0.35)',
            color: '#ffffff',
            backdropFilter: 'blur(8px)',
            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.55)' }
          }}
        >
          <IconX size="18px" />
        </IconButton>

        {/* Status Chip on Illustration Cover */}
        <Box sx={{ position: 'absolute', bottom: 10, left: 16, zIndex: 10 }}>
          {isActive ? (
            <Chip
              label="● Sedang Berlangsung"
              size="small"
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.94)',
                backdropFilter: 'blur(8px)',
                color: '#c2410c',
                fontWeight: 700,
                fontSize: '0.68rem',
                height: '24px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
              }}
            />
          ) : isAttended ? (
            <Chip
              label="✓ Selesai KBM"
              size="small"
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.94)',
                backdropFilter: 'blur(8px)',
                color: '#15803d',
                fontWeight: 700,
                fontSize: '0.68rem',
                height: '24px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
              }}
            />
          ) : (
            <Chip
              label="Jadwal Nanti"
              size="small"
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(8px)',
                color: 'grey.800',
                fontWeight: 600,
                fontSize: '0.68rem',
                height: '24px',
                borderRadius: '8px'
              }}
            />
          )}
        </Box>
      </Box>

      {/* 2. Scrollable Modal Content */}
      <Box
        sx={{
          p: 2.5,
          maxHeight: 'calc(85vh - 110px)',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {/* Subject Title & Hierarchy */}
        <Typography
          variant="h2"
          sx={{
            fontWeight: 700,
            color: 'grey.900',
            fontSize: '1.25rem',
            lineHeight: 1.3
          }}
        >
          {schedule.subject}
        </Typography>
        <Typography variant="body2" sx={{ color: 'grey.500', mt: 0.35, fontSize: '0.8rem', fontWeight: 500 }}>
          {schedule.className || 'Kelas 7-A'} • {schedule.period || 'Jam Pelajaran Reguler'}
        </Typography>

        {schedule.hasConflict && (
          <Alert severity="error" sx={{ my: 1.5, borderRadius: '12px' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.82rem' }}>
              Jadwal Bertabrakan (Konflik Jam KBM)
            </Typography>
            <Typography variant="caption" sx={{ fontSize: '0.74rem', display: 'block' }}>
              Mata pelajaran ini memiliki jadwal yang bentrok dengan: <strong>{schedule.conflictWith ? schedule.conflictWith.join(', ') : 'mapel lain'}</strong>. Silakan hubungi bagian kurikulum atau wali kelas.
            </Typography>
          </Alert>
        )}

        {/* Rich Topic / Materi Card */}
        <Box
          sx={{
            bgcolor: 'primary.light',
            borderLeft: '4px solid',
            borderColor: 'primary.main',
            p: 1.75,
            borderRadius: '12px',
            my: 2
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: 'primary.dark',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              fontSize: '0.68rem',
              display: 'block'
            }}
          >
            Materi / Topik Pelajaran
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 600, color: 'grey.900', mt: 0.35, fontSize: '0.9rem', lineHeight: 1.4 }}>
            {schedule.topic || 'Modul Pembelajaran & Ketercapaian Kompetensi'}
          </Typography>
        </Box>

        {/* 2-Column Details Matrix: Waktu & Ruang */}
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          <Grid size={{ xs: 6 }}>
            <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'grey.50', border: '1px solid', borderColor: 'grey.200' }}>
              <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mb: 0.5 }}>
                <IconClock size="15px" color="#673ab7" />
                <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600, fontSize: '0.72rem' }}>
                  Waktu KBM
                </Typography>
              </Stack>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.84rem' }}>
                {schedule.timeSlot}
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'grey.50', border: '1px solid', borderColor: 'grey.200' }}>
              <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mb: 0.5 }}>
                <IconMapPin size="15px" color="#673ab7" />
                <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600, fontSize: '0.72rem' }}>
                  Ruang Kelas
                </Typography>
              </Stack>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.84rem' }}>
                {schedule.room}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Teacher Profile Card */}
        <Box
          sx={{
            p: 1.75,
            borderRadius: '14px',
            bgcolor: 'grey.50',
            border: '1px solid',
            borderColor: 'grey.200',
            mb: 2.5
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar
              sx={{
                width: 42,
                height: 42,
                bgcolor: 'primary.main',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.95rem',
                boxShadow: '0 2px 8px rgba(103, 58, 183, 0.22)'
              }}
            >
              {schedule.teacherAvatar || 'G'}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.9rem' }}>
                {schedule.teacher}
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                Guru Pengampu Mata Pelajaran
              </Typography>
            </Box>
          </Stack>
        </Box>

        {/* Activity & Action Shortcuts */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.800', fontSize: '0.84rem', mb: 1.25 }}>
          Aktivitas & Modul Kelas
        </Typography>

        <Stack spacing={1.25} sx={{ pb: 2 }}>
          <Card
            elevation={0}
            onClick={() => {
              onClose();
              onOpenMaterials && onOpenMaterials(schedule);
            }}
            sx={{
              p: 1.5,
              borderRadius: '14px',
              border: '1px solid',
              borderColor: 'grey.200',
              cursor: 'pointer',
              transition: 'all 0.16s ease',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'grey.50' },
              '&:active': { transform: 'scale(0.98)' }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '10px',
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconBook size="20px" />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem' }}>
                    Modul & Bahan Ajar PDF
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                    Unduh materi modul dan slide belajar
                  </Typography>
                </Box>
              </Stack>
              <IconChevronRight size="18px" color="#9e9e9e" />
            </Stack>
          </Card>

          <Card
            elevation={0}
            onClick={() => {
              onClose();
              onOpenAssignments && onOpenAssignments(schedule);
            }}
            sx={{
              p: 1.5,
              borderRadius: '14px',
              border: '1px solid',
              borderColor: 'grey.200',
              cursor: 'pointer',
              transition: 'all 0.16s ease',
              '&:hover': { borderColor: 'orange.main', bgcolor: 'grey.50' },
              '&:active': { transform: 'scale(0.98)' }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '10px',
                    bgcolor: 'orange.light',
                    color: 'orange.dark',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconClipboardList size="20px" />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem' }}>
                    Tugas & Lembar Kerja Siswa
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                    Lihat penugasan aktif dan tenggat waktu
                  </Typography>
                </Box>
              </Stack>
              <IconChevronRight size="18px" color="#9e9e9e" />
            </Stack>
          </Card>

          <Card
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: '14px',
              border: '1px solid',
              borderColor: 'grey.200',
              cursor: 'pointer',
              transition: 'all 0.16s ease',
              '&:hover': { borderColor: 'grey.400', bgcolor: 'grey.50' },
              '&:active': { transform: 'scale(0.98)' }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '10px',
                    bgcolor: 'grey.100',
                    color: 'grey.700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconMessageCircle size="20px" />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem' }}>
                    Tanya Guru Pengampu
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                    Kirim pesan pertanyaan materi ke guru
                  </Typography>
                </Box>
              </Stack>
              <IconChevronRight size="18px" color="#9e9e9e" />
            </Stack>
          </Card>
        </Stack>
      </Box>
    </Dialog>
  );
}

ClassDetailModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  schedule: PropTypes.object,
  onOpenMaterials: PropTypes.func,
  onOpenAssignments: PropTypes.func
};
