import { useColorScheme } from 'react-native';

export interface Theme {
  background: string;
  surface: string;
  onSurface: string;
  muted: string;
  border: string;
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  error: string;
  switchTrackOn: string;
  switchTrackOff: string;
}

// Every text/background pair is >= 4.5:1 and every switch track / border
// is >= 3:1 against its background (checked in __tests__/theme.test.ts).
export const themes: Record<'light' | 'dark', Theme> = {
  light: {
    background: '#F5F5F5',
    surface: '#FFFFFF',
    onSurface: '#111111',
    muted: '#555555',
    border: '#767676',
    primary: '#1E7E34',
    onPrimary: '#FFFFFF',
    secondary: '#E4E4E4',
    onSecondary: '#111111',
    error: '#B00020',
    switchTrackOn: '#1E7E34',
    switchTrackOff: '#767577',
  },
  dark: {
    background: '#000000',
    surface: '#1C1C1E',
    onSurface: '#FFFFFF',
    muted: '#BBBBBB',
    border: '#8E8E93',
    primary: '#34C759',
    onPrimary: '#000000',
    secondary: '#3A3A3C',
    onSecondary: '#FFFFFF',
    error: '#FF8A80',
    switchTrackOn: '#34C759',
    switchTrackOff: '#767577',
  },
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? themes.dark : themes.light;
}

/** WCAG 2.x contrast ratio between two #RRGGBB colours. */
export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5]
      .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
