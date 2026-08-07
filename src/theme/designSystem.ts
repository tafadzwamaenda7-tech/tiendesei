import { DefaultTheme, DarkTheme } from '@react-navigation/native';
import { Platform } from 'react-native';

// --- Commercial Color Palette (Inspired by Uber/DoorDash/Airbnb) ---
const BRAND = {
  primary: '#000000', // Stark black for primary actions (Uber style)
  secondary: '#276EF1', // Trustworthy blue for links/secondary
  accent: '#00C853', // Success green
  warning: '#FFAB00',
  error: '#D93025',
  background: '#F8F9FA', // Off-white for reduced eye strain
  surface: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#737373',
  border: '#E5E5E5',
};

// --- Typography Scale (San Francisco / Inter style) ---
const TYPOGRAPHY = {
  h1: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 20, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: '500' as const, color: BRAND.textSecondary },
  button: { fontSize: 16, fontWeight: '600' as const, letterSpacing: 0.5 },
};

// --- Spacing & Layout (8pt Grid System) ---
const SPACING = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

// --- Shadows & Elevation (iOS/Android Native Feel) ---
const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};

// --- Border Radius (Modern Rounded Aesthetic) ---
const RADIUS = {
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
  round: 999,
};

export const LightTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    background: BRAND.background,
    card: BRAND.surface,
    text: BRAND.text,
    border: BRAND.border,
    primary: BRAND.primary,
    notification: BRAND.error,
    secondary: BRAND.secondary,
    success: BRAND.accent,
  },
  fonts: {
    regular: { fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto', fontWeight: '400' },
    medium: { fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto', fontWeight: '500' },
    bold: { fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto', fontWeight: '700' },
  },
  spacing: SPACING,
  radius: RADIUS,
  shadows: SHADOWS,
  typography: TYPOGRAPHY,
};

export const DarkTheme = {
  ...DarkTheme,
  dark: true,
  colors: {
    ...DarkTheme.colors,
    background: '#000000',
    card: '#1C1C1E',
    text: '#FFFFFF',
    border: '#333333',
    primary: '#FFFFFF',
    secondary: '#5E97F6',
  },
  spacing: SPACING,
  radius: RADIUS,
  shadows: SHADOWS, // Inverted for dark mode in real app
  typography: TYPOGRAPHY,
};

export type ThemeType = typeof LightTheme;
