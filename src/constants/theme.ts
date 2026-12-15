/** Calm, book-like palette: warm parchment, deep green, muted gold. */
export const colors = {
  bg: '#F7F0E1',
  card: '#FFFBF2',
  cardAlt: '#FBF4E4',
  border: '#E3D6B8',
  borderStrong: '#CDBB8F',
  ink: '#2B2A26',
  inkSoft: '#57534A',
  muted: '#7A7466',
  green: '#1F5A43',
  greenDark: '#143D2E',
  greenSoft: '#E4EEE7',
  gold: '#B8892D',
  goldSoft: '#F3E6C2',
  active: '#FCEFC7',
  activeBorder: '#D9A93A',
  pending: '#9A9387',
  pendingBg: '#EFE9DC',
  danger: '#9E3B2E',
  white: '#FFFFFF',
} as const;

export const fonts = {
  arabic: 'NotoNaskhArabic',
  arabicBold: 'NotoNaskhArabic-Bold',
  bengali: 'NotoSerifBengali',
  bengaliBold: 'NotoSerifBengali-Bold',
} as const;

export const fontFiles = {
  [fonts.arabic]: require('../../assets/fonts/NotoNaskhArabic-Regular.ttf'),
  [fonts.arabicBold]: require('../../assets/fonts/NotoNaskhArabic-Bold.ttf'),
  [fonts.bengali]: require('../../assets/fonts/NotoSerifBengali-Regular.ttf'),
  [fonts.bengaliBold]: require('../../assets/fonts/NotoSerifBengali-Bold.ttf'),
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;

/** Arabic cell font sizes (before the learner's font scale). */
export const arabicSize = { xl: 44, lg: 36, md: 28, sm: 22 } as const;

/** Minimum touch target (Material guideline, dp). */
export const MIN_TOUCH = 48;

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const bnNum = (n: number | string) => String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
