import { memo, useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

// material-ui
import useMediaQuery from '@mui/material/useMediaQuery';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';

// project imports
import MenuList from '../MenuList';
import LogoSection from '../LogoSection';
import Logo from 'ui-component/Logo';
import MiniDrawerStyled from './MiniDrawerStyled';

import useConfig from 'hooks/useConfig';
import useAuth from 'hooks/useAuth';
import { useSchoolProfile } from 'contexts/SchoolContext';
import { drawerWidth } from 'store/constant';
import SimpleBar from 'ui-component/third-party/SimpleBar';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';

// assets
import {
  IconLogout,
  IconUser,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand
} from '@tabler/icons-react';

// ==============================|| SIDEBAR DRAWER ||============================== //

function Sidebar() {
  const theme = useTheme();
  const navigate = useNavigate();
  const downMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const { user, logout } = useAuth();
  const { schoolProfile } = useSchoolProfile();

  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  const {
    state: { miniDrawer, borderRadius }
  } = useConfig();

  const userInitials = useMemo(() => {
    const name = user?.fullName || user?.name || 'Guru';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }, [user]);

  const schoolTitle = schoolProfile?.schoolName || user?.schoolName || 'Sivara LMS';

  const expandedHeader = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        p: 2,
        pb: 1.5,
        minHeight: 68
      }}
    >
      <LogoSection />
    </Box>
  );

  const collapsedHeader = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 2,
        px: 1,
        minHeight: 68
      }}
    >
      <Tooltip title={schoolTitle} placement="right" arrow>
        <Box component={RouterLink} to="/dashboard" sx={{ display: 'flex', textDecoration: 'none' }}>
          <Logo iconOnly size={36} />
        </Box>
      </Tooltip>
    </Box>
  );

  const handleLogout = async () => {
    if (logout) {
      await logout();
    } else {
      navigate('/login');
    }
  };

  const handleNavigateProfile = () => {
    navigate('/profile');
  };

  // Bottom section: Collapse/Expand toggle button placed above profile section
  const bottomSection = (
    <Box
      sx={{
        p: drawerOpen ? 1.5 : 1,
        borderTop: `1px solid ${theme.palette.grey[200]}`,
        bgcolor: 'background.default',
        flexShrink: 0,
        transition: 'all 0.2s ease-in-out'
      }}
    >
      {/* 1. Tombol Ciutkan / Perluas Sidebar di atas Section Profil */}
      {!downMD && (
        drawerOpen ? (
          <Box
            onClick={() => handlerDrawerOpen(false)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 1.25,
              py: 0.75,
              mb: 1.25,
              borderRadius: '8px',
              cursor: 'pointer',
              color: 'grey.600',
              transition: 'all 0.15s ease-in-out',
              '&:hover': {
                bgcolor: 'grey.100',
                color: 'primary.main'
              }
            }}
          >
            <IconLayoutSidebarLeftCollapse size="18px" />
            <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.78rem', color: 'inherit' }}>
              Ciutkan Sidebar
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.25 }}>
            <Tooltip title="Perluas Sidebar" placement="right" arrow>
              <IconButton
                size="small"
                onClick={() => handlerDrawerOpen(true)}
                sx={{
                  borderRadius: '8px',
                  color: 'grey.600',
                  p: 0.75,
                  transition: 'all 0.15s ease-in-out',
                  '&:hover': {
                    bgcolor: 'primary.light',
                    color: 'primary.main'
                  }
                }}
              >
                <IconLayoutSidebarLeftExpand size="19px" />
              </IconButton>
            </Tooltip>
          </Box>
        )
      )}

      {/* 2. Profil Section */}
      {drawerOpen ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1,
            borderRadius: `${borderRadius}px`,
            bgcolor: 'background.paper',
            border: `1px solid ${theme.palette.grey[200]}`,
            transition: 'background-color 0.2s'
          }}
        >
          {/* My Profile Action Area */}
          <Box
            onClick={handleNavigateProfile}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              cursor: 'pointer',
              flex: 1,
              minWidth: 0,
              p: 0.5,
              borderRadius: '6px',
              '&:hover': {
                bgcolor: 'primary.light',
                '& .MuiTypography-subtitle2': { color: 'primary.main' }
              }
            }}
          >
            <Avatar
              src={user?.avatar}
              sx={{
                width: 36,
                height: 36,
                bgcolor: 'primary.main',
                color: 'white',
                fontWeight: 600,
                fontSize: '0.85rem'
              }}
            >
              {userInitials}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="subtitle2"
                noWrap
                sx={{
                  fontWeight: 600,
                  color: 'grey.900',
                  fontSize: '0.85rem',
                  lineHeight: 1.2,
                  transition: 'color 0.2s'
                }}
              >
                {user?.fullName || user?.name || 'Guru Sivara'}
              </Typography>
              <Typography
                variant="caption"
                noWrap
                sx={{
                  color: 'grey.500',
                  fontSize: '0.725rem',
                  display: 'block'
                }}
              >
                {user?.roleLabel || 'Profil Saya'}
              </Typography>
            </Box>
          </Box>

          {/* Logout Button */}
          <Tooltip title="Keluar / Logout" arrow placement="top">
            <IconButton
              size="small"
              onClick={handleLogout}
              sx={{
                color: 'grey.500',
                borderRadius: '8px',
                p: 0.75,
                '&:hover': {
                  color: 'error.main',
                  bgcolor: 'error.light'
                }
              }}
            >
              <IconLogout size="18px" />
            </IconButton>
          </Tooltip>
        </Box>
      ) : (
        /* Collapsed Mini Drawer view */
        <Stack spacing={1.25} alignItems="center">
          <Tooltip title="Profil Saya" placement="right" arrow>
            <IconButton
              onClick={handleNavigateProfile}
              sx={{
                p: 0,
                '&:hover': {
                  opacity: 0.85
                }
              }}
            >
              <Avatar
                src={user?.avatar}
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: 'primary.main',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.85rem'
                }}
              >
                {userInitials}
              </Avatar>
            </IconButton>
          </Tooltip>

          <Tooltip title="Keluar" placement="right" arrow>
            <IconButton
              size="small"
              onClick={handleLogout}
              sx={{
                color: 'grey.500',
                borderRadius: '8px',
                p: 0.75,
                '&:hover': {
                  color: 'error.main',
                  bgcolor: 'error.light'
                }
              }}
            >
              <IconLogout size="18px" />
            </IconButton>
          </Tooltip>
        </Stack>
      )}
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{
        flexShrink: { md: 0 },
        width: { xs: 'auto', md: drawerOpen ? drawerWidth : 72 },
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: drawerOpen
            ? theme.transitions.duration.enteringScreen + 200
            : theme.transitions.duration.leavingScreen + 200
        })
      }}
      aria-label="mailbox folders"
    >
      {downMD ? (
        <Drawer
          variant="temporary"
          anchor="left"
          open={drawerOpen}
          onClose={() => handlerDrawerOpen(!drawerOpen)}
          slotProps={{
            paper: {
              sx: {
                zIndex: 1099,
                width: drawerWidth,
                bgcolor: 'background.default',
                color: 'text.primary',
                borderRight: 'none'
              }
            }
          }}
          ModalProps={{ keepMounted: true }}
          color="inherit"
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            {expandedHeader}
            <SimpleBar sx={{ flexGrow: 1, height: 'calc(100vh - 170px)', px: 2 }}>
              <MenuList />
            </SimpleBar>
            {bottomSection}
          </Box>
        </Drawer>
      ) : (
        <MiniDrawerStyled variant="permanent" open={drawerOpen}>
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            {drawerOpen ? expandedHeader : collapsedHeader}
            <SimpleBar sx={{ flexGrow: 1, height: 'calc(100vh - 170px)', px: drawerOpen ? 2 : 0 }}>
              <MenuList />
            </SimpleBar>
            {bottomSection}
          </Box>
        </MiniDrawerStyled>
      )}
    </Box>
  );
}

export default memo(Sidebar);
