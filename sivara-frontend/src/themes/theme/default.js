// ==============================|| SIVARA DESIGN — COLOR TOKENS ||============================== //
// Aligned with DESIGN.md: 60% White Canvas, 30% Deep Purple, 10% Orange Accent

const defaultColor = {
  // paper & background (60% Canvas)
  paper: '#ffffff',

  // primary (Deep Purple — 30% dominant)
  primaryLight: '#ede7f6',
  primary200: '#b39ddb',
  primaryMain: '#673ab7',
  primaryDark: '#5e35b1',
  primary800: '#4527a0',

  // secondary = primary (mirrored per DESIGN.md to prevent visual fragmentation)
  secondaryLight: '#ede7f6',
  secondary200: '#b39ddb',
  secondaryMain: '#673ab7',
  secondaryDark: '#5e35b1',
  secondary800: '#4527a0',

  // ---- SIVARA COLOR BLOCKS (from DESIGN.md) ----
  // Pastel section backgrounds used for editorial rhythm
  blockLime: '#e9f5e1',
  blockLilac: '#ede7f6',
  blockCream: '#fdf6ec',
  blockMint: '#e0f4f1',
  blockPink: '#fce4ec',
  blockCoral: '#fbe9e7',
  blockNavy: '#1a1a4e',

  // ---- SEMANTIC COLORS ----
  // success (readable green for completion badges, success toasts)
  successLight: '#e8f5e9',
  success200: '#a5d6a7',
  successMain: '#43a047',
  successDark: '#2e7d32',

  // error (destructive actions or failed validations)
  errorLight: '#ffcdd2',
  errorMain: '#e53935',
  errorDark: '#b71c1c',

  // orange (10% accent — warm, energetic Sivara accent)
  orangeLight: '#fff3e0',
  orangeMain: '#ff6b35',
  orangeDark: '#e64a19',

  // warning
  warningLight: '#fff8e1',
  warningMain: '#ffb300',
  warningDark: '#ff8f00',

  // grey scale
  grey50: '#f8fafc',
  grey100: '#eef2f6',
  grey200: '#e3e8ef',
  grey300: '#cdd5df',
  grey400: '#9aa4b2',
  grey500: '#697586',
  grey600: '#4b5565',
  grey700: '#364152',
  grey900: '#121926'
};

export default defaultColor;
