import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export const Colors = {
  primary: '#0000FF', // The vibrant blue in the screenshot
  secondary: '#27ae60',
  background: '#ffffff',
  surface: '#f6f6f6',
  text: '#000000',
  textLight: '#95a5a6',
  border: '#e2e8f0',
  error: '#e74c3c',
  success: '#2ecc71',
  white: '#ffffff',
  black: '#000000',
  blueLight: 'rgba(255, 255, 255, 0.2)', // concentric circles border color or light blue overlay
};

export const FontSize = {
  xs: hp(1.4),   // ~10-12
  sm: hp(1.6),   // ~12-14
  md: hp(1.8),   // ~14-16
  lg: hp(2.2),   // ~18-20
  xl: hp(2.8),   // ~22-24
  xxl: hp(3.5),  // ~28-30
  xxxl: hp(4.5), // ~36-38
};

export const Spacing = {
  xs: hp(1),     // 8-10px
  sm: hp(1.5),   // 12-14px
  md: hp(2),     // 16-18px
  lg: hp(3),     // 24-26px
  xl: hp(4),     // 32-34px
  xxl: hp(6),    // 48-50px
};

export const Radius = {
  xs: hp(0.5),   // 4px
  sm: hp(1),     // 8px
  md: hp(1.5),   // 12px
  lg: hp(2.5),   // 20px
  xl: hp(4),     // 32px
  round: 9999,
};

export { wp, hp };
