// ==============================|| RESET PASSWORD DIALOG FOR ADMIN ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Tooltip from '@mui/material/Tooltip';
import Alert from '@mui/material/Alert';

// assets & icons
import { IconKey, IconCopy, IconCheck, IconRefresh } from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';

export default function ResetPasswordDialog({ open, onClose, user, onConfirmReset }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [newPassword, setNewPassword] = useState('Sivara#2026');
  const [copied, setCopied] = useState(false);
  const [requireChangeOnLogin, setRequireChangeOnLogin] = useState(true);

  // Generate random readable school password
  const generatePassword = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setNewPassword(`Sivara@${randomNum}`);
    setCopied(false);
  };

  useEffect(() => {
    if (open) {
      generatePassword();
      setCopied(false);
    }
  }, [open]);

  const handleCopy = () => {
    navigator.clipboard.writeText(newPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (onConfirmReset && user) {
      onConfirmReset(user, newPassword, requireChangeOnLogin);
    }
    onClose();
  };

  if (!user) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reset Kata Sandi Pengguna"
      subtitle="Buat kata sandi sementara baru untuk otentikasi login pengguna sekolah."
      maxWidth="xs"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1 }}>
        <Alert severity="info" sx={{ mb: 2.5, borderRadius: '8px' }}>
          Kata sandi lama pengguna <strong>{user.name}</strong> akan segera digantikan dengan sandi baru di bawah ini.
        </Alert>

        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.75 }}>
          Kata Sandi Sementara Baru
        </Typography>

        <TextField
          fullWidth
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <IconKey size="18px" color={theme.palette.text.secondary} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Tooltip title={copied ? 'Tersalin!' : 'Salin Sandi'}>
                    <IconButton size="small" onClick={handleCopy} color={copied ? 'success' : 'default'}>
                      {copied ? <IconCheck size="18px" /> : <IconCopy size="18px" />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Acak Sandi Baru">
                    <IconButton size="small" onClick={generatePassword}>
                      <IconRefresh size="18px" />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              )
            }
          }}
          sx={{ mb: 2 }}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={requireChangeOnLogin}
              onChange={(e) => setRequireChangeOnLogin(e.target.checked)}
              color="secondary"
              size="small"
            />
          }
          label={
            <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.8125rem' }}>
              Wajibkan pengguna mengganti kata sandi saat pertama login
            </Typography>
          }
          sx={{ mb: 3 }}
        />

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: '8px',
              minHeight: '38px',
              px: 2,
              borderColor: theme.palette.grey[300],
              color: 'text.primary'
            }}
          >
            Batal
          </Button>

          <Button
            variant="contained"
            color="secondary"
            onClick={handleSave}
            sx={{
              borderRadius: '8px',
              minHeight: '38px',
              px: 2.5,
              fontWeight: 600
            }}
          >
            Terapkan Sandi Baru
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}

ResetPasswordDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  user: PropTypes.object,
  onConfirmReset: PropTypes.func
};
