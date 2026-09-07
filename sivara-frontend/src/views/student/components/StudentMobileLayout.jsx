import PropTypes from 'prop-types';
import { Outlet } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';

// student mobile components
import StudentMobileHeader from './StudentMobileHeader';
import StudentBottomNav from './StudentBottomNav';

// ==============================|| SIVARA STUDENT MOBILE — FULL SCREEN / RESPONSIVE LAYOUT ||============================== //

export default function StudentMobileLayout({ children }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f1f5f9', // Clean slate-50 backdrop for tablet/desktop preview
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start'
      }}
    >
      {/* Mobile Device Container (Fluid on Mobile, Centered App Frame on Tablet/Desktop) */}
      <Box
        sx={{
          width: '100%',
          maxWidth: { xs: '100%', sm: 480, md: 520 },
          minHeight: '100vh',
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: { xs: 'none', sm: '0 8px 32px rgba(0,0,0,0.08)' },
          borderLeft: { xs: 'none', sm: '1px solid #e2e8f0' },
          borderRight: { xs: 'none', sm: '1px solid #e2e8f0' },
          position: 'relative'
        }}
      >
        {/* Sticky Mobile App Top Bar */}
        <StudentMobileHeader />

        {/* Main Mobile Content Area */}
        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, sm: 2.5 },
            pb: { xs: 5, sm: 4 } // Space before bottom nav
          }}
        >
          {children || <Outlet />}
        </Box>

        {/* Sticky Mobile App Bottom Bar */}
        <StudentBottomNav />
      </Box>
    </Box>
  );
}

StudentMobileLayout.propTypes = {
  children: PropTypes.node
};
