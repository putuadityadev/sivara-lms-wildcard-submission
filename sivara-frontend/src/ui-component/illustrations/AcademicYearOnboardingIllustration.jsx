// ==============================|| ACADEMIC YEAR ONBOARDING CARTOON ILLUSTRATION ||============================== //

import React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

/**
 * Cartoon SVG Illustration component for the Academic Year Onboarding Wizard.
 * Features 3 step-specific cartoon illustrations with smooth CSS animations.
 *
 * @param {'welcome'|'config'|'success'} step - Step / scene to render
 * @param {number|string} width - SVG canvas width
 * @param {number|string} height - SVG canvas height
 */
export default function AcademicYearOnboardingIllustration({ step = 'welcome', width = 280, height = 200 }) {
  const theme = useTheme();

  const primaryColor = theme.palette.primary.main || '#673ab7';
  const primaryLight = theme.palette.primary.light || '#ede7f6';
  const primaryDark = theme.palette.primary.dark || '#512da8';
  const lightPurple = theme.palette.primary.light || '#ede7f6';

  const secondaryColor = theme.palette.secondary.main || '#2196f3';
  const secondaryLight = theme.palette.secondary.light || '#e3f2fd';

  const orangeColor = theme.palette.orange?.main || '#ff6b35';
  const orangeLight = theme.palette.orange?.light || '#ffebe6';

  const successColor = theme.palette.success?.main || '#2e7d32';
  const successLight = theme.palette.success?.light || '#e8f5e9';

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        mb: 2,
        '& svg': {
          maxWidth: '100%',
          height: 'auto',
          filter: 'drop-shadow(0 8px 16px rgba(103, 58, 183, 0.08))'
        }
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <style>
          {`
            @keyframes floatOnboard {
              0% { transform: translateY(0px); }
              50% { transform: translateY(-7px); }
              100% { transform: translateY(0px); }
            }
            @keyframes floatSlow {
              0% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-9px) rotate(2deg); }
              100% { transform: translateY(0px) rotate(0deg); }
            }
            @keyframes pulseOnboard {
              0% { transform: scale(1); opacity: 0.8; }
              50% { transform: scale(1.2); opacity: 1; }
              100% { transform: scale(1); opacity: 0.8; }
            }
            @keyframes ringBell {
              0% { transform: rotate(0deg); }
              20% { transform: rotate(-12deg); }
              40% { transform: rotate(10deg); }
              60% { transform: rotate(-8deg); }
              80% { transform: rotate(5deg); }
              100% { transform: rotate(0deg); }
            }
            @keyframes spinSparkle {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            @keyframes confettiFall {
              0% { transform: translateY(-4px) rotate(0deg); opacity: 0.8; }
              50% { transform: translateY(5px) rotate(180deg); opacity: 1; }
              100% { transform: translateY(-4px) rotate(360deg); opacity: 0.8; }
            }
            .floating-main {
              animation: floatOnboard 3.8s ease-in-out infinite;
            }
            .floating-badge {
              animation: floatSlow 3.2s ease-in-out infinite;
            }
            .sparkle-pulse-1 {
              animation: pulseOnboard 2.4s ease-in-out infinite;
              transform-origin: center;
            }
            .sparkle-pulse-2 {
              animation: pulseOnboard 2.4s ease-in-out infinite;
              animation-delay: 1.2s;
              transform-origin: center;
            }
            .bell-ringing {
              animation: ringBell 2.8s ease-in-out infinite;
              transform-origin: top center;
            }
            .confetti-piece {
              animation: confettiFall 3s ease-in-out infinite;
            }
          `}
        </style>

        {/* ===================== AMBIENT BACKGROUND GLOW ===================== */}
        <circle cx="140" cy="100" r="85" fill={primaryColor} opacity="0.05" />
        <circle cx="140" cy="95" r="55" fill={orangeColor} opacity="0.04" />
        <ellipse cx="140" cy="175" rx="65" ry="9" fill="#121926" opacity="0.07" />

        {/* Decorative Stars / Sparkles */}
        <path
          className="sparkle-pulse-1"
          d="M38 45L40.5 50L45.5 50.5L41.5 54L42.5 59L38 56.5L33.5 59L34.5 54L30.5 50.5L35.5 50L38 45Z"
          fill={orangeColor}
          opacity="0.9"
        />
        <path
          className="sparkle-pulse-2"
          d="M242 55L244 59L248 59.5L245 62.5L246 66.5L242 64.5L238 66.5L239 62.5L236 59.5L240 59L242 55Z"
          fill={primaryColor}
          opacity="0.8"
        />
        <circle cx="52" cy="125" r="3.5" fill={secondaryColor} opacity="0.5" className="sparkle-pulse-2" />
        <circle cx="232" cy="130" r="3" fill={orangeColor} opacity="0.6" className="sparkle-pulse-1" />

        {/* ===================== SCENE 1: WELCOME & FOUNDATION ===================== */}
        {step === 'welcome' && (
          <g className="floating-main">
            {/* Cartoon Schoolhouse Base */}
            <rect x="85" y="65" width="110" height="95" rx="14" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2.5" />
            
            {/* Schoolhouse Roof & Pediment */}
            <path
              d="M75 75L140 32L205 75H75Z"
              fill={primaryColor}
              stroke={primaryDark}
              strokeWidth="1.5"
            />

            {/* School Bell Tower */}
            <rect x="125" y="16" width="30" height="22" rx="5" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
            <path d="M122 18L140 6L158 18H122Z" fill={orangeColor} />

            {/* Cartoon Golden Bell */}
            <g className="bell-ringing" transform="translate(140, 24)">
              <path
                d="M-5 4C-5 1 -3 -1 0 -1C3 -1 5 1 5 4C6 8 8 10 9 11H-9C-8 10 -6 8 -5 4Z"
                fill="#FFC107"
                stroke="#FFA000"
                strokeWidth="1.2"
              />
              <circle cx="0" cy="12" r="2" fill="#FFA000" />
            </g>

            {/* School Clock on Facade */}
            <circle cx="140" cy="62" r="13" fill="#FFFFFF" stroke={primaryColor} strokeWidth="2" />
            <circle cx="140" cy="62" r="1.5" fill={primaryDark} />
            <line x1="140" y1="62" x2="140" y2="54" stroke={orangeColor} strokeWidth="2" strokeLinecap="round" />
            <line x1="140" y1="62" x2="146" y2="62" stroke={primaryColor} strokeWidth="1.8" strokeLinecap="round" />

            {/* Main Entrance Door (Cartoon Arch) */}
            <path
              d="M124 160V122C124 113.163 131.163 106 140 106C148.837 106 156 113.163 156 122V160H124Z"
              fill={secondaryLight}
              stroke={secondaryColor}
              strokeWidth="2"
            />
            <circle cx="150" cy="134" r="2.5" fill={secondaryColor} />

            {/* Classroom Windows (Smiling Cartoon Look) */}
            <rect x="96" y="92" width="18" height="22" rx="4" fill={lightPurple} stroke={primaryColor} strokeWidth="1.5" />
            <line x1="105" y1="92" x2="105" y2="114" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="96" y1="103" x2="114" y2="103" stroke="#FFFFFF" strokeWidth="1.5" />

            <rect x="166" y="92" width="18" height="22" rx="4" fill={lightPurple} stroke={primaryColor} strokeWidth="1.5" />
            <line x1="175" y1="92" x2="175" y2="114" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="166" y1="103" x2="184" y2="103" stroke="#FFFFFF" strokeWidth="1.5" />

            {/* Floating Academic Cap Badge on Left */}
            <g className="floating-badge" transform="translate(48, 80)">
              <circle cx="18" cy="18" r="22" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              <circle cx="18" cy="18" r="17" fill={primaryLight} />
              {/* Mortarboard */}
              <polygon points="18,8 30,14 18,20 6,14" fill={primaryColor} />
              <path d="M12 18V23C12 25 14.5 27 18 27C21.5 27 24 25 24 23V18" fill={primaryColor} />
              {/* Tassel */}
              <line x1="28" y1="15" x2="29" y2="22" stroke={orangeColor} strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="29" cy="22.5" r="1.5" fill={orangeColor} />
            </g>

            {/* Floating Calendar Badge on Right */}
            <g className="floating-badge" transform="translate(202, 85)">
              <circle cx="18" cy="18" r="22" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              <circle cx="18" cy="18" r="17" fill={orangeLight} />
              {/* Mini Calendar */}
              <rect x="9" y="8" width="18" height="18" rx="4" fill="#FFFFFF" stroke={orangeColor} strokeWidth="1.5" />
              <path d="M9 13H27" stroke={orangeColor} strokeWidth="1.5" />
              <line x1="13" y1="6" x2="13" y2="9" stroke={primaryColor} strokeWidth="1.5" strokeLinecap="round" />
              <line x1="23" y1="6" x2="23" y2="9" stroke={primaryColor} strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="18" cy="19" r="2" fill={orangeColor} />
            </g>
          </g>
        )}

        {/* ===================== SCENE 2: CONFIG & SETUP ===================== */}
        {step === 'config' && (
          <g className="floating-main">
            {/* Giant Binder / Desk Calendar */}
            <rect x="65" y="45" width="150" height="120" rx="16" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2.5" />

            {/* Binder Header with Deep Purple Gradient Fill */}
            <path
              d="M65 61C65 52.1634 72.1634 45 81 45H199C207.837 45 215 52.1634 215 61V72H65V61Z"
              fill={primaryColor}
            />

            {/* Metallic Ring Binders on Top */}
            <rect x="88" y="36" width="8" height="16" rx="4" fill="#B39DDB" stroke="#FFFFFF" strokeWidth="1.5" />
            <rect x="136" y="36" width="8" height="16" rx="4" fill="#B39DDB" stroke="#FFFFFF" strokeWidth="1.5" />
            <rect x="184" y="36" width="8" height="16" rx="4" fill="#B39DDB" stroke="#FFFFFF" strokeWidth="1.5" />

            {/* Semester Tabs (Ganjil & Genap) */}
            <g transform="translate(85, 84)">
              <rect x="0" y="0" width="50" height="22" rx="6" fill={orangeLight} stroke={orangeColor} strokeWidth="1.5" />
              <text x="25" y="15" textAnchor="middle" fill={orangeColor} fontSize="10" fontWeight="bold" fontFamily="sans-serif">
                GANJIL
              </text>
            </g>
            <g transform="translate(145, 84)">
              <rect x="0" y="0" width="50" height="22" rx="6" fill={secondaryLight} stroke={secondaryColor} strokeWidth="1.5" />
              <text x="25" y="15" textAnchor="middle" fill={secondaryColor} fontSize="10" fontWeight="bold" fontFamily="sans-serif">
                GENAP
              </text>
            </g>

            {/* Calendar Grid Representation */}
            <g transform="translate(85, 118)">
              {/* Row 1 */}
              <circle cx="10" cy="10" r="5" fill={primaryLight} />
              <circle cx="30" cy="10" r="5" fill={primaryLight} />
              <circle cx="50" cy="10" r="5" fill={primaryLight} />
              <circle cx="70" cy="10" r="5" fill={orangeColor} />
              <circle cx="90" cy="10" r="5" fill={primaryLight} />
              {/* Row 2 */}
              <circle cx="10" cy="28" r="5" fill={primaryLight} />
              <circle cx="30" cy="28" r="5" fill={primaryLight} />
              <circle cx="50" cy="28" r="5" fill={primaryColor} />
              <circle cx="70" cy="28" r="5" fill={primaryLight} />
              <circle cx="90" cy="28" r="5" fill={primaryLight} />
            </g>

            {/* Cheerful Mascot Pencil on the Right */}
            <g className="floating-badge" transform="translate(205, 75) rotate(15)">
              {/* Pencil Body */}
              <rect x="8" y="16" width="14" height="42" rx="4" fill="#FFC107" stroke="#FFA000" strokeWidth="1.5" />
              {/* Pencil Eraser */}
              <rect x="8" y="6" width="14" height="12" rx="3" fill="#FF8A80" stroke="#FF5252" strokeWidth="1.5" />
              <rect x="8" y="14" width="14" height="4" fill="#E0E0E0" />
              {/* Pencil Tip */}
              <polygon points="8,58 15,72 22,58" fill="#FFE082" stroke="#FFA000" strokeWidth="1.2" />
              <polygon points="12,66 15,72 18,66" fill="#424242" />
              {/* Pencil Face */}
              <circle cx="12" cy="30" r="1.5" fill="#212121" />
              <circle cx="18" cy="30" r="1.5" fill="#212121" />
              <path d="M12 36C12 38 18 38 18 36" stroke="#212121" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Settings Gear on the Left */}
            <g className="sparkle-pulse-2" transform="translate(42, 95)">
              <circle cx="16" cy="16" r="18" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              <circle cx="16" cy="16" r="14" fill={primaryLight} />
              <path
                d="M16 11V13M16 19V21M11 16H13M19 16H21M12.5 12.5L14 14M18 18L19.5 19.5M12.5 19.5L14 18M18 14L19.5 12.5"
                stroke={primaryColor}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="16" cy="16" r="3" fill="#FFFFFF" stroke={primaryColor} strokeWidth="1.5" />
            </g>
          </g>
        )}

        {/* ===================== SCENE 3: CELEBRATION & READY ===================== */}
        {step === 'success' && (
          <g className="floating-main">
            {/* Confetti Sparks Flying */}
            <rect className="confetti-piece" x="50" y="45" width="8" height="4" rx="1.5" fill={orangeColor} transform="rotate(30 50 45)" />
            <rect className="confetti-piece" x="220" y="40" width="7" height="4" rx="1.5" fill={primaryColor} transform="rotate(-25 220 40)" />
            <circle className="confetti-piece" cx="65" cy="75" r="3" fill={secondaryColor} />
            <circle className="confetti-piece" cx="215" cy="85" r="3.5" fill={successColor} />
            <rect className="confetti-piece" x="80" y="32" width="6" height="3" rx="1" fill="#FFC107" transform="rotate(45 80 32)" />
            <rect className="confetti-piece" x="195" y="35" width="6" height="3" rx="1" fill="#FF4081" transform="rotate(-40 195 35)" />

            {/* Golden Celebration Trophy Cup */}
            <g transform="translate(100, 52)">
              {/* Trophy Base */}
              <rect x="25" y="85" width="30" height="14" rx="4" fill="#37474F" stroke="#263238" strokeWidth="1.5" />
              <rect x="35" y="70" width="10" height="18" fill="#FFC107" stroke="#FFA000" strokeWidth="1.5" />
              <ellipse cx="40" cy="70" rx="12" ry="4" fill="#FFA000" />

              {/* Trophy Cup Body */}
              <path
                d="M18 18C18 42 30 54 40 54C50 54 62 42 62 18H18Z"
                fill="#FFD54F"
                stroke="#FFA000"
                strokeWidth="2"
              />
              <ellipse cx="40" cy="18" rx="22" ry="5" fill="#FFE082" stroke="#FFA000" strokeWidth="1.5" />

              {/* Trophy Handles */}
              <path
                d="M18 24C10 24 6 30 6 36C6 44 14 46 22 44"
                stroke="#FFA000"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M62 24C70 24 74 30 74 36C74 44 66 46 58 44"
                stroke="#FFA000"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />

              {/* Smiling Star on Trophy Face */}
              <path
                d="M40 28L42 33L47 33.5L43 37L44 42L40 39.5L36 42L37 37L33 33.5L38 33L40 28Z"
                fill="#FFFFFF"
              />
            </g>

            {/* Glowing Green Success Checkmark Medal */}
            <g className="floating-badge" transform="translate(140, 42)">
              <circle cx="0" cy="0" r="22" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="2" />
              <circle cx="0" cy="0" r="18" fill={successColor} />
              <path
                d="M-7 0L-2 5L7 -4"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Cartoon School Shield / Banner Below */}
            <g transform="translate(85, 145)">
              <rect x="0" y="0" width="110" height="24" rx="12" fill={primaryLight} stroke={primaryColor} strokeWidth="1.5" />
              <text x="55" y="16" textAnchor="middle" fill={primaryColor} fontSize="11" fontWeight="bold" fontFamily="sans-serif">
                ✨ SEKOLAH SIAP DIGUNAKAN
              </text>
            </g>
          </g>
        )}
      </svg>
    </Box>
  );
}

AcademicYearOnboardingIllustration.propTypes = {
  step: PropTypes.oneOf(['welcome', 'config', 'success']),
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
};

