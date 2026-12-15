import Box from '@mui/material/Box';

// Common CSS animation styles used across all subject illustrations
const commonStyles = `
  @keyframes float-slow {
    0% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-5px) rotate(1deg); }
    100% { transform: translateY(0px) rotate(0deg); }
  }
  @keyframes float-medium {
    0% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-7px) rotate(-1.5deg); }
    100% { transform: translateY(0px) rotate(0deg); }
  }
  @keyframes float-bubble {
    0% { transform: translateY(0px) scale(0.9); opacity: 0.3; }
    50% { transform: translateY(-10px) scale(1.1); opacity: 0.8; }
    100% { transform: translateY(-20px) scale(0.9); opacity: 0; }
  }
  @keyframes pulse-slow {
    0% { transform: scale(1); opacity: 0.8; }
    50% { transform: scale(1.05); opacity: 1; }
    100% { transform: scale(1); opacity: 0.8; }
  }
  .art-float-slow {
    animation: float-slow 5s ease-in-out infinite;
    transform-origin: 75px 60px;
  }
  .art-float-medium {
    animation: float-medium 4s ease-in-out infinite;
    transform-origin: 75px 60px;
  }
  .art-pulse {
    animation: pulse-slow 3s ease-in-out infinite;
    transform-origin: 75px 60px;
  }
  .bubble-1 {
    animation: float-bubble 3.5s infinite ease-in-out;
  }
  .bubble-2 {
    animation: float-bubble 4.5s infinite ease-in-out;
    animation-delay: 1.5s;
  }
`;

function IllustrationWrapper({ children, height = 120 }) {
  return (
    <Box
      sx={{
        width: '100%',
        height: height,
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
        bgcolor: 'background.paper',
        '& svg': {
          width: '100%',
          height: '100%',
          display: 'block'
        }
      }}
    >
      <style>{commonStyles}</style>
      {children}
    </Box>
  );
}

// 1. SCIENCE / IPA (Green gradient, beaker flask, DNA helix, floating bubbles)
export function ScienceIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        {/* Background gradient */}
        <defs>
          <linearGradient id="sci-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0f5132" />
            <stop offset="1" stopColor="#198754" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#sci-bg)" />

        {/* Drop Shadow for floating elements */}
        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Animated bubbles floating up on the left */}
        <circle cx="72" cy="55" r="3" fill="#ffffff" opacity="0.6" className="bubble-1" />
        <circle cx="82" cy="48" r="2.5" fill="#ffffff" opacity="0.5" className="bubble-2" />
        <circle cx="64" cy="52" r="2" fill="#ffffff" opacity="0.4" className="bubble-1" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-slow">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Microscope / Test Tube backing */}
            <path d="M52 82V52H57V82H52Z" fill="#ffffff" opacity="0.2" />
            
            {/* Beaker Flask (White/Translucent) */}
            <path d="M67 42H83M71 42V56L56 84C54 88 57 92 61 92H89C94 92 97 88 95 84L80 56V42" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {/* Bubbling liquid inside */}
            <path d="M59 78L63 86H87L91 78C91 78 84 81 75 81C66 81 59 78 59 78Z" fill="#a3cfbb" opacity="0.85" />
            
            {/* DNA Strand */}
            <path d="M102 45C106 50 110 58 106 66C102 74 98 82 102 86" stroke="#a3cfbb" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            <path d="M110 45C106 50 102 58 106 66C110 74 114 82 110 86" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <line x1="104" y1="50" x2="108" y2="50" stroke="#ffffff" opacity="0.6" />
            <line x1="103" y1="60" x2="109" y2="60" stroke="#ffffff" opacity="0.6" />
            <line x1="103" y1="71" x2="109" y2="71" stroke="#ffffff" opacity="0.6" />
            <line x1="104" y1="81" x2="108" y2="81" stroke="#ffffff" opacity="0.6" />
          </g>
        </g>

        {/* Abstract design elements on the right */}
        <path d="M220 30C240 45 260 30 280 55" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.2" />
        <circle cx="250" cy="75" r="10" stroke="#ffffff" strokeWidth="1" opacity="0.15" />
      </svg>
    </IllustrationWrapper>
  );
}

// 2. MATHEMATICS / MATEMATIKA (Orange/Yellow gradient, open math book, rulers, compass)
export function MathIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="math-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#d05a04" />
            <stop offset="1" stopColor="#e87c1e" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#math-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-medium">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Triangle Ruler */}
            <polygon points="42,88 82,88 42,48" fill="#ffe0b2" stroke="#ffffff" strokeWidth="2" opacity="0.9" />
            <polygon points="47,83 69,83 47,61" fill="url(#math-bg)" />

            {/* Open Book */}
            <path d="M75 86C68 81 56 81 50 86V50C56 45 68 45 75 50M75 86C82 81 94 81 100 86V50C94 45 82 45 75 50M75 50V86" fill="#ffffff" stroke="#ffffff" strokeWidth="2" />
            
            {/* Compass Tool & Pi Symbol */}
            <path d="M96 42C99 42 102 45 102 48C102 53 96 63 96 63C96 63 90 53 90 48C90 45 93 42 96 42Z" fill="#ffb74d" stroke="#ffffff" strokeWidth="1.5" className="art-pulse" />
            
            <text x="108" y="78" fill="#ffffff" fontSize="20" fontWeight="bold" opacity="0.95" fontFamily="serif">π</text>
          </g>
        </g>

        {/* Right side geometry */}
        <circle cx="260" cy="45" r="15" stroke="#ffffff" strokeWidth="1" strokeDasharray="4 3" opacity="0.2" />
        <rect x="250" y="70" width="20" height="20" stroke="#ffffff" strokeWidth="1" opacity="0.15" className="rotate-slow" />
      </svg>
    </IllustrationWrapper>
  );
}

// 3. LANGUAGE / BAHASA (Indigo gradient, dictionary stack, letters, quill)
export function LanguageIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="lang-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1a237e" />
            <stop offset="1" stopColor="#3f51b5" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#lang-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-slow">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Base book lying flat */}
            <rect x="42" y="74" width="66" height="12" rx="3" fill="#7986cb" stroke="#ffffff" strokeWidth="2" />
            <path d="M42 80H108" stroke="#ffffff" strokeWidth="1" opacity="0.4" />
            
            {/* Middle book slightly offset */}
            <rect x="48" y="62" width="54" height="12" rx="2.5" fill="#c5cae9" stroke="#ffffff" strokeWidth="2" />
            <path d="M48 68H102" stroke="#ffffff" strokeWidth="1" opacity="0.4" />

            {/* Open book on top */}
            {/* Left Page */}
            <path d="M75 58C67 54 55 54 47 58V34C55 30 67 30 75 34Z" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
            {/* Right Page */}
            <path d="M75 58C83 54 95 54 103 58V34C95 30 83 30 75 34Z" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
            {/* Book spine line */}
            <path d="M75 34V58" stroke="#7986cb" strokeWidth="2.5" />
            
            {/* Red Bookmark Ribbon */}
            <path d="M75 36C78 40 78 50 82 56L80 62" stroke="#ff4081" strokeWidth="2" strokeLinecap="round" fill="none" />

            {/* Elegant floating letters */}
            <text x="36" y="32" fill="#ffffff" fontSize="14" fontWeight="bold" fontFamily="sans-serif" className="art-pulse" opacity="0.9">A</text>
            <text x="110" y="36" fill="#c5cae9" fontSize="13" fontWeight="bold" fontFamily="sans-serif" className="art-float-medium" opacity="0.85">B</text>
            <text x="72" y="22" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="sans-serif" opacity="0.7">C</text>
          </g>
        </g>

        <path d="M220 80C240 65 260 90 280 75" stroke="#ffffff" strokeWidth="1" opacity="0.15" />
      </svg>
    </IllustrationWrapper>
  );
}

// 4. HISTORY / SEJARAH (Warm brown/gold gradient, pillars, scroll, hourglass)
export function HistoryIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="hist-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4e342e" />
            <stop offset="1" stopColor="#7e57c2" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#hist-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-slow">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Classical Pillar Column */}
            <rect x="42" y="38" width="24" height="4" rx="1.2" fill="#d7ccc8" stroke="#ffffff" strokeWidth="1.2" />
            <rect x="42" y="86" width="24" height="5" rx="1.2" fill="#d7ccc8" stroke="#ffffff" strokeWidth="1.2" />
            <line x1="47" y1="42" x2="47" y2="86" stroke="#ffffff" strokeWidth="2" />
            <line x1="54" y1="42" x2="54" y2="86" stroke="#ffffff" strokeWidth="2" />
            <line x1="61" y1="42" x2="61" y2="86" stroke="#ffffff" strokeWidth="2" />

            {/* Ancient Scroll */}
            <path d="M75 80H102C106 80 108 76 108 72V50C108 46 106 42 102 42H75C71 42 69 46 69 50V72C69 76 71 80 75 80Z" fill="#ffffff" stroke="#8d6e63" strokeWidth="2" />
            <path d="M72 45H102M72 76H102" stroke="#8d6e63" strokeWidth="1" strokeDasharray="2 2" />

            {/* Hourglass */}
            <path d="M118 40H132M118 76H132M120 40L125 58L120 76M130 40L125 58L130 76" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <circle cx="125" cy="46" r="3" fill="#d7ccc8" className="art-pulse" />
            <circle cx="125" cy="68" r="4" fill="#d7ccc8" />
          </g>
        </g>

        <path d="M250 30L270 50L250 70" stroke="#ffffff" strokeWidth="1.2" opacity="0.15" />
      </svg>
    </IllustrationWrapper>
  );
}

// 5. GEOGRAPHY / GEOGRAFI (Teal/Mint gradient, map backdrop, globe, compass)
export function GeographyIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="geo-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#004d40" />
            <stop offset="1" stopColor="#008080" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#geo-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-medium">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Folded Map Silhouette */}
            <path d="M42 82L56 74L76 82L90 74V48L76 56L56 48L42 56V82Z" fill="#ffffff" opacity="0.2" stroke="#ffffff" strokeWidth="1.2" />

            {/* Globe */}
            <circle cx="78" cy="60" r="20" fill="#e0f2f1" stroke="#ffffff" strokeWidth="2.5" />
            {/* Globe Support/Stand */}
            <path d="M78 80V89M66 89H90M52 60C52 74 63.5 86 78 86C92.5 86 104 74 104 60" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            {/* Globe grids */}
            <path d="M58 60H98" stroke="#004d40" strokeWidth="1.2" opacity="0.4" />
            <path d="M65 49C70 54 86 54 91 49" stroke="#004d40" strokeWidth="1.2" opacity="0.4" />
            <path d="M65 71C70 66 86 66 91 71" stroke="#004d40" strokeWidth="1.2" opacity="0.4" />

            {/* Compass arrow */}
            <polygon points="112,42 115,52 112,48 109,52" fill="#ffffff" stroke="#ffffff" strokeWidth="1" className="art-pulse" />
            <circle cx="112" cy="47" r="7" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="3 2" />
          </g>
        </g>

        <circle cx="250" cy="60" r="15" stroke="#ffffff" strokeWidth="1" opacity="0.15" />
      </svg>
    </IllustrationWrapper>
  );
}

// 6. ART & CULTURE / SENI & BUDAYA (Pink/Rose gradient, paint palette, brush, music note)
export function ArtIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="art-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#880e4f" />
            <stop offset="1" stopColor="#d81b60" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#art-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-slow">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Paint Palette */}
            <path d="M45 65C45 50 56 40 74 40C92 40 105 50 105 65C105 76 94 85 74 85C65 85 58 81 54 81C49 81 45 76 45 65Z" fill="#ffffff" stroke="#ffffff" strokeWidth="2" />
            {/* Color spots */}
            <circle cx="60" cy="55" r="4.2" fill="#29b6f6" />
            <circle cx="74" cy="49" r="4.2" fill="#ffca28" />
            <circle cx="88" cy="56" r="4.2" fill="#66bb6a" />
            <circle cx="84" cy="71" r="4.2" fill="#ab47bc" />

            {/* Brushes */}
            <line x1="53" y1="89" x2="92" y2="42" stroke="#f8bbd0" strokeWidth="3" strokeLinecap="round" />
            <path d="M88 47L96 37C97 36 99 36 100 37C101 38 101 40 100 41L92 51Z" fill="#ffffff" />
          </g>
        </g>

        {/* Floating Music Note */}
        <g className="art-float-medium">
          <g transform="translate(15, 12) scale(0.8)">
            <path d="M114 53V38H126V43H118V53" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="112" cy="53" r="4" fill="#ffffff" />
          </g>
        </g>

        <path d="M230 30Q250 15 260 40T290 50" stroke="#ffffff" strokeWidth="1.2" opacity="0.15" />
      </svg>
    </IllustrationWrapper>
  );
}

// 7. COMPUTER SCIENCE / INFORMATIKA (Neon Blue/Cyan gradient, laptop, circuit lines)
export function TechIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="tech-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0d1b2a" />
            <stop offset="1" stopColor="#1b263b" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#tech-bg)" />

        {/* Decorative cyber backdrop grid */}
        <line x1="20" y1="0" x2="20" y2="120" stroke="#00e5ff" opacity="0.08" />
        <line x1="60" y1="0" x2="60" y2="120" stroke="#00e5ff" opacity="0.08" />
        <line x1="100" y1="0" x2="100" y2="120" stroke="#00e5ff" opacity="0.08" />
        <line x1="0" y1="40" x2="140" y2="40" stroke="#00e5ff" opacity="0.08" />
        <line x1="0" y1="80" x2="140" y2="80" stroke="#00e5ff" opacity="0.08" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-slow">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Laptop Screen */}
            <rect x="48" y="38" width="54" height="36" rx="4" fill="#0d1b2a" stroke="#00e5ff" strokeWidth="2.5" />
            {/* Keyboard Base */}
            <path d="M38 76H114L108 83H44L38 76Z" fill="#00e5ff" stroke="#00e5ff" strokeWidth="1" />
            {/* Code syntax placeholders */}
            <path d="M58 48L54 52L58 56M92 48L96 52L92 56" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <line x1="70" y1="48" x2="78" y2="56" stroke="#00e5ff" strokeWidth="1.8" strokeLinecap="round" />

            {/* Circuit Lines on the left */}
            <path d="M112 40H122V62H110" stroke="#00e5ff" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" className="art-pulse" />
            <circle cx="112" cy="40" r="3" fill="#ffffff" />
            <circle cx="110" cy="62" r="3" fill="#ffffff" />

            {/* Floating Binary */}
            <text x="110" y="85" fill="#00e5ff" fontSize="10" fontWeight="bold" opacity="0.9" className="art-pulse">1</text>
            <text x="124" y="80" fill="#ffffff" fontSize="9" fontWeight="bold" opacity="0.6">0</text>
          </g>
        </g>

        <path d="M220 30L240 50L220 70" stroke="#00e5ff" strokeWidth="1.2" opacity="0.2" />
      </svg>
    </IllustrationWrapper>
  );
}

// 8. PHYSICAL EDUCATION / OLAHRAGA & PJOK (Red/Orange gradient, trophy, basketball, whistle)
export function SportsIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sport-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#b71c1c" />
            <stop offset="1" stopColor="#e65100" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#sport-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-medium">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Trophy Cup */}
            <path d="M58 35H92V56C92 65 85 72 75 72C65 72 58 65 58 56V35Z" fill="#ffffff" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M75 72V84M62 84H88" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            {/* Handles */}
            <path d="M58 42H53V50H58" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <path d="M92 42H97V50H92" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />

            {/* Basketball shape */}
            <circle cx="106" cy="72" r="12" fill="#ffb74d" stroke="#ffffff" strokeWidth="2" />
            <path d="M96 68C100 72 112 72 116 68" stroke="#ffffff" strokeWidth="1" />
            <path d="M106 60V84" stroke="#ffffff" strokeWidth="1" />

            {/* Whistle */}
            <rect x="40" y="68" width="14" height="9" rx="2" fill="#ffffff" stroke="#ffffff" strokeWidth="1" className="art-pulse" />
            <path d="M54 71H59V74H54" fill="#ffffff" />
          </g>
        </g>

        <polygon points="250,35 253,40 258,41 254,44 255,49 250,46 245,49 246,44 242,41 247,40" fill="#ffffff" opacity="0.2" className="rotate-slow" />
      </svg>
    </IllustrationWrapper>
  );
}

// 9. SOCIAL STUDIES / IPS (Royal Blue gradient, scale of justice, podium, handshake)
export function SocialIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="soc-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0d47a1" />
            <stop offset="1" stopColor="#1976d2" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#soc-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-slow">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Scales of Justice */}
            <line x1="75" y1="36" x2="75" y2="84" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
            <line x1="48" y1="46" x2="102" y2="46" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
            <line x1="62" y1="84" x2="88" y2="84" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
            
            {/* Scale hanging bowls */}
            <path d="M55 46L47 68H63L55 46Z" stroke="#ffffff" strokeWidth="1.8" fill="#bbdefb" />
            <path d="M95 46L87 68H103L95 46Z" stroke="#ffffff" strokeWidth="1.8" fill="#bbdefb" />

            {/* Civic Building Pillar Outline */}
            <rect x="110" y="50" width="20" height="30" rx="2" fill="#ffffff" opacity="0.25" stroke="#ffffff" strokeWidth="1.2" />
            <polygon points="108,50 120,41 132,50" fill="#ffffff" opacity="0.9" stroke="#ffffff" strokeWidth="1" />
          </g>
        </g>

        <circle cx="250" cy="55" r="18" stroke="#ffffff" strokeWidth="1" opacity="0.2" />
      </svg>
    </IllustrationWrapper>
  );
}

// 10. GENERAL STUDY / KELAS UMUM (Purple gradient, mortarboard hat, stack of books, glowing bulb)
export function GeneralIllustration({ height = 120 } = {}) {
  return (
    <IllustrationWrapper height={height}>
      <svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="gen-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4a148c" />
            <stop offset="1" stopColor="#7b1fa2" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#gen-bg)" />

        <ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />

        {/* Main Art Group scaled down by 20% to avoid touching the container top edge */}
        <g className="art-float-slow">
          <g transform="translate(15, 12) scale(0.8)">
            {/* Graduation Cap */}
            <path d="M75 32L110 42L75 52L40 42L75 32Z" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
            <path d="M54 47V66C54 72 63 77 75 77C87 77 96 72 96 66V47" fill="#e1bee7" stroke="#ffffff" strokeWidth="2" />
            <path d="M102 44V60" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <circle cx="102" cy="60" r="3.5" fill="#ffffff" />

            {/* Stack of books */}
            <rect x="104" y="65" width="30" height="7" rx="1.2" fill="#ffffff" stroke="#4a148c" strokeWidth="1" />
            <rect x="102" y="72" width="34" height="7" rx="1.2" fill="#e1bee7" stroke="#4a148c" strokeWidth="1" />

            {/* Idea Lightbulb */}
            <circle cx="112" cy="38" r="8" fill="#ffffff" className="art-pulse" />
            <path d="M108 45H116" stroke="#4a148c" strokeWidth="2" />
            <line x1="112" y1="25" x2="112" y2="28" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="119" y1="32" x2="122" y2="30" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="105" y1="32" x2="102" y2="30" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>

        <path d="M220 80C245 80 260 50 280 50" stroke="#ffffff" strokeWidth="1.2" opacity="0.15" />
      </svg>
    </IllustrationWrapper>
  );
}

// Helper to get matching subject illustration with custom height
export function getSubjectIllustration(subjectName = '', height = 120) {
  const name = (subjectName || '').toLowerCase();
  if (name.includes('ipa') || name.includes('sains') || name.includes('alam') || name.includes('fisika') || name.includes('kimia') || name.includes('biologi') || name.includes('science')) {
    return <ScienceIllustration height={height} />;
  }
  if (name.includes('matematika') || name.includes('math') || name.includes('aljabar') || name.includes('kalkulus')) {
    return <MathIllustration height={height} />;
  }
  if (name.includes('bahasa') || name.includes('indonesia') || name.includes('inggris') || name.includes('literatur') || name.includes('language')) {
    return <LanguageIllustration height={height} />;
  }
  if (name.includes('sejarah') || name.includes('history') || name.includes('arkaeologi') || name.includes('pancasila') || name.includes('ppkn')) {
    return <HistoryIllustration height={height} />;
  }
  if (name.includes('geografi') || name.includes('geography') || name.includes('bumi') || name.includes('peta')) {
    return <GeographyIllustration height={height} />;
  }
  if (name.includes('seni') || name.includes('budaya') || name.includes('art') || name.includes('musik') || name.includes('gambar')) {
    return <ArtIllustration height={height} />;
  }
  if (name.includes('komputer') || name.includes('informatika') || name.includes('tech') || name.includes('coding') || name.includes('programming')) {
    return <TechIllustration height={height} />;
  }
  if (name.includes('olahraga') || name.includes('penjas') || name.includes('pjok') || name.includes('sports') || name.includes('fisik')) {
    return <SportsIllustration height={height} />;
  }
  if (name.includes('sosial') || name.includes('ips') || name.includes('sosiologi') || name.includes('ekonomi') || name.includes('hukum')) {
    return <GeographyIllustration height={height} />;
  }
  return <GeneralIllustration height={height} />;
}
