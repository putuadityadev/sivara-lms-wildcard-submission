import React from 'react';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

// ==============================|| ATTENDANCE COMPLETED / ALL RECORDED ILLUSTRATION ||============================== //

export default function AttendanceCompletedIllustration() {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main || '#673ab7';
  const successColor = '#2e7d32'; // emerald green
  const lightGreen = '#e8f5e9';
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
            @keyframes floatCompleted {
              0% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
              100% { transform: translateY(0px); }
            }
            @keyframes pulseCompleted {
              0% { transform: scale(1); opacity: 0.85; }
              50% { transform: scale(1.15); opacity: 1; }
              100% { transform: scale(0.85); }
            }
            .floating-completed {
              animation: floatCompleted 4s ease-in-out infinite;
            }
            .pulsing-green-star {
              animation: pulseCompleted 2.5s ease-in-out infinite;
              transform-origin: center;
            }
            .pulsing-purple-star {
              animation: pulseCompleted 2.5s ease-in-out infinite;
              animation-delay: 1.2s;
              transform-origin: center;
            }
          `}
        </style>

        {/* Background Soft Glow Circles */}
        <circle cx="120" cy="90" r="72" fill={successColor} opacity="0.05" />
        <circle cx="120" cy="90" r="52" fill={primaryColor} opacity="0.04" />

        {/* Decorative Floating Sparkles / Stars */}
        {/* Star 1 (Green) */}
        <path
          className="pulsing-green-star"
          d="M45 38L47.5 43L52.5 43.5L48.5 47L49.5 52L45 49.5L40.5 52L41.5 47L37.5 43.5L42.5 43L45 38Z"
          fill={successColor}
          opacity="0.9"
        />
        {/* Star 2 (Purple) */}
        <path
          className="pulsing-purple-star"
          d="M195 120L197 124L201 124.5L198 127.5L199 131.5L195 129.5L191 131.5L192 127.5L189 124.5L193 124L195 120Z"
          fill={primaryColor}
          opacity="0.65"
        />
        {/* Sparkle Dots */}
        <circle cx="58" cy="115" r="3" fill={successColor} opacity="0.5" className="pulsing-green-star" />
        <circle cx="178" cy="46" r="3.5" fill={primaryColor} opacity="0.5" className="pulsing-purple-star" />
        <circle cx="198" cy="80" r="2" fill={successColor} opacity="0.6" />

        {/* Main Floating Group */}
        <g className="floating-completed">
          {/* Shadow beneath calendar */}
          <ellipse cx="120" cy="150" rx="46" ry="6" fill="#121926" opacity="0.06" />

          {/* Calendar Body Back */}
          <rect x="75" y="45" width="90" height="90" rx="12" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />

          {/* Calendar Header (Vibrant Purple to Green Gradient or Deep Purple) */}
          <path d="M75 57C75 50.3726 80.3726 45 87 45H153C159.627 45 165 50.3726 165 57V68H75V57Z" fill={primaryColor} />

          {/* Binder Rings */}
          <rect x="90" y="38" width="6" height="12" rx="3" fill="#B39DDB" />
          <rect x="144" y="38" width="6" height="12" rx="3" fill="#B39DDB" />

          {/* Calendar Content Lines */}
          <rect x="90" y="78" width="56" height="5" rx="2.5" fill="#E8F5E9" />
          <rect x="90" y="90" width="42" height="5" rx="2.5" fill="#E8F5E9" />
          <rect x="90" y="102" width="32" height="5" rx="2.5" fill="#E8F5E9" />

          {/* Checkmark Rows on Calendar */}
          <circle cx="95" cy="118" r="4" fill={lightGreen} />
          <path d="M93 118L94.5 119.5L97.5 116.5" stroke={successColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          
          <circle cx="108" cy="118" r="4" fill={lightGreen} />
          <path d="M106 118L107.5 119.5L110.5 116.5" stroke={successColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          <circle cx="121" cy="118" r="4" fill={lightGreen} />
          <path d="M119 118L120.5 119.5L123.5 116.5" stroke={successColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Big Emerald Green Verified Checkmark Circle */}
          <circle cx="142" cy="104" r="18" fill={successColor} />
          <circle cx="142" cy="104" r="22" stroke={successColor} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.5" />
          {/* White Checkmark */}
          <path
            d="M135 104L139.5 108.5L149 99"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Mini Badge on the side (Students attendance done) */}
          <g transform="translate(56, 96)">
            <rect x="0" y="0" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
            <rect x="2" y="2" width="24" height="24" rx="6" fill={lightPurple} />
            {/* Student list icon */}
            <path d="M8 10H14M8 14H18M8 18H16" stroke={primaryColor} strokeWidth="1.8" strokeLinecap="round" />
            {/* Tiny green check on badge corner */}
            <circle cx="23" cy="7" r="5" fill={successColor} />
            <path d="M21 7L22.5 8.5L25 6" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
    </Box>
  );
}
