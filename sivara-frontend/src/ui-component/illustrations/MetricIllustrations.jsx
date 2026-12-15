// ==============================|| SIVARA LMS METRIC ILLUSTRATIONS ||============================== //

export const StudentIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color?.main || '#673ab7'} opacity="0.06" />
    <circle cx="24" cy="40" r="16" fill={orangeColor || '#ff6b35'} opacity="0.04" />
    <circle cx="50" cy="20" r="2" fill={orangeColor || '#ff6b35'} opacity="0.8" />
    <circle cx="14" cy="24" r="1.5" fill={color?.main || '#673ab7'} opacity="0.6" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="16" width="28" height="32" rx="5" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M18 21C18 18.2386 20.2386 16 23 16H41C43.7614 16 46 18.2386 46 21V24H18V21Z" fill={color?.main || '#673ab7'} />
    <circle cx="32" cy="31" r="5" fill={color?.main || '#673ab7'} opacity="0.2" />
    <path d="M25 43C25 39 29 38 32 38C35 38 39 39 39 43V45H25V43Z" fill={color?.main || '#673ab7'} opacity="0.2" />
    <g transform="translate(38, 30)">
      <circle cx="8" cy="8" r="9" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="7" fill={orangeColor || '#ff6b35'} />
      <path d="M5 8.5L7 10.5L11 6.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const AttendanceIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color?.main || '#673ab7'} opacity="0.06" />
    <circle cx="40" cy="24" r="16" fill={orangeColor || '#ff6b35'} opacity="0.04" />
    <circle cx="16" cy="44" r="1.5" fill={color?.main || '#673ab7'} opacity="0.6" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="16" width="28" height="32" rx="5" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M18 21C18 18.2386 20.2386 16 23 16H41C43.7614 16 46 18.2386 46 21V24H18V21Z" fill={color?.main || '#673ab7'} />
    <rect x="23" y="13" width="2.5" height="5" rx="1" fill={color?.light || '#ede7f6'} />
    <rect x="38.5" y="13" width="2.5" height="5" rx="1" fill={color?.light || '#ede7f6'} />
    <rect x="23" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="30" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="37" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="23" y="36" width="5" height="4" rx="1" fill="#E3E8EF" />
    <rect x="30" y="36" width="5" height="4" rx="1" fill="#E3E8EF" />
    <g transform="translate(34, 30)">
      <circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="8" fill={orangeColor || '#ff6b35'} />
      <path d="M9 12.5L11 14.5L15 10.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const BookIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color?.main || '#673ab7'} opacity="0.06" />
    <circle cx="44" cy="36" r="14" fill={orangeColor || '#ff6b35'} opacity="0.04" />
    <circle cx="20" cy="16" r="2" fill={orangeColor || '#ff6b35'} opacity="0.8" />
    <ellipse cx="32" cy="52" rx="18" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="22" y="16" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M22 16H27V48H22V16Z" fill={color?.main || '#673ab7'} opacity="0.2" />
    <g transform="translate(-4, 4)">
      <rect x="22" y="16" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <path d="M22 16H27V48H22V16Z" fill={color?.main || '#673ab7'} />
      <rect x="31" y="24" width="10" height="2" rx="1" fill="#E3E8EF" />
      <rect x="31" y="29" width="7" height="2" rx="1" fill="#E3E8EF" />
      <rect x="31" y="34" width="9" height="2" rx="1" fill="#E3E8EF" />
    </g>
    <g transform="translate(36, 32)">
      <circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="8" fill={orangeColor || '#ff6b35'} />
      <path d="M7 10H13M10 7V13" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </svg>
);

export const TaskIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color?.main || '#673ab7'} opacity="0.06" />
    <circle cx="20" cy="24" r="16" fill={orangeColor || '#ff6b35'} opacity="0.04" />
    <circle cx="48" cy="48" r="2" fill={color?.main || '#673ab7'} opacity="0.7" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="18" width="28" height="30" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M28 15H36V19H28V15Z" fill={color?.main || '#673ab7'} />
    <circle cx="32" cy="17" r="1" fill="#FFFFFF" />
    <rect x="23" y="26" width="18" height="2.5" rx="1" fill="#E3E8EF" />
    <rect x="23" y="32" width="13" height="2.5" rx="1" fill="#E3E8EF" />
    <rect x="23" y="38" width="16" height="2.5" rx="1" fill="#E3E8EF" />
    <g transform="translate(36, 28)">
      <circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="8" fill={orangeColor || '#ff6b35'} />
      <path d="M7 10L9 12L13 8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const ExamIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color?.main || '#673ab7'} opacity="0.06" />
    <circle cx="44" cy="20" r="14" fill={orangeColor || '#ff6b35'} opacity="0.04" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="16" width="28" height="34" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M18 22C18 18.6863 20.6863 16 24 16H40C43.3137 16 46 18.6863 46 22V24H18V22Z" fill={color?.main || '#673ab7'} />
    <circle cx="24" cy="30" r="2" fill={color?.main || '#673ab7'} />
    <rect x="29" y="29" width="12" height="2" rx="1" fill="#E3E8EF" />
    <circle cx="24" cy="36" r="2" fill={color?.main || '#673ab7'} />
    <rect x="29" y="35" width="12" height="2" rx="1" fill="#E3E8EF" />
    <circle cx="24" cy="42" r="2" fill={color?.main || '#673ab7'} />
    <rect x="29" y="41" width="8" height="2" rx="1" fill="#E3E8EF" />
    <g transform="translate(36, 32)">
      <circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="8" fill={orangeColor || '#ff6b35'} />
      <path d="M7 10L9 12L13 8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const ActiveExamIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={orangeColor || '#ff6b35'} opacity="0.06" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <rect x="18" y="16" width="28" height="34" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <path d="M18 22C18 18.6863 20.6863 16 24 16H40C43.3137 16 46 18.6863 46 22V24H18V22Z" fill={orangeColor || '#ff6b35'} />
    <rect x="24" y="29" width="16" height="2" rx="1" fill="#E3E8EF" />
    <rect x="24" y="35" width="12" height="2" rx="1" fill="#E3E8EF" />
    <rect x="24" y="41" width="14" height="2" rx="1" fill="#E3E8EF" />
    <g transform="translate(34, 30)">
      <circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="8" fill={orangeColor || '#ff6b35'} />
      <path d="M12 8V12L15 14" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const GradeIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill={color?.main || '#673ab7'} opacity="0.06" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <circle cx="32" cy="30" r="16" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <circle cx="32" cy="30" r="13" fill={color?.main || '#673ab7'} opacity="0.1" />
    <path d="M32 20L35 26L41 27L36.5 31.5L38 38L32 34.5L26 38L27.5 31.5L23 27L29 26L32 20Z" fill={color?.main || '#673ab7'} />
    <g transform="translate(36, 32)">
      <circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="8" fill={orangeColor || '#ff6b35'} />
      <text x="10" y="13" fill="#FFFFFF" fontSize="9" fontWeight="bold" textAnchor="middle">A</text>
    </g>
  </svg>
);

export const PassRateIllustration = ({ color, orangeColor }) => (
  <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <circle cx="32" cy="32" r="24" fill="#2e7d32" opacity="0.06" />
    <ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <circle cx="32" cy="30" r="16" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <circle cx="32" cy="30" r="13" fill="#e8f5e9" />
    <path d="M26 30L30 34L38 26" stroke="#2e7d32" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(36, 32)">
      <circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="8" fill={orangeColor || '#ff6b35'} />
      <path d="M7 10L9 12L13 8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);
