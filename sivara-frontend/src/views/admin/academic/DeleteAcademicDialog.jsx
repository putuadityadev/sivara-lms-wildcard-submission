// ==============================|| DELETE ACADEMIC ITEM DIALOG ||============================== //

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

export default function DeleteAcademicDialog({
  open,
  onClose,
  item,
  type = 'class', // 'class' | 'subject' | 'plotting'
  onConfirmDelete
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  if (!item) return null;

  const typeLabel =
    type === 'class'
      ? 'Rombel Kelas'
      : type === 'subject'
        ? 'Mata Pelajaran'
        : 'Penugasan Guru';

  const titleText =
    type === 'class'
      ? item.name
      : type === 'subject'
        ? item.name
        : `${item.teacherName} (${item.className})`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Hapus ${typeLabel}`}
      maxWidth="xs"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1, textAlign: 'center' }}>
        <Avatar
          sx={{
            bgcolor: 'error.light',
            color: 'error.main',
            width: 54,
            height: 54,
            mx: 'auto',
            mb: 2,
            borderRadius: '16px'
          }}
        >
          <IconAlertTriangle size="26px" />
        </Avatar>

        <Typography variant="h4" sx={{ fontWeight: 600, color: 'grey.900', mb: 1 }}>
          Hapus {titleText}?
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          {type === 'class' &&
            'Menghapus rombel ini akan melepaskan seluruh plotting guru dan siswa yang terhubung pada kelas ini.'}
          {type === 'subject' &&
            'Mata pelajaran ini akan dihapus dari kurikulum aktif sekolah. Seluruh penugasan guru terkait mapel ini akan dikosongkan.'}
          {type === 'plotting' &&
            'Penugasan guru ini akan dilepaskan dari rombel terkait. Jam KBM di kelas ini perlu dipetakan ulang.'}
        </Typography>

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
              onConfirmDelete(item);
              onClose();
            }}
            sx={{
              borderRadius: '8px',
              minHeight: '40px',
              px: 3,
              fontWeight: 600
            }}
          >
            Ya, Hapus
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}

DeleteAcademicDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  item: PropTypes.object,
  type: PropTypes.oneOf(['class', 'subject', 'plotting']),
  onConfirmDelete: PropTypes.func.isRequired
};
