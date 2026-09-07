import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import Transitions from 'ui-component/extended/Transitions';
import useConfig from 'hooks/useConfig';
import useAuth from 'hooks/useAuth';

// assets
import {
  IconLogout,
  IconUser,
  IconSchool,
  IconUserCheck,
  IconSettings,
  IconRefresh
} from '@tabler/icons-react';

// ==============================|| SIVARA LMS — HEADER PROFILE MENU ||============================== //

export default function ProfileSection() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, role, switchRole, logout } = useAuth();
  const {
    state: { borderRadius }
  } = useConfig();

  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);

  const isDevMode = import.meta.env.DEV || window.location.hostname === 'localhost';

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const handleNavigateProfile = () => {
    setOpen(false);
    navigate('/profile');
  };

  const handleRoleSwitch = (targetRole) => {
    switchRole(targetRole);
    setOpen(false);
    navigate(`/${targetRole}/dashboard`);
  };

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  // Get User initials (e.g. AP)
  const initials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : 'AP';

  return (
    <>
      <Chip
        sx={{
          ml: 2,
          height: '42px',
          alignItems: 'center',
          borderRadius: '21px',
          cursor: 'pointer',
          bgcolor: 'primary.light',
          border: `1px solid ${theme.palette.primary.light}`,
          transition: 'all .2s ease-in-out',
          '&:hover': {
            bgcolor: 'primary.main',
            color: 'white',
            '& .MuiAvatar-root': {
              bgcolor: 'white',
              color: 'primary.main'
            },
            '& .MuiChip-label': {
              color: 'white'
            }
          }
        }}
        icon={
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'primary.main',
              color: 'white',
              fontWeight: 700,
              fontSize: '0.8rem',
              margin: '0 0 0 4px !important',
              cursor: 'pointer'
            }}
            ref={anchorRef}
            aria-controls={open ? 'menu-list-grow' : undefined}
            aria-haspopup="true"
          >
            {initials}
          </Avatar>
        }
        label={
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main', px: 0.5 }}>
            {user?.roleLabel || 'Profil'}
          </Typography>
        }
        ref={anchorRef}
        aria-controls={open ? 'menu-list-grow' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
        aria-label="user-account"
      />

      <Popper
        placement="bottom-end"
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 10]
            }
          }
        ]}
      >
        {({ TransitionProps }) => (
          <ClickAwayListener onClickAway={handleClose}>
            <Transitions in={open} {...TransitionProps}>
              <Paper>
                {open && (
                  <MainCard
                    border={false}
                    elevation={16}
                    content={false}
                    boxShadow
                    shadow={theme.shadows[16]}
                    sx={{ width: 280, borderRadius: `${borderRadius}px` }}
                  >
                    <Box sx={{ p: 2, pb: 1.5 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          sx={{
                            width: 42,
                            height: 42,
                            bgcolor: 'primary.main',
                            color: 'white',
                            fontWeight: 700,
                            borderRadius: '10px'
                          }}
                        >
                          {initials}
                        </Avatar>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }} noWrap>
                            {user?.name || 'Pengguna'}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.600', display: 'block' }} noWrap>
                            {user?.roleTitle || 'Civitas Sekolah'}
                          </Typography>
                          <Chip
                            label={user?.roleLabel}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.675rem', fontWeight: 700, mt: 0.5 }}
                          />
                        </Box>
                      </Stack>
                    </Box>

                    {/* FAST ROLE SWITCHER IN DEV MODE */}
                    {isDevMode && (
                      <>
                        <Divider />
                        <Box sx={{ p: 1.5, bgcolor: 'grey.50' }}>
                          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
                            <IconRefresh size="14px" color={theme.palette.grey[600]} />
                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', fontSize: '0.725rem' }}>
                              Ganti Role Aktif (Dev Mode):
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ gap: 0.5 }}>
                            {[
                              { key: 'teacher', label: 'Guru', icon: IconSchool },
                              { key: 'student', label: 'Siswa', icon: IconUser },
                              { key: 'principal', label: 'Kepsek', icon: IconUserCheck },
                              { key: 'admin', label: 'Admin', icon: IconSettings }
                            ].map((item) => (
                              <Chip
                                key={item.key}
                                label={item.label}
                                size="small"
                                onClick={() => handleRoleSwitch(item.key)}
                                color={role === item.key ? 'primary' : 'default'}
                                variant={role === item.key ? 'filled' : 'outlined'}
                                sx={{
                                  fontSize: '0.7rem',
                                  fontWeight: role === item.key ? 700 : 500,
                                  cursor: 'pointer'
                                }}
                              />
                            ))}
                          </Stack>
                        </Box>
                      </>
                    )}

                    <Divider />

                    <Box sx={{ p: 1 }}>
                      <List
                        component="nav"
                        sx={{
                          width: '100%',
                          p: 0,
                          '& .MuiListItemButton-root': {
                            borderRadius: '8px',
                            py: 1,
                            px: 1.5,
                            my: 0.25
                          }
                        }}
                      >
                        <ListItemButton onClick={handleNavigateProfile}>
                          <ListItemIcon sx={{ minWidth: 32, color: 'primary.main' }}>
                            <IconUser stroke={1.5} size="18px" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                                Profil Saya
                              </Typography>
                            }
                          />
                        </ListItemButton>

                        <ListItemButton
                          onClick={handleLogout}
                          sx={{
                            '&:hover': {
                              bgcolor: 'error.light',
                              '& .MuiListItemIcon-root': { color: 'error.main' },
                              '& .MuiTypography-root': { color: 'error.main' }
                            }
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 32, color: 'grey.600' }}>
                            <IconLogout stroke={1.5} size="18px" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                                Keluar
                              </Typography>
                            }
                          />
                        </ListItemButton>
                      </List>
                    </Box>
                  </MainCard>
                )}
              </Paper>
            </Transitions>
          </ClickAwayListener>
        )}
      </Popper>
    </>
  );
}
