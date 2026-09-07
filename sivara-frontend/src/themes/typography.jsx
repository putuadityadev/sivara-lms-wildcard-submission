// ==============================|| SIVARA DESIGN — TYPOGRAPHY ||============================== //
// Aligned strictly with DESIGN.md typography hierarchy (Poppins exclusively)

export default function Typography(fontFamily) {
  return {
    fontFamily,
    // Display — Hero dashboard titles, welcome banners (34px / 2.125rem)
    h1: {
      fontSize: '2.125rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.1
    },
    // Section opener headlines (28px / 1.75rem)
    h2: {
      fontSize: '1.75rem',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      lineHeight: 1.15
    },
    // Major card titles, course titles (22px / 1.375rem)
    h3: {
      fontSize: '1.375rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
      lineHeight: 1.3
    },
    // Sub-card titles, widget headers (18px / 1.125rem)
    h4: {
      fontSize: '1.125rem',
      fontWeight: 600,
      letterSpacing: '-0.005em',
      lineHeight: 1.4
    },
    h5: {
      fontSize: '1rem',
      fontWeight: 500,
      lineHeight: 1.45
    },
    h6: {
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.5
    },
    // Emphasized body text, active menu labels (14px / 0.875rem)
    subtitle1: {
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.45
    },
    // Secondary subtitle / caption labels (12px / 0.75rem)
    subtitle2: {
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: 1.5
    },
    // Default body reading text (14px / 0.875rem)
    body1: {
      fontSize: '0.875rem',
      fontWeight: 400,
      lineHeight: 1.45
    },
    // Smaller list items, secondary text (13px / 0.8125rem)
    body2: {
      fontSize: '0.8125rem',
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: '0em'
    },
    // Pill buttons, no uppercase transform (14px / 0.875rem)
    button: {
      textTransform: 'none',
      fontWeight: 500,
      letterSpacing: '0em'
    },
    // Meta information, timestamps, tags (12px / 0.75rem)
    caption: {
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: 1.0,
      letterSpacing: '0.06em' // positive tracking per DESIGN.md
    },
    overline: {
      fontSize: '0.6875rem',
      fontWeight: 500,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      lineHeight: 1.3
    }
  };
}
