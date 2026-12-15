// ==============================|| SIVARA DESIGN — BUTTON OVERRIDES (ROUNDED TIPIS & COMFORTABLE PADDING) ||============================== //
// Standard: Rounded Tipis (8px for regular, 10px large, 6px small).
// Centralized theme component override for pure DRY design with spacious, non-cramped padding.

export default function Button(theme) {
  return {
    MuiButton: {
      defaultProps: {
        disableElevation: true
      },
      styleOverrides: {
        root: {
          borderRadius: '8px',
          minHeight: '42px',
          padding: '10px 22px',
          fontWeight: 600,
          fontSize: '0.875rem',
          textTransform: 'none',
          letterSpacing: '0em',
          transition: 'all 0.18s ease-in-out',
          '&:active': {
            transform: 'scale(0.98)'
          }
        },
        sizeLarge: {
          minHeight: '48px',
          padding: '12px 28px',
          fontSize: '0.95rem',
          borderRadius: '10px'
        },
        sizeSmall: {
          minHeight: '34px',
          padding: '6px 16px',
          fontSize: '0.8125rem',
          borderRadius: '6px'
        },
        contained: {
          '&:hover': {
            boxShadow: '0 3px 10px rgba(103, 58, 183, 0.25)'
          }
        },
        outlined: {
          borderWidth: '1.5px',
          '&:hover': {
            borderWidth: '1.5px'
          }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          padding: '8px',
          transition: 'all 0.18s ease-in-out'
        }
      }
    }
  };
}
