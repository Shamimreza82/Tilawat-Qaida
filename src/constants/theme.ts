import type { Language } from '@/i18n/languages';

/**
 * Brand palette: teal green and gold on a mint-white ground, taken from the CSS variables of the
 * brand's reference site, smia.as-siratwf.org (named in the comments). Values marked "derived" have
 * no counterpart there and are blended from the brand colours.
 */
export const colors = {
  bg: '#F2F7F6', // --background
  card: '#FFFFFF', // --surface
  cardAlt: '#F3F8F6', // --surface-muted
  border: '#D4E5DF', // --border
  borderStrong: '#A8C3BA', // --input
  ink: '#1D3330', // --foreground
  inkSoft: '#38504B', // derived: halfway between --foreground and --muted
  muted: '#536D67', // --muted
  green: '#137D68', // --primary
  greenDark: '#063B28', // --primary-deep
  greenSoft: '#CFF3E5', // --primary-soft
  gold: '#C59B42', // --accent
  goldSoft: '#F0D78C', // --accent-soft
  goldTint: '#FAF3DC', // derived: 30% --accent-soft on white, for note backgrounds
  active: '#CFF3E5', // --primary-soft (tapped / playing Arabic item)
  activeBorder: '#137D68', // --primary
  pending: '#8A9B97', // derived: cool grey
  pendingBg: '#E6EEEB', // derived
  danger: '#B42318', // --danger
  white: '#FFFFFF',
} as const;

export type ThemeName = 'light' | 'sepia' | 'dark';

type ColorKey = keyof typeof colors;

export interface Palette extends Record<ColorKey, string> {
  /** Background of the dark-green hero card on Home. */
  heroBg: string;
  /** Text/icon colour on light-gold surfaces (always dark green). */
  onGold: string;
  /** Text/icon colour on `green` surfaces. */
  onPrimary: string;
  /** Status-bar content style ('dark' icons on light backgrounds, 'light' on dark). */
  statusBar: 'dark' | 'light';
}

export const PALETTES: Record<ThemeName, Palette> = {
  light: { ...colors, heroBg: colors.greenDark, onGold: colors.greenDark, onPrimary: colors.white, statusBar: 'dark' },
  sepia: {
    bg: '#F4ECD8',
    card: '#FBF5E6',
    cardAlt: '#EFE5CB',
    border: '#DCCDAF',
    borderStrong: '#C4B08A',
    ink: '#33291B',
    inkSoft: '#4D3F2C',
    muted: '#75654D',
    green: '#1B6B54',
    greenDark: '#0E3F2E',
    greenSoft: '#E5DCC3',
    gold: '#A67C2E',
    goldSoft: '#E9D391',
    goldTint: '#F3E7C6',
    active: '#E4DBC2',
    activeBorder: '#1B6B54',
    pending: '#9A8C73',
    pendingBg: '#EBE1C9',
    danger: '#A63A2A',
    white: '#FFFFFF',
    heroBg: '#0E3F2E',
    onGold: '#0E3F2E',
    onPrimary: '#FFFFFF',
    statusBar: 'dark',
  },
  dark: {
    bg: '#0E1714',
    card: '#15211D',
    cardAlt: '#1A2A25',
    border: '#243B34',
    borderStrong: '#35564B',
    ink: '#E8F1EC',
    inkSoft: '#C2D3CC',
    muted: '#8FA7A0',
    green: '#3BA88D',
    greenDark: '#BFE8DA',
    greenSoft: '#1D3A32',
    gold: '#D6B25E',
    goldSoft: '#E9D08C',
    goldTint: '#2B2618',
    active: '#1F3D35',
    activeBorder: '#3BA88D',
    pending: '#7E948E',
    pendingBg: '#1E2D28',
    danger: '#F0837A',
    white: '#FFFFFF',
    heroBg: '#173C32',
    onGold: '#063B28',
    onPrimary: '#06201A',
    statusBar: 'light',
  },
};

export const fonts = {
  arabic: 'NotoNaskhArabic',
  arabicBold: 'NotoNaskhArabic-Bold',
  bengali: 'NotoSerifBengali',
  bengaliBold: 'NotoSerifBengali-Bold',
  english: 'Nunito',
  englishBold: 'Nunito-Bold',
} as const;

/** Nunito has no Bengali letters (or danda), so text containing any keeps the Bengali font. */
const BENGALI = /[\u0964\u0965\u0980-\u09FF]/;
const hasBengali = (text: unknown): boolean =>
  Array.isArray(text) ? text.some(hasBengali) : typeof text === 'string' && BENGALI.test(text);

/** Font for non-Arabic text: Nunito in English mode, Noto Serif Bengali otherwise. `text` may be React children. */
export const textFont = (lang: Language, bold = false, text?: unknown): string =>
  lang === 'en' && !hasBengali(text)
    ? bold ? fonts.englishBold : fonts.english
    : bold ? fonts.bengaliBold : fonts.bengali;

export const fontFiles = {
  [fonts.arabic]: require('../../assets/fonts/NotoNaskhArabic-Regular.ttf'),
  [fonts.arabicBold]: require('../../assets/fonts/NotoNaskhArabic-Bold.ttf'),
  [fonts.bengali]: require('../../assets/fonts/NotoSerifBengali-Regular.ttf'),
  [fonts.bengaliBold]: require('../../assets/fonts/NotoSerifBengali-Bold.ttf'),
  [fonts.english]: require('../../assets/fonts/Nunito-Regular.ttf'),
  [fonts.englishBold]: require('../../assets/fonts/Nunito-Bold.ttf'),
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;

/** Arabic cell font sizes (before the learner's font scale). */
export const arabicSize = { xl: 44, lg: 36, md: 28, sm: 22 } as const;

/** Content column width on tablets / landscape; phones use the full width. */
export const MAX_CONTENT_WIDTH = 760;

/** Minimum touch target (Material guideline, dp). */
export const MIN_TOUCH = 48;
