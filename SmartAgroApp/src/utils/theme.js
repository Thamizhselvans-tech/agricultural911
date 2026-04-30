// Color palette - Premium Earthy Agricultural Theme
export const COLORS = {
  // Fresh Leaf & Deep Forest
  primary: '#2B580C',
  primaryDark: '#1A3C05',
  primaryLight: '#639A67',
  
  // Harvest & Sun
  secondary: '#D4A373',
  secondaryDark: '#BC8A5F',
  
  // Soil & Terracotta
  accent: '#E27D60',
  accentLight: '#E89D89',

  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
  
  // Status
  success: '#388E3C',
  warning: '#F57F17',
  error: '#D32F2F',
  info: '#1976D2',
};

// Premium Themes
export const lightTheme = {
  mode: 'light',
  background: '#F4F5F0',
  surface: '#FFFFFF',
  surfaceLight: '#FAFAFA',
  card: '#FFFFFF',
  cardBorder: 'rgba(43, 88, 12, 0.08)',
  text: '#2C3627',
  textSecondary: '#6B7B63',
  textMuted: '#9AA793',
  gradientStart: '#F4F5F0',
  gradientEnd: '#E8EAE0',
  gradientColors: ['#F4F5F0', '#E8EAE0'],
  glassBg: 'rgba(255, 255, 255, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 1)',
  glassGlow: 'rgba(99, 154, 103, 0.15)',
  success: '#388E3C',
  warning: '#F57F17',
  error: '#D32F2F',
  info: '#1976D2',
  primary: '#2B580C',
  primaryLight: '#639A67',
  secondaryDark: '#BC8A5F',
};

export const darkTheme = {
  mode: 'dark',
  background: '#121910',
  surface: '#1A2416',
  surfaceLight: '#23301D',
  card: '#1F2A1A',
  cardBorder: 'rgba(99, 154, 103, 0.15)',
  text: '#E8EAE0',
  textSecondary: '#A5B59D',
  textMuted: '#718269',
  gradientStart: '#121910',
  gradientEnd: '#0A0E08',
  gradientColors: ['#1A2B12', '#0A0E08'], // Premium green to black
  glassBg: 'rgba(31, 42, 26, 0.85)',
  glassBorder: 'rgba(99, 154, 103, 0.3)',
  glassGlow: 'rgba(99, 154, 103, 0.05)',
  success: '#4CAF50',
  warning: '#FFB300',
  error: '#E53935',
  info: '#1E88E5',
  primary: '#4CAF50', // Brighter for dark mode
  primaryLight: '#81C784',
  secondaryDark: '#D4A373',
};

// Typography
export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    huge: 36,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    heavy: '900',
  }
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

// Border radius
export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  xxl: 30,
  full: 999,
};

// Shadows
export const SHADOWS = {
  sm: {
    elevation: 2,
  },
  md: {
    elevation: 4,
  },
  lg: {
    elevation: 8,
  },
  glass: {
    elevation: 6,
  }
};
