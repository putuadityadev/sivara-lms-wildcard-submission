import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import schoolBg from 'assets/images/school_bg.jpg';

// ==============================|| SIVARA LMS AUTH WRAPPER ||============================== //

export default function AuthWrapper1({ children }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden'
      }}
    >
      {/* Background School Image with Blur */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `url(${schoolBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(8px)',
          transform: 'scale(1.06)', // prevent blur boundary clipping
          zIndex: 0
        }}
      />

      {/* Dim Overlay for Card Contrast */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          bgcolor: 'rgba(18, 25, 38, 0.4)',
          zIndex: 1
        }}
      />

      {/* Content Container */}
      <Box sx={{ position: 'relative', zIndex: 2, width: '100%' }}>
        {children}
      </Box>
    </Box>
  );
}

AuthWrapper1.propTypes = {
  children: PropTypes.node
};
