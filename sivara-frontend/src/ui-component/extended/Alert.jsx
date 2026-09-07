import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import MuiAlert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import IconButton from '@mui/material/IconButton';

// icons
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoIcon from '@mui/icons-material/Info';
import ErrorIcon from '@mui/icons-material/Error';
import CloseIcon from '@mui/icons-material/Close';

// ==============================|| SIVARA CUSTOM ALERT ||============================== //

export default function Alert({ severity = 'info', title, children, message, onClose, action, sx = {}, ...others }) {
  const theme = useTheme();

  // Normalize 'message' severity to 'info'
  const finalSeverity = severity === 'message' ? 'info' : severity;

  // Custom icons based on severity
  const getIcon = () => {
    switch (finalSeverity) {
      case 'success':
        return <CheckCircleIcon sx={{ color: 'success.main' }} />;
      case 'warning':
        return <WarningAmberIcon sx={{ color: 'orange.main' }} />;
      case 'error':
        return <ErrorIcon sx={{ color: 'error.main' }} />;
      case 'info':
      default:
        return <InfoIcon sx={{ color: 'primary.main' }} />;
    }
  };

  // Custom colors and border styles mapping
  const getSeverityStyles = () => {
    switch (finalSeverity) {
      case 'success':
        return {
          bgcolor: theme.vars?.palette?.success?.light || 'success.light',
          color: theme.vars?.palette?.success?.dark || 'success.dark',
          border: `1px solid ${theme.vars?.palette?.success?.main || theme.palette.success.main}`,
          '& .MuiAlert-icon': {
            color: 'success.main'
          }
        };
      case 'warning':
        return {
          bgcolor: theme.vars?.palette?.orange?.light || 'orange.light',
          color: theme.vars?.palette?.orange?.dark || 'orange.dark',
          border: `1px solid ${theme.vars?.palette?.orange?.main || theme.palette.orange.main}`,
          '& .MuiAlert-icon': {
            color: 'orange.main'
          }
        };
      case 'error':
        return {
          bgcolor: theme.vars?.palette?.error?.light || 'error.light',
          color: theme.vars?.palette?.error?.dark || 'error.dark',
          border: `1px solid ${theme.vars?.palette?.error?.main || theme.palette.error.main}`,
          '& .MuiAlert-icon': {
            color: 'error.main'
          }
        };
      case 'info':
      default:
        return {
          bgcolor: theme.vars?.palette?.primary?.light || 'primary.light',
          color: theme.vars?.palette?.primary?.dark || 'primary.dark',
          border: `1px solid ${theme.vars?.palette?.primary?.main || theme.palette.primary.main}`,
          '& .MuiAlert-icon': {
            color: 'primary.main'
          }
        };
    }
  };

  const alertContent = children || message;

  return (
    <MuiAlert
      severity={finalSeverity}
      icon={getIcon()}
      sx={{
        borderRadius: '12px',
        fontFamily: 'Poppins, sans-serif',
        fontSize: '0.875rem',
        fontWeight: 500,
        alignItems: 'center',
        boxShadow: 'none',
        py: 1.5,
        px: 2,
        ...getSeverityStyles(),
        ...sx
      }}
      action={
        action ? (
          action
        ) : onClose ? (
          <IconButton
            aria-label="close"
            color="inherit"
            size="small"
            onClick={onClose}
            sx={{
              p: 0.5,
              color: 'inherit',
              opacity: 0.8,
              '&:hover': { opacity: 1 }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        ) : null
      }
      {...others}
    >
      {title && (
        <AlertTitle
          sx={{
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 700,
            fontSize: '0.95rem',
            mb: 0.5,
            color: 'inherit'
          }}
        >
          {title}
        </AlertTitle>
      )}
      {alertContent}
    </MuiAlert>
  );
}

Alert.propTypes = {
  severity: PropTypes.oneOf(['success', 'warning', 'info', 'error', 'message']),
  title: PropTypes.string,
  children: PropTypes.node,
  message: PropTypes.node,
  onClose: PropTypes.func,
  action: PropTypes.node,
  sx: PropTypes.object
};
