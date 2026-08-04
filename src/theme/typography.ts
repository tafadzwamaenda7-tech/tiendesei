import { TextStyle } from 'react-native';
import { Colors } from './colors';

export const FontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const Typography: Record<string, TextStyle> = {
  largeTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 34,
    color: Colors.textPrimary,
    letterSpacing: -0.4,
    lineHeight: 41,
  },
  title1: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 34,
  },
  title2: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
    lineHeight: 28,
  },
  title3: {
    fontFamily: FontFamily.semibold,
    fontSize: 20,
    color: Colors.textPrimary,
    letterSpacing: -0.1,
    lineHeight: 25,
  },
  headline: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  callout: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  subhead: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
  caption1: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textTertiary,
    lineHeight: 16,
  },
  caption2: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textTertiary,
    lineHeight: 13,
    letterSpacing: 0.3,
    textTransform: 'uppercase' as const,
  },
  label: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  price: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  priceLarge: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 34,
  },
  priceSmall: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  stat: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 34,
  },
  statLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
  buttonPrimary: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    color: Colors.white,
    letterSpacing: -0.1,
  },
  buttonSecondary: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    color: Colors.primary,
    letterSpacing: -0.1,
  },
  tabBarLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    lineHeight: 12,
  },
};

export default Typography;
