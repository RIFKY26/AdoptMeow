/**
 * AdoptMeow mobile theme aligned with web src/assets/css/variables.css
 */

export const Colors = {
  primary: '#4CAF50',
  primaryDark: '#388E3C',
  primaryLight: '#E8F5E9',
  secondary: '#3B82F6',
  secondaryLight: '#EFF6FF',
  yellow: '#FDBA2B',
  yellowLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  textDark: '#433D3E',
  textLight: '#878C92',
  bgMain: '#F5F7F6',
  bgLight: '#F9F9F9',
  white: '#FFFFFF',
  border: '#E0E0E0',
  // Keep light/dark keys for any existing template hooks
  light: {
    text: '#433D3E',
    background: '#F5F7F6',
    tint: '#4CAF50',
    icon: '#878C92',
    tabIconDefault: '#878C92',
    tabIconSelected: '#4CAF50',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: '#4CAF50',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#4CAF50',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const Shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
};
