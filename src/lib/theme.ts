import { useColorScheme } from 'react-native';

// iOS system colors (light / dark), so the app looks at home on iPhone.
const light = {
  background: '#F2F2F7', // systemGroupedBackground
  card: '#FFFFFF', // secondarySystemGroupedBackground
  fill: 'rgba(118,118,128,0.12)', // tertiarySystemFill
  segment: '#FFFFFF',
  label: '#000000',
  secondaryLabel: 'rgba(60,60,67,0.6)',
  tertiaryLabel: 'rgba(60,60,67,0.3)',
  separator: 'rgba(60,60,67,0.29)',
  tint: '#007AFF',
  green: '#34C759',
  red: '#FF3B30',
  orange: '#FF9500',
  onTint: '#FFFFFF',
};

const dark: typeof light = {
  background: '#000000',
  card: '#1C1C1E',
  fill: 'rgba(118,118,128,0.24)',
  segment: '#636366',
  label: '#FFFFFF',
  secondaryLabel: 'rgba(235,235,245,0.6)',
  tertiaryLabel: 'rgba(235,235,245,0.3)',
  separator: 'rgba(84,84,88,0.65)',
  tint: '#0A84FF',
  green: '#30D158',
  red: '#FF453A',
  orange: '#FF9F0A',
  onTint: '#FFFFFF',
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

// iOS text styles (Dynamic Type "Large" sizes).
export const type = {
  largeTitle: { fontSize: 34, fontWeight: '700' as const, letterSpacing: 0.37 },
  title1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: 0.36 },
  title2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: 0.35 },
  title3: { fontSize: 20, fontWeight: '600' as const, letterSpacing: 0.38 },
  headline: { fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.43 },
  body: { fontSize: 17, fontWeight: '400' as const, letterSpacing: -0.43 },
  callout: { fontSize: 16, fontWeight: '400' as const, letterSpacing: -0.31 },
  subhead: { fontSize: 15, fontWeight: '400' as const, letterSpacing: -0.23 },
  footnote: { fontSize: 13, fontWeight: '400' as const, letterSpacing: -0.08 },
  caption: { fontSize: 12, fontWeight: '400' as const, letterSpacing: 0 },
};
