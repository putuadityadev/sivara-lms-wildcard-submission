import React from 'react';
import {
  Box,
  Typography,
  Button,
  Avatar,
  Chip,
  Tooltip,
} from '@mui/material';
import { IconLogout } from '@tabler/icons-react';
import { useConsoleAuth } from '../contexts/ConsoleAuthContext';

export default function ConsoleHeader({ title = 'Console Control Plane' }) {
  const { superAdmin, logout } = useConsoleAuth();

  return (
    <Box
      sx={{
        height: 64,
        px: 3,
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'grey.200',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 600,
            fontSize: '1rem',
            color: 'grey.900',
          }}
        >
          {title}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        {/* Super Admin Identity Badge */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: 'secondary.main',
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: 700,
            }}
          >
            {superAdmin?.fullName?.charAt(0) || 'S'}
          </Avatar>
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Typography
                sx={{
                  color: 'grey.900',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  lineHeight: 1.2,
                }}
              >
                {superAdmin?.fullName || 'Super Admin'}
              </Typography>
              <Chip
                label="Owner"
                size="small"
                sx={{
                  bgcolor: 'success.light',
                  color: 'success.dark',
                  fontWeight: 600,
                  fontSize: '0.65rem',
                  height: 18,
                  px: 0.25,
                }}
              />
            </Box>
            <Typography sx={{ color: 'grey.500', fontSize: '0.725rem' }}>
              {superAdmin?.email || 'admin@sivara.id'}
            </Typography>
          </Box>
        </Box>

        {/* Logout Button */}
        <Tooltip title="Keluar dari Console">
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={logout}
            startIcon={<IconLogout size={16} />}
            sx={{
              borderRadius: '8px',
              px: 1.5,
              py: 0.6,
              fontSize: '0.78rem',
              textTransform: 'none',
              fontWeight: 500,
            }}
          >
            Keluar
          </Button>
        </Tooltip>
      </Box>
    </Box>
  );
}
