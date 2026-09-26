import { useNavigate, useLocation } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// assets - Clean Line & Filled Icons
import {
  IconHome,
  IconHomeFilled,
  IconCalendarEvent,
  IconCalendarFilled,
  IconClipboardList,
  IconClipboardListFilled,
  IconBook,
  IconBookFilled,
  IconFileCheck,
  IconFileCheckFilled
} from '@tabler/icons-react';

// ==============================|| SIVARA STUDENT MOBILE — MODERN CLEAN BOTTOM NAV (5 TABS) ||============================== //

export default function StudentBottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  // 5 Core Destinations: Beranda, Jadwal, Tugas, Materi, Ujian (Rightmost)
  const navItems = [
    {
      id: 'dashboard',
      label: 'Beranda',
      iconOutline: IconHome,
      iconFilled: IconHomeFilled,
      path: '/student/dashboard'
    },
    {
      id: 'classes',
      label: 'Jadwal',
      iconOutline: IconCalendarEvent,
      iconFilled: IconCalendarFilled,
      path: '/student/classes'
    },
    {
      id: 'assignments',
      label: 'Tugas',
      iconOutline: IconClipboardList,
      iconFilled: IconClipboardListFilled,
      path: '/student/assignments',
      hasBadge: true
    },
    {
      id: 'materials',
      label: 'Materi',
      iconOutline: IconBook,
      iconFilled: IconBookFilled,
      path: '/student/materials'
    },
    {
      id: 'exams',
      label: 'Ujian',
      iconOutline: IconFileCheck,
      iconFilled: IconFileCheckFilled,
      path: '/student/exams'
    }
  ];

  return (
    <Box
      component="nav"
      aria-label="Navigasi Utama Siswa"
      sx={{
        position: 'sticky',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1200,
        bgcolor: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid',
        borderColor: 'rgba(226, 232, 240, 0.85)',
        px: 1,
        pt: 0.75,
        pb: 'max(8px, env(safe-area-inset-bottom))',
        boxShadow: '0 -2px 14px rgba(0, 0, 0, 0.03)'
      }}
    >
      <Stack direction="row" alignItems="center" sx={{ width: '100%' }}>
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          const IconComponent = isActive ? item.iconFilled : item.iconOutline;

          return (
            <Box
              key={item.id}
              onClick={() => navigate(item.path)}
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                py: 0.4,
                cursor: 'pointer',
                userSelect: 'none',
                WebkitTapHighlightColor: 'transparent',
                transition: 'all 0.16s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:active': {
                  transform: 'scale(0.92)'
                }
              }}
            >
              {/* Clean Icon Container without background accent */}
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 0.35
                }}
              >
                <IconComponent
                  size="22px"
                  style={{
                    color: isActive ? '#673ab7' : '#94a3b8',
                    transition: 'color 0.16s ease'
                  }}
                />

                {/* Subtle Notification Dot for Assignments */}
                {item.hasBadge && !isActive && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -1,
                      right: -3,
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: 'orange.main',
                      boxShadow: '0 0 0 2px #ffffff'
                    }}
                  />
                )}
              </Box>

              {/* Clean Typography Label */}
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.68rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'primary.main' : 'grey.600',
                  letterSpacing: '0.01em',
                  lineHeight: 1.1,
                  transition: 'color 0.16s ease'
                }}
              >
                {item.label}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
