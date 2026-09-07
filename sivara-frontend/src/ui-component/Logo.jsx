// material-ui
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import SchoolIcon from '@mui/icons-material/School';

// ==============================|| LOGO ||============================== //

export default function Logo() {
  const theme = useTheme();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: theme.vars.palette.primary.main,
          color: 'white',
          borderRadius: 2,
          p: 0.75,
          boxShadow: '0 4px 10px rgba(103, 58, 183, 0.2)' // primary color glow
        }}
      >
        <SchoolIcon sx={{ fontSize: 24 }} />
      </Box>
      <Typography
        variant="h3"
        sx={{
          color: theme.vars.palette.primary.main,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          mt: 0.5
        }}
      >
        Sivara
        <Typography
          component="span"
          variant="h3"
          sx={{
            color: theme.vars.palette.grey[900],
            fontWeight: 400,
            ml: 0.5
          }}
        >
          LMS
        </Typography>
      </Typography>
    </Box>
  );
}
