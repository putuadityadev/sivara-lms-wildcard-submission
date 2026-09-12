// ==============================|| EMPTY STATE ILLUSTRATION (SIVARA LMS) ||============================== //

import React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

/**
 * Modern animated SVG Empty State illustration matching the style
 * of NoScheduleIllustration and AttendanceCompletedIllustration.
 *
 * @param {'materials'|'students'|'assignments'|'sessions'|'generic'} type - Type of empty state
 */
export default function EmptyStateIllustration({ type = 'generic', width = 240, height = 180 }) {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main || '#673ab7';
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
        width={width}
        height={height}
        viewBox="0 0 240 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <style>
          {`
            @keyframes floatEmpty {
              0% { transform: translateY(0px); }
              50% { transform: translateY(-7px); }
              100% { transform: translateY(0px); }
            }
            @keyframes pulseEmpty {
              0% { transform: scale(1); opacity: 0.7; }
              50% { transform: scale(1.18); opacity: 1; }
              100% { transform: scale(1); opacity: 0.7; }
            }
            .floating-empty {
              animation: floatEmpty 3.8s ease-in-out infinite;
            }
            .pulsing-star-empty {
              animation: pulseEmpty 2.4s ease-in-out infinite;
              transform-origin: center;
            }
            .pulsing-star-delay-empty {
              animation: pulseEmpty 2.4s ease-in-out infinite;
              animation-delay: 1.2s;
              transform-origin: center;
            }
          `}
        </style>

        {/* Ambient Glows */}
        <circle cx="120" cy="90" r="75" fill={primaryColor} opacity="0.04" />
        <circle cx="120" cy="90" r="50" fill={orangeColor} opacity="0.03" />

        {/* Floating Sparkles & Decorative Stars */}
        <path
          className="pulsing-star-empty"
          d="M45 42L47.5 47L52.5 47.5L48.5 51L49.5 56L45 53.5L40.5 56L41.5 51L37.5 47.5L42.5 47L45 42Z"
          fill={orangeColor}
          opacity="0.85"
        />
        <path
          className="pulsing-star-delay-empty"
          d="M195 115L197 119L201 119.5L198 122.5L199 126.5L195 124.5L191 126.5L192 122.5L189 119.5L193 119L195 115Z"
          fill={primaryColor}
          opacity="0.65"
        />
        <circle cx="55" cy="115" r="3" fill={primaryColor} opacity="0.4" className="pulsing-star-delay-empty" />
        <circle cx="178" cy="46" r="2.5" fill={orangeColor} opacity="0.6" className="pulsing-star-empty" />

        {/* Main Floating Graphics Group */}
        <g className="floating-empty">
          {/* Soft Ground Shadow */}
          <ellipse cx="120" cy="150" rx="48" ry="6.5" fill="#121926" opacity="0.07" />

          {/* Type: MATERIALS */}
          {type === 'materials' && (
            <g>
              {/* Back Card (Folder/Paper 1) */}
              <rect x="74" y="48" width="92" height="88" rx="12" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              <path d="M74 60C74 53.3726 79.3726 48 86 48H154C160.627 48 166 53.3726 166 60V70H74V60Z" fill={primaryColor} />
              <rect x="90" y="80" width="60" height="5" rx="2.5" fill="#E3E8EF" />
              <rect x="90" y="93" width="45" height="5" rx="2.5" fill="#E3E8EF" />
              <rect x="90" y="106" width="52" height="5" rx="2.5" fill="#E3E8EF" />

              {/* Foreground Document Icon */}
              <g transform="translate(130, 88)">
                <circle cx="16" cy="16" r="22" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
                <circle cx="16" cy="16" r="18" fill={lightPurple} />
                <path d="M11 12H21M11 16H21M11 20H17" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
              </g>

              {/* Accent Orange Plus / Empty badge */}
              <g transform="translate(60, 85)">
                <circle cx="14" cy="14" r="16" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
                <circle cx="14" cy="14" r="13" fill={orangeColor} />
                <path d="M10 14H18M14 10V18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>
          )}

          {/* Type: STUDENTS */}
          {type === 'students' && (
            <g>
              {/* Card Base */}
              <rect x="75" y="45" width="90" height="92" rx="12" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              <path d="M75 57C75 50.3726 80.3726 45 87 45H153C159.627 45 165 50.3726 165 57V68H75V57Z" fill={primaryColor} />

              {/* User Avatar Silhouette */}
              <circle cx="120" cy="85" r="14" fill={lightPurple} stroke={primaryColor} strokeWidth="1.5" />
              <path d="M102 118C102 108 110 106 120 106C130 106 138 108 138 118V122H102V118Z" fill={lightPurple} stroke={primaryColor} strokeWidth="1.5" />

              {/* Search magnifier badge on side */}
              <g transform="translate(142, 98)">
                <circle cx="14" cy="14" r="15" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
                <circle cx="14" cy="14" r="12" fill={orangeColor} />
                <path d="M11 11A3.5 3.5 0 1 0 16 16M15 15L19 19" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" />
              </g>
            </g>
          )}

          {/* Type: ASSIGNMENTS */}
          {type === 'assignments' && (
            <g>
              {/* Clipboard Body */}
              <rect x="76" y="48" width="88" height="92" rx="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              {/* Clip Top */}
              <rect x="102" y="42" width="36" height="12" rx="4" fill={primaryColor} />
              <rect x="112" y="46" width="16" height="4" rx="2" fill="#FFFFFF" />

              {/* Checklist rows */}
              <rect x="92" y="70" width="10" height="10" rx="3" fill={lightPurple} stroke={primaryColor} strokeWidth="1.5" />
              <rect x="108" y="73" width="44" height="4" rx="2" fill="#E3E8EF" />

              <rect x="92" y="88" width="10" height="10" rx="3" fill={lightPurple} stroke={primaryColor} strokeWidth="1.5" />
              <rect x="108" y="91" width="36" height="4" rx="2" fill="#E3E8EF" />

              <rect x="92" y="106" width="10" height="10" rx="3" fill={lightPurple} stroke={primaryColor} strokeWidth="1.5" />
              <rect x="108" y="109" width="40" height="4" rx="2" fill="#E3E8EF" />

              {/* Add / Pencil badge */}
              <g transform="translate(138, 96)">
                <circle cx="14" cy="14" r="16" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
                <circle cx="14" cy="14" r="13" fill={orangeColor} />
                <path d="M10 14H18M14 10V18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>
          )}

          {/* Type: SESSIONS / GENERIC */}
          {(type === 'sessions' || type === 'generic') && (
            <g>
              <rect x="75" y="46" width="90" height="90" rx="12" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              <path d="M75 58C75 51.3726 80.3726 46 87 46H153C159.627 46 165 51.3726 165 58V69H75V58Z" fill={primaryColor} />
              <rect x="90" y="39" width="6" height="12" rx="3" fill="#B39DDB" />
              <rect x="144" y="39" width="6" height="12" rx="3" fill="#B39DDB" />

              <rect x="90" y="82" width="60" height="6" rx="3" fill="#E3E8EF" />
              <rect x="90" y="96" width="40" height="6" rx="3" fill="#E3E8EF" />
              <rect x="90" y="110" width="50" height="6" rx="3" fill="#E3E8EF" />

              {/* Mini Clock on the side */}
              <g transform="translate(136, 92)">
                <circle cx="14" cy="14" r="16" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
                <circle cx="14" cy="14" r="13" fill={orangeColor} />
                <line x1="14" y1="14" x2="14" y2="8.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                <line x1="14" y1="14" x2="19" y2="14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>
          )}
        </g>
      </svg>
    </Box>
  );
}

EmptyStateIllustration.propTypes = {
  type: PropTypes.oneOf(['materials', 'students', 'assignments', 'sessions', 'generic']),
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
};
