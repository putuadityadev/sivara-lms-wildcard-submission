// src/components/illustrations/SubjectIllustrations.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Circle,
  Ellipse,
  Path,
  G,
} from 'react-native-svg';

interface SubjectProps {
  height?: number;
}

// 1. Science / IPA (Green gradient, beaker flask, bubbling liquids)
export const ScienceIllustration: React.FC<SubjectProps> = ({ height = 80 }) => (
  <View style={[styles.wrap, { height }]}>
    <Svg width="100%" height="100%" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="sci-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#0f5132" />
          <Stop offset="1" stopColor="#198754" />
        </LinearGradient>
      </Defs>
      <Rect width="320" height="120" fill="url(#sci-bg)" />
      <Ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />
      <Circle cx="72" cy="55" r="3" fill="#ffffff" opacity="0.6" />
      <Circle cx="82" cy="48" r="2.5" fill="#ffffff" opacity="0.5" />
      <Circle cx="64" cy="52" r="2" fill="#ffffff" opacity="0.4" />
      <G transform="translate(15, 12) scale(0.85)">
        <Path d="M52 82V52H57V82H52Z" fill="#ffffff" opacity="0.2" />
        <Path d="M67 42H83M71 42V56L56 84C54 88 57 92 61 92H89C94 92 97 88 95 84L80 56V42" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M59 78L63 86H87L91 78C91 78 84 81 75 81C66 81 59 78 59 78Z" fill="#a3cfbb" opacity="0.85" />
      </G>
    </Svg>
  </View>
);

// 2. Math / Matematika (Orange gradient, geometric triangle and ruler grid)
export const MathIllustration: React.FC<SubjectProps> = ({ height = 80 }) => (
  <View style={[styles.wrap, { height }]}>
    <Svg width="100%" height="100%" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="math-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#d05a04" />
          <Stop offset="1" stopColor="#e87c1e" />
        </LinearGradient>
      </Defs>
      <Rect width="320" height="120" fill="url(#math-bg)" />
      <Ellipse cx="75" cy="98" rx="32" ry="4" fill="#000000" opacity="0.25" />
      <G transform="translate(20, 15) scale(0.85)">
        <Path d="M48 85L75 32L102 85H48Z" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
        <Path d="M75 52L85 72H65L75 52Z" fill="#ffffff" opacity="0.2" />
        <Path d="M58 85L75 52M92 85L75 52" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 3" />
      </G>
    </Svg>
  </View>
);

// 3. Language / Bahasa (Navy-indigo gradient, speech bubble and open book)
export const LanguageIllustration: React.FC<SubjectProps> = ({ height = 80 }) => (
  <View style={[styles.wrap, { height }]}>
    <Svg width="100%" height="100%" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="lang-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#1a237e" />
          <Stop offset="1" stopColor="#3f51b5" />
        </LinearGradient>
      </Defs>
      <Rect width="320" height="120" fill="url(#lang-bg)" />
      <Ellipse cx="75" cy="98" rx="28" ry="4" fill="#000000" opacity="0.25" />
      <G transform="translate(20, 18) scale(0.85)">
        <Rect x="45" y="25" width="60" height="42" rx="10" fill="#ffffff" />
        <Path d="M60 67L52 78L72 67H60Z" fill="#ffffff" />
        <Path d="M56 40H94M56 48H82M56 56H72" stroke="#3f51b5" strokeWidth="2.5" strokeLinecap="round" />
      </G>
    </Svg>
  </View>
);

// 4. Sports / PJOK (Clean sports crimson-orange gradient with dynamic athlete ribbon)
export const SportsIllustration: React.FC<SubjectProps> = ({ height = 80 }) => (
  <View style={[styles.wrap, { height }]}>
    <Svg width="100%" height="100%" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="sport-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#b71c1c" />
          <Stop offset="1" stopColor="#e65100" />
        </LinearGradient>
      </Defs>
      <Rect width="320" height="120" fill="url(#sport-bg)" />
      <Ellipse cx="75" cy="98" rx="30" ry="4" fill="#000000" opacity="0.25" />
      <G transform="translate(20, 15) scale(0.85)">
        {/* Stopwatch / Medal badge */}
        <Circle cx="75" cy="55" r="28" fill="#ffffff" opacity="0.9" />
        <Circle cx="75" cy="55" r="24" fill="#fff3e0" />
        <Path d="M75 38V55L86 64" stroke="#e65100" strokeWidth="3" strokeLinecap="round" />
        <Rect x="71" y="24" width="8" height="6" rx="2" fill="#ffffff" />
      </G>
    </Svg>
  </View>
);

// 5. General / Default
export const GeneralIllustration: React.FC<SubjectProps> = ({ height = 80 }) => (
  <View style={[styles.wrap, { height }]}>
    <Svg width="100%" height="100%" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="gen-bg" x1="0" y1="0" x2="320" y2="120" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#4a148c" />
          <Stop offset="1" stopColor="#7b1fa2" />
        </LinearGradient>
      </Defs>
      <Rect width="320" height="120" fill="url(#gen-bg)" />
      <Circle cx="75" cy="60" r="32" fill="#ffffff" opacity="0.15" />
      <G transform="translate(25, 20) scale(0.85)">
        <Rect x="42" y="24" width="48" height="40" rx="8" fill="#ffffff" />
        <Path d="M52 38H80M52 46H74" stroke="#7b1fa2" strokeWidth="3" strokeLinecap="round" />
      </G>
    </Svg>
  </View>
);

export function getSubjectIllustration(subjectName: string = '', height: number = 80) {
  const s = subjectName.toLowerCase();
  if (['ipa', 'sains', 'alam', 'fisika', 'kimia', 'biologi', 'science'].some((k) => s.includes(k))) {
    return <ScienceIllustration height={height} />;
  }
  if (['matematika', 'math', 'aljabar', 'kalkulus'].some((k) => s.includes(k))) {
    return <MathIllustration height={height} />;
  }
  if (['bahasa', 'indonesia', 'inggris', 'literatur', 'language'].some((k) => s.includes(k))) {
    return <LanguageIllustration height={height} />;
  }
  if (['olahraga', 'penjas', 'pjok', 'sports', 'fisik'].some((k) => s.includes(k))) {
    return <SportsIllustration height={height} />;
  }
  return <GeneralIllustration height={height} />;
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
});
