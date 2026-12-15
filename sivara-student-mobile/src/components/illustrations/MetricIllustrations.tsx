// src/components/illustrations/MetricIllustrations.tsx
import React from 'react';
import Svg, { Circle, Ellipse, Rect, Path, G, Text as SvgText } from 'react-native-svg';

interface IllustrationProps {
  color?: { main: string; light?: string };
  orangeColor?: string;
  size?: number;
}

export const AttendanceIllustration: React.FC<IllustrationProps> = ({
  color = { main: '#673ab7', light: '#ede7f6' },
  orangeColor = '#ff6b35',
  size = 52,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Circle cx="32" cy="32" r="24" fill={color.main} opacity="0.08" />
    <Circle cx="40" cy="24" r="16" fill={orangeColor} opacity="0.06" />
    <Circle cx="16" cy="44" r="1.5" fill={color.main} opacity="0.6" />
    <Ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <Rect x="18" y="16" width="28" height="32" rx="5" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <Path d="M18 21C18 18.2386 20.2386 16 23 16H41C43.7614 16 46 18.2386 46 21V24H18V21Z" fill={color.main} />
    <Rect x="23" y="13" width="2.5" height="5" rx="1" fill={color.light || '#ede7f6'} />
    <Rect x="38.5" y="13" width="2.5" height="5" rx="1" fill={color.light || '#ede7f6'} />
    <Rect x="23" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <Rect x="30" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <Rect x="37" y="29" width="5" height="4" rx="1" fill="#E3E8EF" />
    <Rect x="23" y="36" width="5" height="4" rx="1" fill="#E3E8EF" />
    <Rect x="30" y="36" width="5" height="4" rx="1" fill="#E3E8EF" />
    <G transform="translate(34, 30)">
      <Circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <Circle cx="12" cy="12" r="8" fill={orangeColor} />
      <Path d="M9 12.5L11 14.5L15 10.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  </Svg>
);

export const TaskIllustration: React.FC<IllustrationProps> = ({
  color = { main: '#673ab7', light: '#ede7f6' },
  orangeColor = '#ff6b35',
  size = 52,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Circle cx="32" cy="32" r="24" fill={color.main} opacity="0.08" />
    <Circle cx="20" cy="24" r="16" fill={orangeColor} opacity="0.06" />
    <Circle cx="48" cy="48" r="2" fill={color.main} opacity="0.7" />
    <Ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <Rect x="18" y="18" width="28" height="30" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <Path d="M28 15H36V19H28V15Z" fill={color.main} />
    <Circle cx="32" cy="17" r="1" fill="#FFFFFF" />
    <Rect x="23" y="26" width="18" height="2.5" rx="1" fill="#E3E8EF" />
    <Rect x="23" y="32" width="13" height="2.5" rx="1" fill="#E3E8EF" />
    <Rect x="23" y="38" width="16" height="2.5" rx="1" fill="#E3E8EF" />
    <G transform="translate(36, 28)">
      <Circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <Circle cx="10" cy="10" r="8" fill={orangeColor} />
      <Path d="M7 10L9 12L13 8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  </Svg>
);

export const BookIllustration: React.FC<IllustrationProps> = ({
  color = { main: '#00897b', light: '#e0f2f1' },
  orangeColor = '#ff6b35',
  size = 52,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Circle cx="32" cy="32" r="24" fill={color.main} opacity="0.08" />
    <Circle cx="44" cy="36" r="14" fill={orangeColor} opacity="0.06" />
    <Circle cx="20" cy="16" r="2" fill={orangeColor} opacity="0.8" />
    <Ellipse cx="32" cy="52" rx="18" ry="2.5" fill="#121926" opacity="0.08" />
    <Rect x="22" y="16" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <Path d="M22 16H27V48H22V16Z" fill={color.main} opacity="0.2" />
    <G transform="translate(-4, 4)">
      <Rect x="22" y="16" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <Path d="M22 16H27V48H22V16Z" fill={color.main} />
      <Rect x="31" y="24" width="10" height="2" rx="1" fill="#E3E8EF" />
      <Rect x="31" y="29" width="7" height="2" rx="1" fill="#E3E8EF" />
      <Rect x="31" y="34" width="9" height="2" rx="1" fill="#E3E8EF" />
    </G>
    <G transform="translate(36, 32)">
      <Circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <Circle cx="10" cy="10" r="8" fill={orangeColor} />
      <Path d="M7 10H13M10 7V13" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </G>
  </Svg>
);

export const GradeIllustration: React.FC<IllustrationProps> = ({
  color = { main: '#43a047', light: '#e8f5e9' },
  orangeColor = '#ff6b35',
  size = 52,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Circle cx="32" cy="32" r="24" fill={color.main} opacity="0.08" />
    <Ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <Circle cx="32" cy="30" r="16" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <Circle cx="32" cy="30" r="13" fill={color.main} opacity="0.12" />
    <Path d="M32 20L35 26L41 27L36.5 31.5L38 38L32 34.5L26 38L27.5 31.5L23 27L29 26L32 20Z" fill={color.main} />
    <G transform="translate(36, 32)">
      <Circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <Circle cx="10" cy="10" r="8" fill={orangeColor} />
      <SvgText x="10" y="13.5" fill="#FFFFFF" fontSize="9" fontWeight="bold" textAnchor="middle">
        A
      </SvgText>
    </G>
  </Svg>
);

export const ExamIllustration: React.FC<IllustrationProps> = ({
  color = { main: '#673ab7', light: '#ede7f6' },
  orangeColor = '#ff6b35',
  size = 52,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Circle cx="32" cy="32" r="24" fill={color.main} opacity="0.08" />
    <Circle cx="44" cy="20" r="14" fill={orangeColor} opacity="0.06" />
    <Ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <Rect x="18" y="16" width="28" height="34" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <Path d="M18 22C18 18.6863 20.6863 16 24 16H40C43.3137 16 46 18.6863 46 22V24H18V22Z" fill={color.main} />
    <Circle cx="24" cy="30" r="2" fill={color.main} />
    <Rect x="29" y="29" width="12" height="2" rx="1" fill="#E3E8EF" />
    <Circle cx="24" cy="36" r="2" fill={color.main} />
    <Rect x="29" y="35" width="12" height="2" rx="1" fill="#E3E8EF" />
    <Circle cx="24" cy="42" r="2" fill={color.main} />
    <Rect x="29" y="41" width="8" height="2" rx="1" fill="#E3E8EF" />
    <G transform="translate(36, 32)">
      <Circle cx="10" cy="10" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <Circle cx="10" cy="10" r="8" fill={orangeColor} />
      <Path d="M7 10L9 12L13 8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  </Svg>
);export const ActiveExamIllustration: React.FC<IllustrationProps> = ({
  color = { main: '#ff6b35', light: '#fff3e0' },
  orangeColor = '#ff6b35',
  size = 52,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Circle cx="32" cy="32" r="24" fill={orangeColor} opacity="0.08" />
    <Ellipse cx="32" cy="52" rx="16" ry="2.5" fill="#121926" opacity="0.08" />
    <Rect x="18" y="16" width="28" height="34" rx="4" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
    <Path d="M18 22C18 18.6863 20.6863 16 24 16H40C43.3137 16 46 18.6863 46 22V24H18V22Z" fill={orangeColor} />
    <Rect x="24" y="29" width="16" height="2" rx="1" fill="#E3E8EF" />
    <Rect x="24" y="35" width="12" height="2" rx="1" fill="#E3E8EF" />
    <Rect x="24" y="41" width="14" height="2" rx="1" fill="#E3E8EF" />
    <G transform="translate(34, 30)">
      <Circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#E3E8EF" strokeWidth="1.5" />
      <Circle cx="12" cy="12" r="8" fill={orangeColor} />
      <Path d="M12 8V12L15 14" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  </Svg>
);
