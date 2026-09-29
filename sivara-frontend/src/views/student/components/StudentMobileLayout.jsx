import PropTypes from 'prop-types';
import { Outlet, useLocation } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';

// student mobile components
import StudentMobileHeader from './StudentMobileHeader';
import StudentBottomNav from './StudentBottomNav';

// ==============================|| SIVARA STUDENT MOBILE — FULL SCREEN / RESPONSIVE LAYOUT ||============================== //

export default function StudentMobileLayout({ children }) {
  const location = useLocation();
  // Check if student is actively taking an exam on a dedicated detail page (e.g. /student/exams/:id)
  const isTakingExam = Boolean(location.pathname.match(/^\/student\/exams\/[^/]+$/));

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
        {/* Sticky Mobile App Top Bar - Hidden during exam for zero distraction */}
        {!isTakingExam && <StudentMobileHeader />}

        {/* Main Mobile Content Area */}
        <Box
          component="main"
          sx={{
            flex: 1,
            p: isTakingExam ? 0 : { xs: 2, sm: 2.5 },
            pb: isTakingExam ? 0 : { xs: 5, sm: 4 }, // No bottom space during exam
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {children || <Outlet />}
        </Box>

        {/* Sticky Mobile App Bottom Bar - Hidden during exam */}
        {!isTakingExam && <StudentBottomNav />}
      </Box>
    </Box>
  );
}

StudentMobileLayout.propTypes = {
  children: PropTypes.node
};
