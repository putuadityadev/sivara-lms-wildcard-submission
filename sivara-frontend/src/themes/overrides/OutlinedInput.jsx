// ==============================|| SIVARA DESIGN — OUTLINED INPUT ||============================== //
// DESIGN.md: Form inputs use {rounded.md} = 8px, NOT the card radius of 24px.
// Padding: 12px vertical x 14px horizontal per DESIGN.md spacing spec.

export default function OutlinedInput(theme, borderRadius, outlinedFilled) {
  const inputRadius = 8; // {rounded.md} — always 8px regardless of global borderRadius

  return {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: outlinedFilled ? theme.vars.palette.grey[50] : 'transparent',
          borderRadius: `${inputRadius}px`,

          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.vars.palette.grey[300],
            borderWidth: '1px'   // hairline border per DESIGN.md
          },

          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.vars.palette.primary.main
          },

          '&.MuiInputBase-multiline': {
            padding: 1
          }
        },
        input: {
          fontWeight: 400,
          background: outlinedFilled ? theme.vars.palette.grey[50] : 'transparent',
          padding: '12px 14px',   // {spacing.sm} x 14px per DESIGN.md
          borderRadius: `${inputRadius}px`,

          '&.MuiInputBase-inputSizeSmall': {
            padding: '8px 12px',

            '&.MuiInputBase-inputAdornedStart': {
              paddingLeft: 0
            }
          }
        },
        inputAdornedStart: {
          paddingLeft: 4
        },
        notchedOutline: {
          borderRadius: `${inputRadius}px`
        }
      }
    }
  };
}
