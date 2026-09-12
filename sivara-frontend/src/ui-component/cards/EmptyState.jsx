// ==============================|| EMPTY STATE COMPONENT (SIVARA LMS) ||============================== //

import React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import useConfig from 'hooks/useConfig';
import EmptyStateIllustration from 'ui-component/illustrations/EmptyStateIllustration';

export default function EmptyState({
  type = 'generic',
  title = 'Belum Ada Data',
  description = 'Data untuk bagian ini belum tersedia atau belum ditambahkan.',
  actionLabel,
  actionIcon,
  onAction,
  secondaryActionLabel,
  secondaryActionIcon,
  onSecondaryAction,
  sx = {}
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  return (
    <Box
      sx={{
        py: { xs: 4, sm: 6 },
        px: { xs: 2, sm: 4 },
        textAlign: 'center',
        maxWidth: 680,
        mx: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        ...sx
      }}
    >
      <Box sx={{ mb: 1, display: 'flex', justifyContent: 'center' }}>
        <EmptyStateIllustration type={type} />
      </Box>

      <Typography
        variant="h3"
        sx={{
          fontWeight: 800,
          mb: 1.25,
          color: 'text.primary',
          fontSize: { xs: '1.25rem', sm: '1.5rem' }
        }}
      >
        {title}
      </Typography>

      {description && (
        <Typography
          variant="body1"
          sx={{
            color: 'text.secondary',
            mb: actionLabel ? 3 : 1,
            maxWidth: 560,
            mx: 'auto',
            lineHeight: 1.6,
            fontSize: '0.9375rem'
          }}
        >
          {description}
        </Typography>
      )}

      {(actionLabel || secondaryActionLabel) && (
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            justifyContent: 'center',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}
        >
          {actionLabel && (
            <Button
              variant="contained"
              color="primary"
              startIcon={actionIcon}
              onClick={onAction}
              sx={{
                height: 42,
                px: 2.5,
                borderRadius: `${borderRadius}px`,
                fontWeight: 600,
                fontSize: '0.875rem',
                textTransform: 'none',
                boxShadow: '0 2px 8px rgba(103, 58, 183, 0.25)',
                '&:hover': {
                  boxShadow: '0 4px 12px rgba(103, 58, 183, 0.35)'
                }
              }}
            >
              {actionLabel}
            </Button>
          )}

          {secondaryActionLabel && (
            <Button
              variant="outlined"
              color="primary"
              startIcon={secondaryActionIcon}
              onClick={onSecondaryAction}
              sx={{
                height: 42,
                px: 2.5,
                borderRadius: `${borderRadius}px`,
                fontWeight: 600,
                fontSize: '0.875rem',
                textTransform: 'none',
                borderWidth: '1.5px',
                bgcolor: 'background.paper',
                '&:hover': {
                  borderWidth: '1.5px',
                  bgcolor: 'rgba(103, 58, 183, 0.04)'
                }
              }}
            >
              {secondaryActionLabel}
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}

EmptyState.propTypes = {
  type: PropTypes.oneOf(['materials', 'students', 'assignments', 'sessions', 'generic']),
  title: PropTypes.string,
  description: PropTypes.node,
  actionLabel: PropTypes.string,
  actionIcon: PropTypes.node,
  onAction: PropTypes.func,
  secondaryActionLabel: PropTypes.string,
  secondaryActionIcon: PropTypes.node,
  onSecondaryAction: PropTypes.func,
  sx: PropTypes.object
};
