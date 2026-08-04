import { Colors } from './colors';

export type ThemeMode = 'light' | 'dark';

export const DarkColors = {
  primary: '#4CAF50',
  primarySurface: '#1E2A28',
  success: '#4CAF50',
  warning: '#FBBF24',
  error: '#EF5350',
  info: '#80CBC4',
  textPrimary: '#F5F5F5',
  textSecondary: '#BDBDBD',
  textTertiary: '#9E9E9E',
  background: '#121212',
  surface: '#1E1E1E',
  surfaceSecondary: '#2A2A2A',
  border: '#424242',
  white: '#FFFFFF',
};

export function getThemeColors(mode: ThemeMode) {
  return mode === 'dark' ? DarkColors : Colors;
}
