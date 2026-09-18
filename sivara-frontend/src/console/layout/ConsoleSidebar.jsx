import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  useTheme,
  Avatar,
} from '@mui/material';
import {
  IconLayoutDashboard,
  IconBuildingBank,
  IconHistory,
  IconServer,
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

const navItems = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: IconLayoutDashboard,
  },
  {
    title: 'Manajemen Sekolah',
    path: '/tenants',
    icon: IconBuildingBank,
  },
  {
    title: 'Audit Logs',
    path: '/audit-logs',
    icon: IconHistory,
  },
  {
    title: 'System Health',
    path: '/health',
    icon: IconServer,
  },
];

export default function ConsoleSidebar() {
  const location = useLocation();
  const theme = useTheme();
  const {
    state: { borderRadius = 8 },
  } = useConfig();

  return (
    <Box
      sx={{
        width: 260,
        flexShrink: 0,
        bgcolor: 'background.paper',
        borderRight: '1px solid',
        borderColor: 'grey.200',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 1200,
      }}
    >
      {/* Brand Header */}
      <Box sx={{ p: 2.5, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
          <Avatar
            variant="rounded"
            sx={{
              width: 36,
              height: 36,
              borderRadius: `${borderRadius}px`,
              bgcolor: 'primary.light',
              color: 'primary.main',
              fontWeight: 700,
            }}
          >
            <IconServer size={20} />
          </Avatar>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: 'grey.900',
                  fontSize: '1rem',
                  letterSpacing: '-0.02em',
                }}
              >
                Sivara
              </Typography>
              <Chip
                label="Console"
                size="small"
                sx={{
                  bgcolor: 'secondary.light',
                  color: 'secondary.dark',
                  fontWeight: 600,
                  fontSize: '0.675rem',
                  height: 20,
                  px: 0.5,
                  borderRadius: '6px',
                }}
              />
            </Box>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
              Platform Control Plane
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'grey.200' }} />

      {/* Navigation List */}
      <Box sx={{ flexGrow: 1, py: 2, px: 1.5, overflowY: 'auto' }}>
        <Typography
          variant="caption"
          sx={{
            color: 'grey.500',
            fontSize: '0.6875rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            px: 1.5,
            mb: 1,
            display: 'block',
          }}
        >
          Menu Operasional
        </Typography>

        <List disablePadding>
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            const Icon = item.icon;

            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={NavLink}
                  to={item.path}
                  sx={{
                    borderRadius: `${borderRadius}px`,
                    py: 1,
                    px: 1.5,
                    bgcolor: isActive ? 'secondary.light' : 'transparent',
                    color: isActive ? 'secondary.dark' : 'grey.700',
                    fontWeight: isActive ? 600 : 500,
                    '&:hover': {
                      bgcolor: isActive ? 'secondary.light' : 'grey.50',
                      color: isActive ? 'secondary.dark' : 'grey.900',
                    },
                    transition: 'all 0.15s ease',
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 32,
                      color: isActive ? 'secondary.dark' : 'grey.500',
                    }}
                  >
                    <Icon size={19} stroke={isActive ? 2 : 1.6} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    primaryTypographyProps={{
                      fontSize: '0.84rem',
                      fontWeight: isActive ? 600 : 500,
                      color: 'inherit',
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Footer Info */}
      <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'grey.200' }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: `${borderRadius}px`,
            bgcolor: 'grey.50',
            border: '1px solid',
            borderColor: 'grey.200',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                bgcolor: 'success.main',
                boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)',
              }}
            />
            <Typography sx={{ color: 'grey.900', fontSize: '0.75rem', fontWeight: 600 }}>
              Central DB Connected
            </Typography>
          </Box>
          <Typography sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
            Multi-tenant engine v2.0
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
