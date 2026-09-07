import React from 'react';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

export default function NoScheduleIllustration() {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main; // #673ab7
  const orangeColor = theme.palette.orange?.main || '#ff6b35';
  const lightPurple = theme.palette.primary.light || '#ede7f6';

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        mb: 2,
        '& svg': {
          maxWidth: '100%',
          height: 'auto'
        }
      }}
    >
      <svg
        width="240"
        height="180"
        viewBox="0 0 240 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <style>
          {`
            @keyframes float {
              0% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
              100% { transform: translateY(0px); }
            }
            @keyframes pulse {
              0% { transform: scale(1); opacity: 0.8; }
              50% { transform: scale(1.15); opacity: 1; }
              100% { transform: scale(1); opacity: 0.8; }
            }
            .floating-main {
              animation: float 4s ease-in-out infinite;
            }
            .pulsing-star {
              animation: pulse 2.5s ease-in-out infinite;
              transform-origin: center;
            }
            .pulsing-star-delay {
              animation: pulse 2.5s ease-in-out infinite;
              animation-delay: 1.2s;
              transform-origin: center;
            }
          `}
        </style>

        {/* Background Soft Glow Circle */}
        <circle cx="120" cy="90" r="70" fill={primaryColor} opacity="0.04" />
        <circle cx="120" cy="90" r="50" fill={orangeColor} opacity="0.03" />

        {/* Decorative Floating Sparkles / Stars */}
        {/* Star 1 (Orange) */}
        <path
          className="pulsing-star"
          d="M45 40L47.5 45L52.5 45.5L48.5 49L49.5 54L45 51.5L40.5 54L41.5 49L37.5 45.5L42.5 45L45 40Z"
          fill={orangeColor}
          opacity="0.9"
        />
        {/* Star 2 (Purple) */}
        <path
          className="pulsing-star-delay"
          d="M195 120L197 124L201 124.5L198 127.5L199 131.5L195 129.5L191 131.5L192 127.5L189 124.5L193 124L195 120Z"
          fill={primaryColor}
          opacity="0.6"
        />
        {/* Tiny Dot 1 */}
        <circle cx="60" cy="110" r="3" fill={primaryColor} opacity="0.4" className="pulsing-star-delay" />
        {/* Tiny Dot 2 */}
        <circle cx="170" cy="50" r="2.5" fill={orangeColor} opacity="0.6" className="pulsing-star" />

        {/* Main Floating Group */}
        <g className="floating-main">
          {/* Shadow beneath calendar */}
          <ellipse cx="120" cy="148" rx="45" ry="6" fill="#121926" opacity="0.06" />

          {/* Calendar Body */}
          {/* Card Back */}
          <rect x="75" y="45" width="90" height="90" rx="12" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
          
          {/* Calendar Header (Deep Purple) */}
          <path d="M75 57C75 50.3726 80.3726 45 87 45H153C159.627 45 165 50.3726 165 57V68H75V57Z" fill={primaryColor} />
          
          {/* Binder Rings */}
          <rect x="90" y="38" width="6" height="12" rx="3" fill="#B39DDB" />
          <rect x="144" y="38" width="6" height="12" rx="3" fill="#B39DDB" />

          {/* Calendar Content lines */}
          <rect x="90" y="80" width="60" height="6" rx="3" fill="#E3E8EF" />
          <rect x="90" y="94" width="40" height="6" rx="3" fill="#E3E8EF" />
          <rect x="90" y="108" width="50" height="6" rx="3" fill="#E3E8EF" />

          {/* Big Orange Warning/Question Circle on Calendar */}
          <circle cx="140" cy="105" r="16" fill={orangeColor} />
          {/* Exclamation point inside circle */}
          <rect x="138" y="95" width="4" height="12" rx="2" fill="#FFFFFF" />
          <circle cx="140" cy="113" r="2" fill="#FFFFFF" />

          {/* Mini Clock Icon on the side */}
          <g transform="translate(60, 100)">
            <circle cx="15" cy="15" r="18" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
            <circle cx="15" cy="15" r="14" fill={lightPurple} />
            {/* Clock hands */}
            <line x1="15" y1="15" x2="15" y2="9" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
            <line x1="15" y1="15" x2="20" y2="15" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
            <circle cx="15" cy="15" r="2" fill={primaryColor} />
          </g>
        </g>
      </svg>
    </Box>
  );
}
