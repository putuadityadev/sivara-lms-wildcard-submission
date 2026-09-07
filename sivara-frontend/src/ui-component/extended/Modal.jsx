import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// icons
import CloseIcon from '@mui/icons-material/Close';

// project imports
import AnimateButton from './AnimateButton';

// ==============================|| SIVARA CUSTOM MODAL ||============================== //

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  actions,
  maxWidth = 'sm',
  fullWidth = true,
  disableBackdropClick = false,
  sx = {},
  ...others
}) {
  const theme = useTheme();

  const handleClose = (event, reason) => {
    if (disableBackdropClick && reason === 'backdropClick') {
      return;
    }
    if (onClose) {
      onClose(event, reason);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      scroll="body"
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: 'blur(6px)',
            backgroundColor: 'rgba(18, 25, 38, 0.4)' // custom premium dark backdrop overlay
          }
        }
      }}
      PaperProps={{
        sx: {
          borderRadius: '24px', // matching rounded.lg in DESIGN.md
          p: 2,
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.08)',
          border: `1px solid ${theme.vars?.palette?.grey[200] || theme.palette.grey[200]}`,
          ...sx
        }
      }}
      {...others}
    >
      {/* Header Section */}
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', flexDirection: 'column', pr: 6 }}>
        {title && (
          <Typography
            variant="h3"
            component="span"
            sx={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 700,
              color: 'text.heading',
              lineHeight: 1.3
            }}
          >
            {title}
          </Typography>
        )}
        {subtitle && (
          <Typography
            variant="caption"
            sx={{
              fontFamily: 'Poppins, sans-serif',
              color: 'text.secondary',
              mt: 0.5,
              fontSize: '0.8125rem',
              fontWeight: 400,
              textTransform: 'none',
              letterSpacing: 'normal'
            }}
          >
            {subtitle}
          </Typography>
        )}
        {onClose && (
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              position: 'absolute',
              right: 20,
              top: 20,
              color: 'grey.500',
              bgcolor: 'grey.50',
              borderRadius: '50%',
              p: 1,
              '&:hover': {
                bgcolor: 'grey.100',
                color: 'grey.700'
              }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </DialogTitle>

      {/* Content Section */}
      <DialogContent
        sx={{
          px: 2,
          py: 1,
          fontFamily: 'Poppins, sans-serif',
          color: 'text.primary'
        }}
      >
        {children}
      </DialogContent>

      {/* Actions Section */}
      {actions && (
        <DialogActions sx={{ p: 2, gap: 1.5, justifyContent: 'flex-end' }}>
          {actions}
        </DialogActions>
      )}
    </Dialog>
  );
}

Modal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  title: PropTypes.node,
  subtitle: PropTypes.node,
  children: PropTypes.node,
  actions: PropTypes.node,
  maxWidth: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  fullWidth: PropTypes.bool,
  disableBackdropClick: PropTypes.bool,
  sx: PropTypes.object
};
