// ==============================|| DETAIL BREADCRUMB / SLIM BANNER HEADER ||============================== //

import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

// assets & icons
import { IconArrowLeft } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

/**
 * Standardized Slim Breadcrumb & Back Header Banner for detail / sub-pages across Sivara LMS.
 * Provides a clean, compact white banner with left-aligned back action and detail title.
 */
export default function DetailBreadcrumb({
  backText = 'Kembali',
  title,
  onBack,
  to,
  rightContent,
  sx = {}
}) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const handleBackClick = (e) => {
    if (onBack) {
      onBack(e);
    } else if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2,
        px: { xs: 1.5, sm: 2 },
        py: 0.85,
        minHeight: '46px',
        bgcolor: 'background.paper',
        borderRadius: `${borderRadius}px`,
        border: `1px solid ${theme.palette.grey[200]}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1.5,
        ...sx
      }}
    >
      {/* Left side: Back Button + Separator + Detail Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flexWrap: 'wrap' }}>
        <Button
          variant="text"
          startIcon={<IconArrowLeft size="18px" />}
          onClick={handleBackClick}
          sx={{
            color: 'grey.800',
            px: 1.25,
            py: 0.35,
            fontWeight: 600,
            fontSize: '0.85rem',
            borderRadius: '6px',
            textTransform: 'none',
            '&:hover': {
              bgcolor: 'primary.light',
              color: 'primary.main',
              transform: 'translateX(-2px)'
            },
            transition: 'all 0.2s ease-in-out'
          }}
        >
          {backText}
        </Button>

        {title && (
          <>
            <Typography
              variant="body2"
              sx={{ color: 'grey.400', fontWeight: 600, userSelect: 'none' }}
            >
              /
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                color: 'grey.900',
                fontSize: '0.875rem',
                maxWidth: { xs: '240px', sm: '420px', md: '600px' },
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
              title={typeof title === 'string' ? title : undefined}
            >
              {title}
            </Typography>
          </>
        )}
      </Box>

      {/* Right side: Optional contextual actions/chips only (no redundant breadcrumbs) */}
      {rightContent && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {rightContent}
        </Box>
      )}
    </Card>
  );
}

DetailBreadcrumb.propTypes = {
  backText: PropTypes.string,
  title: PropTypes.node,
  onBack: PropTypes.func,
  to: PropTypes.string,
  rightContent: PropTypes.node,
  sx: PropTypes.object
};
