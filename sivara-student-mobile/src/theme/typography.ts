// src/theme/typography.ts
export const fontFamily = {
  400: 'Poppins_400Regular',
  500: 'Poppins_500Medium',
  600: 'Poppins_600SemiBold',
  700: 'Poppins_700Bold',
} as const;

export type FontWeightKey = keyof typeof fontFamily;

export const font = (
  weight: FontWeightKey,
  size: number,
  lineHeight?: number
) => ({
  fontFamily: fontFamily[weight],
  fontSize: size,
  ...(lineHeight ? { lineHeight } : null),
});

export const typography = {
  h1: { fontFamily: fontFamily[600], fontSize: 34, lineHeight: 40 },
  h2: { fontFamily: fontFamily[600], fontSize: 28, lineHeight: 34 },
  h3: { fontFamily: fontFamily[600], fontSize: 22, lineHeight: 28 },
  h4: { fontFamily: fontFamily[600], fontSize: 18, lineHeight: 24 },
  h5: { fontFamily: fontFamily[500], fontSize: 16, lineHeight: 22 },
  h6: { fontFamily: fontFamily[500], fontSize: 14, lineHeight: 20 },
  body1: { fontFamily: fontFamily[400], fontSize: 14, lineHeight: 20 },
  body2: { fontFamily: fontFamily[400], fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fontFamily[400], fontSize: 12, lineHeight: 16 },
  captionBold: { fontFamily: fontFamily[600], fontSize: 12, lineHeight: 16 },
  tiny: { fontFamily: fontFamily[500], fontSize: 11, lineHeight: 14 },
} as const;
