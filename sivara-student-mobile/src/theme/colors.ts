// src/theme/colors.ts
// Direct parity with sivara-frontend themes/theme/default.js and Student specs
export const colors = {
  paper: '#ffffff',
  backdrop: '#f1f5f9',
  borderSubtle: '#e2e8f0',

  primary: {
    light: '#ede7f6',
    200: '#b39ddb',
    main: '#673ab7',
    dark: '#5e35b1',
    800: '#4527a0',
  },
  secondary: {
    light: '#ede7f6',
    200: '#b39ddb',
    main: '#673ab7',
    dark: '#5e35b1',
    800: '#4527a0',
  },
  orange: {
    light: '#fff3e0',
    main: '#ff6b35',
    dark: '#e64a19',
  },
  success: {
    light: '#e8f5e9',
    200: '#a5d6a7',
    main: '#43a047',
    dark: '#2e7d32',
  },
  error: {
    light: '#ffcdd2',
    main: '#e53935',
    dark: '#b71c1c',
  },
  warning: {
    light: '#fff8e1',
    main: '#ffb300',
    dark: '#ff8f00',
  },

  grey: {
    50: '#f8fafc',
    100: '#eef2f6',
    200: '#e3e8ef',
    300: '#cdd5df',
    400: '#9aa4b2',
    500: '#697586',
    600: '#4b5565',
    700: '#364152',
    800: '#424242',
    900: '#121926',
  },

  block: {
    lime: '#e9f5e1',
    lilac: '#ede7f6',
    cream: '#fdf6ec',
    mint: '#e0f4f1',
    pink: '#fce4ec',
    coral: '#fbe9e7',
    navy: '#1a1a4e',
  },

  nav: {
    active: '#673ab7',
    inactive: '#94a3b8',
  },

  status: {
    ongoingText: '#c2410c',
    completedKbmText: '#15803d',
    submittedBg: '#f3e8ff',
    submittedText: '#7c3aed',
    examPendingBg: '#fff8e1',
    examPendingText: '#b78103',
    examDoneBg: '#e3f2fd',
    examDoneText: '#1565c0',
    continueBtn: '#f57c00',
  },
} as const;
