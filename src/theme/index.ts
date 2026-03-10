export const colors = {
  primary: '#0A5084',
  primaryDark: '#053153',
  primarySoft: '#E6EFF5',
  accent: '#0F766E',
  gold: '#F59E0B',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF3F8',
  border: '#D9E3EE',
  text: '#0F172A',
  textMuted: '#475569',
  white: '#FFFFFF',
  danger: '#DC2626',
  success: '#15803D',
  warning: '#D97706',
  shadow: 'rgba(15, 23, 42, 0.08)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
};

export const typography = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 28,
  heading: 34,
};

export const shadows = {
  card: {
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  elevated: {
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
} as const;
