// ==============================|| ACTIVE CLASS HEADER BANNER ||============================== //

import PropTypes from 'prop-types';
import { useRef, useState, useEffect } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';

// assets & icons
import SchoolIcon from '@mui/icons-material/School';
import useConfig from 'hooks/useConfig';

/**
 * Standardized Active Class Banner used across Attendance and Materials modules.
 * Features responsive stickiness, watermark school illustration, and "Ubah Kelas" modal trigger.
 */
export default function ActiveClassBanner({
  currentClass,
  onChangeClass,
  extraActions,
  enableSticky = true,
  sx = {}
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const cardRef = useRef(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    if (!enableSticky) return;

    const handleScroll = () => {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const style = window.getComputedStyle(cardRef.current);
        const topValue = parseInt(style.top, 10) || 0;
        setIsStuck(rect.top <= topValue + 2);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [enableSticky]);

  if (!currentClass) return null;

  return (
    <Box
      ref={cardRef}
      sx={{
        ...(enableSticky && {
          position: 'sticky',
          top: { xs: '56px', sm: '70px', md: '0px' },
          zIndex: 10,
          mx: isStuck ? { xs: '-16px', sm: '-20px', md: '-24px' } : 0,
          minHeight: isStuck ? { xs: '180px', sm: '140px', md: '110px' } : 'auto',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
        }),
        mb: enableSticky && isStuck ? 0 : 2.5,
        ...sx
      }}
    >
      <Card
        elevation={0}
        sx={{
          py: isStuck ? 2 : 2.5,
          px: isStuck ? { xs: '32px', sm: '40px', md: '48px' } : 3,
          borderRadius: isStuck ? 0 : `${borderRadius}px`,
          borderLeft: isStuck ? 'none' : `1px solid ${theme.palette.grey[200]}`,
          borderRight: isStuck ? 'none' : `1px solid ${theme.palette.grey[200]}`,
          borderTop: isStuck ? 'none' : `1px solid ${theme.palette.grey[200]}`,
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          background: 'linear-gradient(135deg, #f6f4fc 0%, #ffffff 100%)',
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          boxShadow: isStuck ? '0 4px 12px rgba(0, 0, 0, 0.03)' : '0 6px 20px rgba(103, 58, 183, 0.04)',
          position: 'relative',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        {/* Background School Watermark Illustration Wrapper */}
        {!isStuck && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              overflow: 'hidden',
              pointerEvents: 'none',
              borderRadius: `${borderRadius}px`,
              zIndex: 0
            }}
          >
            <SchoolIcon
              sx={{
                position: 'absolute',
                right: 180,
                bottom: -50,
                fontSize: '200px',
                color: 'primary.main',
                opacity: 0.05,
                transform: 'rotate(-15deg)',
                pointerEvents: 'none',
                transition: 'opacity 0.2s ease'
              }}
            />
          </Box>
        )}

        {/* Left Information */}
        <Box
          sx={{
            zIndex: 1,
            display: 'flex',
            flexDirection: isStuck ? 'row' : 'column',
            alignItems: isStuck ? 'center' : 'flex-start',
            gap: isStuck ? 2 : 0,
            flexWrap: 'wrap'
          }}
        >
          {!isStuck && (
            <Typography
              variant="caption"
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em'
              }}
            >
              Kelas Aktif
            </Typography>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography
              variant={isStuck ? 'h3' : 'h2'}
              sx={{
                fontWeight: 800,
                color: 'grey.900',
                mt: isStuck ? 0 : 0.5,
                mb: isStuck ? 0 : 0.75
              }}
            >
              {currentClass.name}
            </Typography>
            {isStuck && (
              <Chip
                label={currentClass.hasScheduleToday ? 'Ada Jadwal' : 'Libur'}
                size="small"
                sx={{
                  bgcolor: currentClass.hasScheduleToday ? 'orange.light' : 'grey.100',
                  color: currentClass.hasScheduleToday ? 'orange.dark' : 'grey.600',
                  fontWeight: 600,
                  fontSize: '0.675rem',
                  height: '20px'
                }}
              />
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="body2" sx={{ color: 'grey.800', fontWeight: 600 }}>
              {isStuck ? `(${currentClass.subject} • ${currentClass.time})` : `${currentClass.subject} • ${currentClass.time}`}
            </Typography>
            {!isStuck &&
              (currentClass.hasScheduleToday ? (
                <Chip
                  label="Ada Jadwal Hari Ini"
                  size="small"
                  sx={{
                    bgcolor: 'orange.light',
                    color: 'orange.dark',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    height: '22px'
                  }}
                />
              ) : (
                <Chip
                  label="Tidak Ada Jadwal"
                  size="small"
                  sx={{
                    bgcolor: 'grey.100',
                    color: 'grey.600',
                    fontWeight: 500,
                    fontSize: '0.75rem',
                    height: '22px'
                  }}
                />
              ))}
          </Box>
        </Box>

        {/* Right Actions */}
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', zIndex: 1 }}>
          <Button
            variant="outlined"
            color="primary"
            onClick={onChangeClass}
            sx={{ fontWeight: 600 }}
          >
            Ubah Kelas
          </Button>
          {extraActions}
        </Box>
      </Card>
    </Box>
  );
}

ActiveClassBanner.propTypes = {
  currentClass: PropTypes.object.isRequired,
  onChangeClass: PropTypes.func.isRequired,
  extraActions: PropTypes.node,
  enableSticky: PropTypes.bool,
  sx: PropTypes.object
};
