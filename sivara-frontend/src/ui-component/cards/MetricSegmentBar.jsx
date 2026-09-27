// ==============================|| SIVARA STANDARDIZED METRIC SEGMENT BAR ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import useConfig from 'hooks/useConfig';

/**
 * Standardized Unified Segmented KPI Metric Bar.
 * Used across Classes, Exams, and other modules for clean, calm, consistent visual hierarchy.
 * Uses CSS Grid to guarantee a strict single-row layout on desktop without accidental wrapping.
 */
export default function MetricSegmentBar({ metrics = [], sx = {} }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  if (!metrics || metrics.length === 0) return null;

  const count = metrics.length;

  return (
    <Box
      sx={{
        border: `1px solid ${theme.palette.grey[200]}`,
        borderRadius: `${borderRadius}px`,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        width: '100%',
        mb: 2.5,
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: count > 1 ? 'repeat(2, 1fr)' : '1fr',
          md: `repeat(${count}, 1fr)`
        },
        ...sx
      }}
    >
      {metrics.map((metric, i) => (
        <Box
          key={i}
          sx={{
            borderRight: {
              xs: 'none',
              sm: count > 1 && i % 2 === 0 ? `1px solid ${theme.palette.grey[200]}` : 'none',
              md: i < count - 1 ? `1px solid ${theme.palette.grey[200]}` : 'none'
            },
            borderBottom: {
              xs: i < count - 1 ? `1px solid ${theme.palette.grey[200]}` : 'none',
              sm: count > 2 && i < count - 2 ? `1px solid ${theme.palette.grey[200]}` : 'none',
              md: 'none'
            },
            bgcolor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            px: { xs: 2, sm: 2.5, md: 2.25, lg: 2.75 },
            py: 1.85,
            minWidth: 0
          }}
        >
          <Stack direction="row" spacing={1.75} alignItems="center" sx={{ width: '100%', minWidth: 0 }}>
            {metric.illustration}
            <Box sx={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
              <Typography
                variant="caption"
                sx={{
                  color: 'grey.500',
                  fontWeight: 500,
                  fontSize: '0.75rem',
                  display: 'block',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}
              >
                {metric.title}
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  color: 'grey.900',
                  mt: 0.25,
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}
              >
                {metric.val}
              </Typography>
            </Box>
          </Stack>
        </Box>
      ))}
    </Box>
  );
}

MetricSegmentBar.propTypes = {
  metrics: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      val: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      illustration: PropTypes.node
    })
  ).isRequired,
  sx: PropTypes.object
};
