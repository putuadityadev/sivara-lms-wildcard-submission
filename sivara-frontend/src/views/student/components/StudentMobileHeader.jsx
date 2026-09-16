import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';

// assets
import {
  IconLogout
} from '@tabler/icons-react';

import useAuth from 'hooks/useAuth';
import Logo from 'ui-component/Logo';

// ==============================|| SIVARA STUDENT MOBILE — HEADER TOP BAR ||============================== //

export default function StudentMobileHeader() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [anchorEl, setAnchorEl] = useState(null);
  const isMenuOpen = Boolean(anchorEl);

  const handleOpenMenu = (e) => setAnchorEl(e.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);

  const studentInitial = (user?.fullName || user?.name || 'S').charAt(0).toUpperCase();
  const studentFullName = user?.fullName || user?.name || 'Siswa';
  const studentSubtitle = [
    user?.identifierValue ? `${user.identifierLabel || 'NIS'}: ${user.identifierValue}` : null,
    user?.className ? user.className : null
  ].filter(Boolean).join(' • ') || 'Siswa Sivara';

  return (
    <Box
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        bgcolor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid',
        borderColor: 'grey.200',
        px: 2.25,
        py: 1.5
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        {/* Left: School / Sivara Brand Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Logo />
        </Box>

        {/* Right: Clean Student Avatar Profile Button */}
        <Box
          onClick={handleOpenMenu}
          sx={{
            cursor: 'pointer',
            p: 0.5,
            borderRadius: '50%',
            transition: 'all 0.16s ease',
            '&:hover': { bgcolor: 'grey.100' },
            '&:active': { transform: 'scale(0.94)' }
          }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: 'primary.main',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.92rem',
              boxShadow: '0 2px 8px rgba(103, 58, 183, 0.25)'
            }}
          >
            {studentInitial}
          </Avatar>
        </Box>
      </Stack>

      {/* Profile & Logout Popover */}
      <Menu
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={handleCloseMenu}
        transformOrigin={{ horizontal: 'left', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: '16px',
            minWidth: 220,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
          }
        }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {studentFullName}
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
            {studentSubtitle}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={logout} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'error.main' }}><IconLogout size="16px" /></ListItemIcon>
          <ListItemText primary="Keluar / Logout" primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 600 }} />
        </MenuItem>
      </Menu>
    </Box>
  );
}
