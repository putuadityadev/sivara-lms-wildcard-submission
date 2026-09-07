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
  IconFlame,
  IconUser,
  IconSchool,
  IconSwitchHorizontal,
  IconLogout
} from '@tabler/icons-react';

import useAuth from 'hooks/useAuth';
import { MOCK_ROLES } from 'contexts/mockUsers';
import Logo from 'ui-component/Logo';

// ==============================|| SIVARA STUDENT MOBILE — HEADER TOP BAR ||============================== //

export default function StudentMobileHeader() {
  const navigate = useNavigate();
  const { user, loginAsRole, logout } = useAuth();

  const [anchorEl, setAnchorEl] = useState(null);
  const isMenuOpen = Boolean(anchorEl);

  const handleOpenMenu = (e) => setAnchorEl(e.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);

  const handleSwitchRole = (role) => {
    handleCloseMenu();
    loginAsRole(role);
  };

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
            {user?.name?.[0] || 'B'}
          </Avatar>
        </Box>
      </Stack>

      {/* Profile & Fast Dev Role Switcher Popover */}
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
            {user?.name || 'Budi Santoso'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
            NIS: 10294 • Kelas 7-A
          </Typography>
        </Box>
        <Divider />

        <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.500', textTransform: 'uppercase', fontSize: '0.65rem' }}>
            Ganti Mode Peran (Dev Mode)
          </Typography>
        </Box>
        <MenuItem onClick={() => handleSwitchRole(MOCK_ROLES.TEACHER)}>
          <ListItemIcon><IconSchool size="16px" /></ListItemIcon>
          <ListItemText primary="Portal Guru" primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 600 }} />
        </MenuItem>
        <MenuItem onClick={() => handleSwitchRole(MOCK_ROLES.PRINCIPAL)}>
          <ListItemIcon><IconUser size="16px" /></ListItemIcon>
          <ListItemText primary="Portal Kepala Sekolah" primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 600 }} />
        </MenuItem>
        <MenuItem onClick={() => handleSwitchRole(MOCK_ROLES.ADMIN)}>
          <ListItemIcon><IconSwitchHorizontal size="16px" /></ListItemIcon>
          <ListItemText primary="Portal Admin" primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 600 }} />
        </MenuItem>

        <Divider />
        <MenuItem onClick={logout} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'error.main' }}><IconLogout size="16px" /></ListItemIcon>
          <ListItemText primary="Keluar / Logout" primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 600 }} />
        </MenuItem>
      </Menu>
    </Box>
  );
}
