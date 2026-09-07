// ==============================|| SIVARA STANDARDIZED METRIC SEGMENT BAR ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import useConfig from 'hooks/useConfig';

/**
 * Standardized Unified Segmented KPI Metric Bar.
 * Used across Classes, Exams, and other modules for clean, calm, consistent visual hierarchy.
 */
export default function MetricSegmentBar({ metrics = [], sx = {} }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  if (!metrics || metrics.length === 0) return null;

  const count = metrics.length;
  const mdCols = count === 4 ? 3 : count === 3 ? 4 : count === 2 ? 6 : 12;

  return (
    <Grid
      container
      sx={{
        border: `1px solid ${theme.palette.grey[200]}`,
        borderRadius: `${borderRadius}px`,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        width: '100%',
        m: 0,
        mb: 2.5,
        ...sx
      }}
    >
      {metrics.map((metric, i) => (
        <Grid
          item
          xs={12}
          sm={6}
          md={mdCols}
          key={i}
          sx={{
            borderRight: {
              xs: 'none',
              md: i < count - 1 ? `1px solid ${theme.palette.grey[200]}` : 'none'
            },
            borderBottom: {
              xs: i < count - 1 ? `1px solid ${theme.palette.grey[200]}` : 'none',
              sm: i < (count > 2 ? 2 : 1) ? `1px solid ${theme.palette.grey[200]}` : 'none',
              md: 'none'
            },
            bgcolor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            px: { xs: 2.5, sm: 3, md: 2.5, lg: 3 },
            py: 2.25
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%' }}>
            {metric.illustration}
            <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
              <Typography
                variant="caption"
                sx={{
                  color: 'grey.500',
                  fontWeight: 500,
                  display: 'block',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}
              >
                {metric.title}
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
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
        </Grid>
      ))}
    </Grid>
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
