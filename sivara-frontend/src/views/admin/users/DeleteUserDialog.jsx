// ==============================|| DELETE USER CONFIRMATION DIALOG ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';

// assets & icons
import { IconAlertTriangle, IconTrash } from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';

export default function DeleteUserDialog({
  open,
  onClose,
  user,
  userType = 'student',
  onConfirmDelete
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  if (!user) return null;

  const roleLabel =
    userType === 'student'
      ? 'Siswa'
      : userType === 'teacher'
        ? 'Guru'
        : userType === 'principal'
          ? 'Kepala Sekolah'
          : 'Tenaga Kependidikan';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Hapus Akun ${roleLabel}`}
      maxWidth="xs"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1, textAlign: 'center' }}>
        <Avatar
          sx={{
            bgcolor: 'error.light',
            color: 'error.main',
            width: 56,
            height: 56,
            mx: 'auto',
            mb: 2,
            borderRadius: '16px'
          }}
        >
          <IconAlertTriangle size="28px" />
        </Avatar>

        <Typography variant="h4" sx={{ fontWeight: 600, color: 'grey.900', mb: 1 }}>
          Hapus Data {user.name}?
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
          {userType === 'student' &&
            'Tindakan ini akan menghapus akun siswa serta melepaskan seluruh riwayat presensi, catatan nilai, dan penugasan rombel yang terkait.'}
          {userType === 'teacher' &&
            'Tindakan ini akan menghapus akun pengajar. Alokasi kelas dan jadwal KBM yang diampu oleh guru ini akan menjadi kosong dan perlu di-plotting ulang.'}
          {userType === 'staff' &&
            'Tindakan ini akan mencabut seluruh hak akses administrasi sistem dan menghapus akun staf ini secara permanen.'}
        </Typography>

        <Box
          sx={{
            p: 1.5,
            mb: 3,
            bgcolor: 'grey.50',
            borderRadius: '8px',
            border: `1px solid ${theme.palette.grey[200]}`,
            textAlign: 'left'
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            ID Akun: <strong>{user.id}</strong>
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            Email SSO: <strong>{user.email}</strong>
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} justifyContent="center">
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: '8px',
              minHeight: '40px',
              px: 2.5,
              borderColor: theme.palette.grey[300],
              color: 'text.primary'
            }}
          >
            Batal
          </Button>

          <Button
            variant="contained"
            color="error"
            startIcon={<IconTrash size="18px" />}
            onClick={() => {
              onConfirmDelete(user);
              onClose();
            }}
            sx={{
              borderRadius: '8px',
              minHeight: '40px',
              px: 3,
              fontWeight: 600
            }}
          >
            Ya, Hapus Pengguna
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}

DeleteUserDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  user: PropTypes.object,
  userType: PropTypes.oneOf(['student', 'teacher', 'staff', 'principal']),
  onConfirmDelete: PropTypes.func.isRequired
};
