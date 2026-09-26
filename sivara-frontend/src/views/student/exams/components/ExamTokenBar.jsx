import { useState } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

// assets & icons
import { IconKey, IconArrowRight } from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT — EXAM TOKEN ENTRY BAR ||============================== //

export default function ExamTokenBar({ onVerifyToken, isVerifying = false }) {
  const [tokenInput, setTokenInput] = useState('');

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleanToken = tokenInput.trim().toUpperCase();
    if (!cleanToken) return;
    onVerifyToken(cleanToken);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        p: { xs: 1.75, sm: 2 },
        borderRadius: '16px',
        bgcolor: 'rgba(103, 58, 183, 0.03)',
        border: '1.5px dashed rgba(103, 58, 183, 0.22)',
        mb: 2.5
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: 'primary.main',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <IconKey size="18px" />
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.86rem' }}>
              Punya Token Ujian dari Guru?
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.72rem' }}>
              Masukkan kode token ujian untuk membuka ruang soal CBT secara langsung.
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ minWidth: { md: 280 } }}>
          <TextField
            size="small"
            placeholder="Kode Token (e.g. SPX01)"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
            disabled={isVerifying}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconKey size="16px" color="#673ab7" />
                </InputAdornment>
              )
            }}
            sx={{
              flex: 1,
              '& .MuiOutlinedInput-root': {
                bgcolor: 'background.paper',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 700,
                letterSpacing: '0.08em'
              }
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={isVerifying || !tokenInput.trim()}
            endIcon={isVerifying ? <CircularProgress size={14} color="inherit" /> : <IconArrowRight size={16} />}
            sx={{
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.78rem',
              px: 2,
              whiteSpace: 'nowrap',
              textTransform: 'none'
            }}
          >
            {isVerifying ? 'Cek...' : 'Buka'}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

ExamTokenBar.propTypes = {
  onVerifyToken: PropTypes.func.isRequired,
  isVerifying: PropTypes.bool
};
