import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import SchoolIcon from '@mui/icons-material/School';
import { useSchoolProfile } from 'contexts/SchoolContext';

// ==============================|| SIVARA DYNAMIC LOGO ||============================== //

export default function Logo({ showSchoolName = true, iconOnly = false, size = 38 }) {
  const theme = useTheme();
  
  const { schoolProfile } = useSchoolProfile();
  const hasCustomLogo = Boolean(schoolProfile?.logoUrl);
  const schoolName = schoolProfile?.schoolName || 'SMP Negeri 6 Denpasar';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      {/* Brand Icon or Uploaded School Emblem */}
      {hasCustomLogo ? (
        <Avatar
          src={schoolProfile.logoUrl}
          alt={schoolName}
          variant="rounded"
          sx={{
            width: size,
            height: size,
            bgcolor: 'background.paper',
            border: '1.5px solid',
            borderColor: 'primary.light',
            borderRadius: '10px',
            p: 0.25,
            boxShadow: '0 4px 10px rgba(103, 58, 183, 0.12)',
            flexShrink: 0,
            objectFit: 'contain',
            '& img': {
              objectFit: 'contain',
            }
          }}
        />
      ) : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: theme.vars.palette.primary.main,
            color: 'white',
            borderRadius: '10px',
            width: size,
            height: size,
            flexShrink: 0,
            boxShadow: '0 4px 10px rgba(103, 58, 183, 0.2)'
          }}
        >
          <SchoolIcon sx={{ fontSize: size * 0.6 }} />
        </Box>
      )}

      {/* Typography Branding */}
      {!iconOnly && (
        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
          {showSchoolName ? (
            <>
              <Tooltip title={schoolName} arrow placement="bottom-start">
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: 'grey.900',
                    fontWeight: 700,
                    lineHeight: 1.25,
                    fontSize: '0.85rem',
                    letterSpacing: '-0.01em',
                    maxWidth: 165,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {schoolName}
                </Typography>
              </Tooltip>
              <Typography
                variant="caption"
                sx={{
                  color: 'primary.main',
                  fontWeight: 700,
                  fontSize: '0.625rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  lineHeight: 1.1,
                  mt: 0.25
                }}
              >
                Sivara LMS
              </Typography>
            </>
          ) : (
            <Typography
              variant="h3"
              sx={{
                color: theme.vars.palette.primary.main,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.15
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
          )}
        </Box>
      )}
    </Box>
  );
}

Logo.propTypes = {
  showSchoolName: PropTypes.bool,
  iconOnly: PropTypes.bool,
  size: PropTypes.number
};
