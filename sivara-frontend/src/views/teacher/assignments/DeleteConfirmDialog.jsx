// ==============================|| DELETE ASSIGNMENT CONFIRMATION MODAL ||============================== //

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

export default function DeleteConfirmDialog({
  open,
  onClose,
  assignment,
  onConfirmDelete
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  if (!assignment) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Konfirmasi Hapus Tugas"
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

        <Typography variant="h4" sx={{ fontWeight: 800, color: 'grey.900', mb: 1 }}>
          Hapus Tugas Ini?
        </Typography>

        <Typography variant="body2" sx={{ color: 'grey.600', mb: 2 }}>
          Apakah Anda yakin ingin menghapus penugasan <strong>&ldquo;{assignment.title}&rdquo;</strong> dari <strong>{assignment.className}</strong>? Seluruh data pengumpulan siswa akan dihapus.
        </Typography>

        <Box sx={{ p: 1.5, mb: 3, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
          <Typography variant="caption" sx={{ color: 'grey.700', fontWeight: 600, display: 'block' }}>
            Tenggat: {assignment.deadlineFormatted || assignment.deadline || '-'} • Sesi: {assignment.sessionTitle || '-'}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} justifyContent="center">
          <Button variant="outlined" color="inherit" onClick={onClose} sx={{ fontWeight: 600 }}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<IconTrash size="16px" />}
            onClick={() => {
              onConfirmDelete(assignment);
              onClose();
            }}
            sx={{ fontWeight: 600, bgcolor: 'error.main', '&:hover': { bgcolor: 'error.dark' } }}
          >
            Ya, Hapus Tugas
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}

DeleteConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  assignment: PropTypes.object,
  onConfirmDelete: PropTypes.func.isRequired
};
