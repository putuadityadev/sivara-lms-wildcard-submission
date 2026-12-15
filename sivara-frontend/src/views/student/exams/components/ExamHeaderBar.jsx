import { useState } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';

// assets & icons
import {
  IconKey,
  IconArrowRight,
  IconCalendarEvent,
  IconList
} from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT — COMPACT UNIFIED EXAM HEADER BAR ||============================== //

/**
 * Ultra-clean, single-row compact header bar.
 * Left: Fast CBT Token input with one-touch start arrow.
 * Right: Minimalist Calendar vs List view toggle buttons.
 * Eliminates all bulky banner cards, heavy text, and vertical clutter.
 */
export default function ExamHeaderBar({
  onVerifyToken,
  isVerifying = false,
  viewMode = 'calendar',
  onToggleViewMode
}) {
  const theme = useTheme();
  const [tokenInput, setTokenInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleanToken = tokenInput.trim().toUpperCase();
    if (!cleanToken || isVerifying) return;
    onVerifyToken(cleanToken);
  };

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        border: '1px solid',
        borderColor: isFocused ? 'primary.main' : 'grey.200',
        p: { xs: 0.75, sm: 1 },
        mb: 2,
        boxShadow: isFocused
          ? '0 4px 18px rgba(103, 58, 183, 0.12)'
          : '0 2px 10px rgba(0, 0, 0, 0.03)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ width: '100%' }}
      >
        {/* Left Side: Streamlined Token Form */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'grey.50',
            borderRadius: '12px',
            border: '1px solid',
            borderColor: isFocused ? 'primary.light' : 'grey.200',
            px: 1.25,
            py: 0.35,
            transition: 'all 0.18s ease'
          }}
        >
          {/* Key Icon */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              color: isFocused ? 'primary.main' : 'grey.500',
              mr: 1,
              transition: 'color 0.18s ease'
            }}
          >
            <IconKey size="18px" />
          </Box>

          {/* Clean InputBase */}
          <InputBase
            fullWidth
            placeholder="Kode Token CBT..."
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={isVerifying}
            inputProps={{
              'aria-label': 'Masukkan kode token ujian',
              maxLength: 15,
              style: {
                fontWeight: 700,
                letterSpacing: tokenInput ? '0.08em' : 'normal',
                fontSize: '0.86rem',
                textTransform: 'uppercase'
              }
            }}
            sx={{ flex: 1 }}
          />

          {/* Inline Action Button */}
          <Tooltip title="Mulai / Buka Ujian Token" arrow placement="top">
            <span>
              <IconButton
                type="submit"
                size="small"
                disabled={!tokenInput.trim() || isVerifying}
                sx={{
                  bgcolor: tokenInput.trim() ? 'primary.main' : 'grey.200',
                  color: tokenInput.trim() ? '#ffffff' : 'grey.400',
                  borderRadius: '8px',
                  width: 32,
                  height: 32,
                  p: 0,
                  transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    bgcolor: 'primary.dark',
                    color: '#ffffff',
                    transform: 'scale(1.05)'
                  },
                  '&:active': {
                    transform: 'scale(0.92)'
                  },
                  '&.Mui-disabled': {
                    bgcolor: 'grey.200',
                    color: 'grey.400'
                  }
                }}
              >
                {isVerifying ? (
                  <CircularProgress size={16} color="inherit" thickness={5} />
                ) : (
                  <IconArrowRight size="18px" />
                )}
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        {/* Vertical Divider */}
        <Box
          sx={{
            width: '1px',
            height: 28,
            bgcolor: 'grey.200',
            mx: 0.5,
            flexShrink: 0
          }}
        />

        {/* Right Side: Minimalist Segmented View Mode Switcher */}
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            bgcolor: 'grey.100',
            p: 0.4,
            borderRadius: '12px',
            border: '1px solid',
            borderColor: 'grey.200',
            flexShrink: 0
          }}
        >
          {/* Calendar View Toggle */}
          <Tooltip title="Tampilan Kalender" arrow placement="top">
            <IconButton
              size="small"
              onClick={() => onToggleViewMode('calendar')}
              sx={{
                width: 34,
                height: 34,
                borderRadius: '9px',
                bgcolor: viewMode === 'calendar' ? 'primary.main' : 'transparent',
                color: viewMode === 'calendar' ? '#ffffff' : 'grey.600',
                boxShadow:
                  viewMode === 'calendar'
                    ? '0 2px 8px rgba(103, 58, 183, 0.35)'
                    : 'none',
                transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: viewMode === 'calendar' ? 'primary.main' : 'grey.200',
                  color: viewMode === 'calendar' ? '#ffffff' : 'grey.900'
                }
              }}
            >
              <IconCalendarEvent size="18px" />
            </IconButton>
          </Tooltip>

          {/* List View Toggle */}
          <Tooltip title="Daftar Ujian" arrow placement="top">
            <IconButton
              size="small"
              onClick={() => onToggleViewMode('list')}
              sx={{
                width: 34,
                height: 34,
                borderRadius: '9px',
                bgcolor: viewMode === 'list' ? 'primary.main' : 'transparent',
                color: viewMode === 'list' ? '#ffffff' : 'grey.600',
                boxShadow:
                  viewMode === 'list'
                    ? '0 2px 8px rgba(103, 58, 183, 0.35)'
                    : 'none',
                transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: viewMode === 'list' ? 'primary.main' : 'grey.200',
                  color: viewMode === 'list' ? '#ffffff' : 'grey.900'
                }
              }}
            >
              <IconList size="18px" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Box>
  );
}

ExamHeaderBar.propTypes = {
  onVerifyToken: PropTypes.func.isRequired,
  isVerifying: PropTypes.bool,
  viewMode: PropTypes.oneOf(['calendar', 'list']).isRequired,
  onToggleViewMode: PropTypes.func.isRequired
};
