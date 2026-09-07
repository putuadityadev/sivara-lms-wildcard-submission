import { useState } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Dialog from '@mui/material/Dialog';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Slide from '@mui/material/Slide';
import { forwardRef } from 'react';

// assets
import {
  IconFingerprint,
  IconCheck,
  IconClock,
  IconMapPin,
  IconX
} from '@tabler/icons-react';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// ==============================|| SIVARA STUDENT MOBILE — ATTENDANCE ACTION SHEET ||============================== //

export default function AttendanceModal({ open, onClose, schedule, onConfirmAttendance }) {
  const [attendanceType, setAttendanceType] = useState('present'); // 'present' | 'permit' | 'sick'
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!schedule) return null;

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onConfirmAttendance({
        scheduleId: schedule.id,
        status: attendanceType === 'present' ? 'attended' : 'permit',
        statusLabel: attendanceType === 'present' ? 'Hadir' : attendanceType === 'sick' ? 'Sakit' : 'Izin',
        checkInTime: '09:12 WITA',
        notes: notes
      });
      onClose();
    }, 400);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          borderRadius: { xs: '24px 24px 0 0', sm: '24px' },
          m: { xs: 0, sm: 2 },
          position: { xs: 'fixed', sm: 'relative' },
          bottom: { xs: 0, sm: 'auto' },
          maxHeight: '90vh',
          p: { xs: 2.5, sm: 3 },
          bgcolor: 'background.paper'
        }
      }}
    >
      {/* iOS Drag Handle */}
      <Box
        sx={{
          width: 36,
          height: 4,
          borderRadius: 2,
          bgcolor: 'grey.300',
          mx: 'auto',
          mb: 2,
          display: { xs: 'block', sm: 'none' }
        }}
      />

      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              bgcolor: 'primary.light',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <IconFingerprint size="22px" />
          </Box>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.05rem', color: 'grey.900' }}>
              Presensi Kehadiran Siswa
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
              Konfirmasi status kehadiran KBM hari ini
            </Typography>
          </Box>
        </Stack>

        <Button
          onClick={onClose}
          sx={{
            minWidth: 32,
            width: 32,
            height: 32,
            p: 0,
            borderRadius: '50%',
            color: 'grey.500',
            bgcolor: 'grey.100'
          }}
        >
          <IconX size="18px" />
        </Button>
      </Stack>

      {/* Class Info Box */}
      <Box
        sx={{
          p: 2,
          borderRadius: '16px',
          bgcolor: 'grey.50',
          border: '1px solid',
          borderColor: 'grey.200',
          mb: 2.5
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.95rem', mb: 0.25 }}>
          {schedule.subject}
        </Typography>
        <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.8rem', mb: 1 }}>
          Pengampu: {schedule.teacher}
        </Typography>

        <Stack direction="row" spacing={2} sx={{ pt: 1, borderTop: '1px dashed', borderColor: 'grey.200' }}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <IconClock size="14px" color="#697586" />
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.700', fontSize: '0.75rem' }}>
              {schedule.timeSlot}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <IconMapPin size="14px" color="#697586" />
            <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.75rem' }}>
              {schedule.room}
            </Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Attendance Option Radio */}
      <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.600', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', mb: 1 }}>
        Pilih Status Kehadiran
      </Typography>

      <RadioGroup
        value={attendanceType}
        onChange={(e) => setAttendanceType(e.target.value)}
        sx={{ mb: 2 }}
      >
        <Box
          onClick={() => setAttendanceType('present')}
          sx={{
            p: 1.5,
            mb: 1,
            borderRadius: '12px',
            border: '1.5px solid',
            borderColor: attendanceType === 'present' ? 'primary.main' : 'grey.200',
            bgcolor: attendanceType === 'present' ? 'primary.light' : 'background.paper',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <FormControlLabel
            value="present"
            control={<Radio size="small" />}
            label={
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                  Hadir di Ruang Kelas
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.72rem' }}>
                  Saya sudah berada di ruang pembelajaran
                </Typography>
              </Box>
            }
            sx={{ m: 0 }}
          />
          {attendanceType === 'present' && <IconCheck size="18px" color="#5e35b1" />}
        </Box>

        <Box
          onClick={() => setAttendanceType('permit')}
          sx={{
            p: 1.5,
            borderRadius: '12px',
            border: '1.5px solid',
            borderColor: attendanceType === 'permit' ? 'orange.main' : 'grey.200',
            bgcolor: attendanceType === 'permit' ? 'orange.light' : 'background.paper',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <FormControlLabel
            value="permit"
            control={<Radio size="small" />}
            label={
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                  Berhalangan (Izin / Sakit)
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.72rem' }}>
                  Melampirkan surat atau keterangan tidak hadir
                </Typography>
              </Box>
            }
            sx={{ m: 0 }}
          />
        </Box>
      </RadioGroup>

      {/* Note input if permit */}
      {attendanceType === 'permit' && (
        <TextField
          fullWidth
          size="small"
          placeholder="Tulis alasan izin atau keterangan sakit..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      )}

      {/* Action CTA */}
      <Button
        fullWidth
        variant="contained"
        color="primary"
        size="large"
        disabled={isSubmitting}
        onClick={handleSubmit}
        sx={{
          py: 1.25,
          borderRadius: '14px',
          fontWeight: 700,
          fontSize: '0.88rem',
          boxShadow: '0 4px 16px rgba(103, 58, 183, 0.3)'
        }}
      >
        {isSubmitting ? 'Memproses Presensi...' : 'Konfirmasi Kehadiran Sekarang'}
      </Button>
    </Dialog>
  );
}

AttendanceModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  schedule: PropTypes.object,
  onConfirmAttendance: PropTypes.func.isRequired
};
