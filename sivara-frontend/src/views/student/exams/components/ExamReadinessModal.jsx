import { forwardRef } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Slide from '@mui/material/Slide';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';

// assets & icons
import { IconDeviceLaptop, IconClock, IconWifi, IconShieldCheck, IconPlayerPlay, IconX } from '@tabler/icons-react';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// ==============================|| SIVARA STUDENT — PRE-EXAM READINESS MODAL ||============================== //

export default function ExamReadinessModal({ open, onClose, exam, onConfirmStart }) {
  if (!exam) return null;

  const subjectName = exam?.subject?.name || 'Mata Pelajaran';
  const questionsCount = exam?.questions?.total || 0;
  const duration = exam?.duration_minutes || 60;
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: { xs: '20px 20px 0 0', sm: '20px' },
          m: { xs: 0, sm: 2 },
          position: { xs: 'fixed', sm: 'relative' },
          bottom: { xs: 0, sm: 'auto' },
          maxHeight: '90vh',
          p: 0,
          overflow: 'hidden'
        }
      }}
    >
      <DialogContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        {/* Top Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar
              sx={{
                width: 44,
                height: 44,
                bgcolor: 'primary.light',
                color: 'primary.main',
                borderRadius: '12px'
              }}
            >
              <IconDeviceLaptop size="24px" />
            </Avatar>
            <Box>
              <Chip
                label={subjectName}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  bgcolor: 'primary.light',
                  color: 'primary.dark',
                  mb: 0.5,
                  borderRadius: '6px'
                }}
              />
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.15rem' }}>
                {exam?.title}
              </Typography>
            </Box>
          </Stack>

          <Button size="small" onClick={onClose} sx={{ minWidth: 'auto', p: 0.5, color: 'grey.400', '&:hover': { color: 'grey.700' } }}>
            <IconX size="20px" />
          </Button>
        </Stack>

        <Divider sx={{ my: 1.5 }} />

        {/* Quick Specs Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1.5,
            p: 1.5,
            bgcolor: 'grey.50',
            borderRadius: '12px',
            mb: 2.5
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', fontSize: '0.72rem' }}>
              Durasi
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mt: 0.25 }}>
              {duration} Menit
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'center', borderLeft: '1px solid', borderRight: '1px solid', borderColor: 'grey.200' }}>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', fontSize: '0.72rem' }}>
              Jumlah Soal
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mt: 0.25 }}>
              {questionsCount > 0 ? `${questionsCount} Butir` : 'Multi-Item'}
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', fontSize: '0.72rem' }}>
              Batas KKM
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mt: 0.25 }}>
              {exam?.kkm || 75} Poin
            </Typography>
          </Box>
        </Box>

        {/* System & Readiness Checklist */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', mb: 1.25 }}>
          Panduan & Kesiapan Ujian
        </Typography>

        <Stack spacing={1.25} sx={{ mb: 3 }}>
          {/* Internet status */}
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: isOnline ? '#e8f5e9' : '#ffebee',
                color: isOnline ? '#2e7d32' : '#c62828',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <IconWifi size="16px" />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.82rem' }}>
                Koneksi Perangkat {isOnline ? 'Terhubung (Stabil)' : 'Terputus (Offline)'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                Sistem dilengkapi pencadangan otomatis (Auto-Save lokal) jika koneksi goyah.
              </Typography>
            </Box>
          </Stack>

          {/* Safe exam note */}
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: '#ede7f6',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <IconShieldCheck size="16px" />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.82rem' }}>
                Integritas & Kejujuran Akademik
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                Kerjakan dengan teliti dan jujur. Jangan me-refresh atau berganti tab sembarangan.
              </Typography>
            </Box>
          </Stack>

          {/* Time auto-submit note */}
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: '#fff3e0',
                color: '#e65100',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <IconClock size="16px" />
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.82rem' }}>
                Waktu Pengerjaan Terbatas
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                Timer akan berjalan saat lembar soal dibuka dan otomatis terkirim saat waktu habis.
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {/* Action Buttons */}
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              flex: 1,
              borderRadius: '10px',
              fontWeight: 600,
              color: 'grey.700',
              borderColor: 'grey.300',
              textTransform: 'none',
              py: 1
            }}
          >
            Batal
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={<IconPlayerPlay size="18px" />}
            onClick={() => {
              onClose();
              onConfirmStart(exam);
            }}
            sx={{
              flex: 2,
              borderRadius: '10px',
              fontWeight: 700,
              textTransform: 'none',
              py: 1,
              boxShadow: '0 4px 16px rgba(103, 58, 183, 0.32)'
            }}
          >
            Mulai Ujian Sekarang
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

ExamReadinessModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  exam: PropTypes.object,
  onConfirmStart: PropTypes.func.isRequired
};
