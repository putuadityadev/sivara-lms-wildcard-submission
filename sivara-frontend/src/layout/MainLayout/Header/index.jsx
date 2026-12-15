// material-ui
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';

// project imports
import LogoSection from '../LogoSection';
import ProfileSection from './ProfileSection';
import NotificationSection from './NotificationSection';
import AcademicYearSwitcher from './AcademicYearSwitcher';
import useAuth from 'hooks/useAuth';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';

// assets
import { IconMenu2, IconSchool, IconUser, IconUserCheck, IconSettings } from '@tabler/icons-react';

// ==============================|| MAIN NAVBAR / HEADER ||============================== //

export default function Header() {
  const theme = useTheme();
  const downMD = useMediaQuery(theme.breakpoints.down('md'));
  const { user, role } = useAuth();

  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  const roleIconMap = {
    teacher: IconSchool,
    student: IconUser,
    principal: IconUserCheck,
    admin: IconSettings
  };

  const RoleIcon = roleIconMap[role] || IconSchool;

  return (
    <>
      {/* logo & toggler button */}
      <Box sx={{ width: downMD ? 'auto' : 228, display: 'flex', alignItems: 'center' }}>
        <Box component="span" sx={{ display: { xs: 'none', md: 'block' }, flexGrow: 1 }}>
          <LogoSection />
        </Box>
        <Avatar
          variant="rounded"
          sx={{
            cursor: 'pointer',
            borderRadius: '8px',
            width: 34,
            height: 34,
            overflow: 'hidden',
            transition: 'all .2s ease-in-out',
            color: theme.vars.palette.secondary.dark,
            background: theme.vars.palette.secondary.light,
            '&:hover': {
              color: theme.vars.palette.secondary.light,
              background: theme.vars.palette.secondary.dark
            }
          }}
          onClick={() => handlerDrawerOpen(!drawerOpen)}
        >
          <IconMenu2 stroke={1.5} size="20px" />
        </Avatar>
      </Box>

      {/* Active Role Indicator in Desktop View */}
      <Box sx={{ ml: { xs: 1, sm: 2 }, display: { xs: 'none', sm: 'block' } }}>
        <Chip
          icon={<RoleIcon size="16px" />}
          label={`Portal ${user?.roleLabel || 'LMS'}`}
          size="small"
          sx={{
            bgcolor: 'grey.100',
            color: 'grey.800',
            fontWeight: 500,
            fontSize: '0.75rem',
            border: '1px solid',
            borderColor: 'grey.200',
            height: 28,
            px: 0.5
          }}
        />
      </Box>

      {/* Academic Year Switcher (Term isolation selector) */}
      <AcademicYearSwitcher />

      <Box sx={{ flexGrow: 1 }} />

      {/* notification */}
      <NotificationSection />

      {/* profile */}
      <ProfileSection />
    </>
  );
}
