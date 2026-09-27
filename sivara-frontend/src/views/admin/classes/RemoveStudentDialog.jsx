// ==============================|| SIVARA LMS — REMOVE STUDENT FROM CLASS DIALOG ||============================== //

import { useState } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Avatar from '@mui/material/Avatar';

// icons
import { IconAlertTriangle, IconUserMinus } from '@tabler/icons-react';

// project imports
import { deleteClassEnrollmentApi } from 'api/adminAcademic';
import useConfig from 'hooks/useConfig';

export default function RemoveStudentDialog({
  open,
  onClose,
  student,
  className,
  onSuccess
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleConfirm = async () => {
    if (!student?.id) return;
    setIsDeleting(true);
    setErrorMsg('');

    try {
      await deleteClassEnrollmentApi(student.id);
      onSuccess(student.name);
      onClose();
    } catch (err) {
      console.error('Error removing student from class:', err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Gagal mengeluarkan siswa dari rombel.';
      setErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isDeleting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: 'blur(4px)',
            backgroundColor: 'rgba(18, 25, 38, 0.4)'
          }
        }
      }}
      PaperProps={{
        sx: {
          borderRadius: `${borderRadius}px`,
          p: 1
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar
            sx={{
              bgcolor: 'error.lighter',
              color: 'error.main',
              width: 40,
              height: 40
            }}
          >
            <IconAlertTriangle size="22px" />
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, color: 'grey.900' }}>
              Keluarkan Siswa
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500' }}>
              Konfirmasi pembatalan keanggotaan rombel
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ py: 1.5 }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Typography variant="body2" sx={{ color: 'grey.800', mb: 2 }}>
          Apakah Anda yakin ingin mengeluarkan siswa berikut dari rombel <strong>{className}</strong>?
        </Typography>

        <Box
          sx={{
            p: 2,
            bgcolor: 'grey.50',
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`,
            mb: 2
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {student?.name || '-'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
            No. Absen: <strong>{student?.studentNumber || '-'}</strong> • NIS: <strong>{student?.nis || '-'}</strong>
          </Typography>
          {student?.email && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Email: {student.email}
            </Typography>
          )}
        </Box>

        <Alert severity="info" sx={{ '& .MuiAlert-message': { fontSize: '0.8125rem' } }}>
          <strong>Catatan:</strong> Tindakan ini hanya membatalkan keanggotaan siswa dari rombel ini. Akun login, data profil, dan histori akademik siswa tetap tersimpan aman di direktori sekolah.
        </Alert>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, pt: 1 }}>
        <Button
          variant="outlined"
          color="inherit"
          onClick={onClose}
          disabled={isDeleting}
          sx={{ borderRadius: '8px', color: 'grey.700', borderColor: 'grey.300' }}
        >
          Batal
        </Button>

        <Button
          variant="contained"
          color="error"
          onClick={handleConfirm}
          disabled={isDeleting}
          startIcon={
            isDeleting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <IconUserMinus size="18px" />
            )
          }
          sx={{
            borderRadius: '8px',
            minWidth: 140,
            boxShadow: 'none',
            fontWeight: 500
          }}
        >
          {isDeleting ? 'Mengeluarkan...' : 'Keluarkan Siswa'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

RemoveStudentDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  student: PropTypes.object,
  className: PropTypes.string,
  onSuccess: PropTypes.func.isRequired
};
