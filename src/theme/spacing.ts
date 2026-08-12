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
    boxShadow: '0px 1px 1px 0px rgba(0,0,0,0.04)',
    elevation: 0,
  },
  sm: {
    boxShadow: '0px 1px 2px 0px rgba(0,0,0,0.06)',
    elevation: 1,
  },
  md: {
    boxShadow: '0px 2px 4px 0px rgba(0,0,0,0.08)',
    elevation: 3,
  },
  lg: {
    boxShadow: '0px 4px 8px 0px rgba(0,0,0,0.1)',
    elevation: 5,
  },
  xl: {
    boxShadow: '0px 8px 16px 0px rgba(0,0,0,0.12)',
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
