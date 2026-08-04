export const Spacing = {
  xxxs: 2,
  xxs: 4,
  xs: 6,
  s: 8,
  sm: 10,
  ms: 12,
  m: 16,
  ml: 20,
  l: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
  xxxxl: 64,
};

export const BorderRadius = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const Shadow = {
  none: {},
  xs: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 1,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const Layout = {
  screenPaddingHorizontal: 20,
  sectionSpacing: 28,
  cardPadding: 16,
  headerHeight: 56,
  tabBarHeight: 83,
  bottomSheetHandleHeight: 36,
  inputHeight: 48,
  buttonHeight: 50,
  buttonHeightSmall: 36,
  buttonHeightLarge: 56,
  iconSizeSmall: 18,
  iconSizeMedium: 22,
  iconSizeLarge: 28,
  avatarSizeSmall: 32,
  avatarSizeMedium: 44,
  avatarSizeLarge: 56,
  avatarSizeXLarge: 72,
};

export default { Spacing, BorderRadius, Shadow, Layout };
