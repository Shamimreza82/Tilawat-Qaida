import { Text, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts } from '@/constants/theme';

type Props = TextProps & { size?: number; bold?: boolean; color?: string; align?: TextStyle['textAlign'] };

/**
 * Bengali text (UI and book text). Always left-to-right, even when a line starts with an Arabic
 * letter (e.g. "■ ا و ى এর সঙ্গে …"), which would otherwise make the whole line right-to-left.
 */
export function Bn({ size = 16, bold, color = colors.ink, align, style, ...rest }: Props) {
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: bold ? fonts.bengaliBold : fonts.bengali,
          fontSize: size,
          lineHeight: Math.round(size * 1.6),
          color,
          writingDirection: 'ltr',
        },
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}

/** Arabic text. Never set letterSpacing on Arabic — it breaks joining. */
export function Ar({ size = 28, bold, color = colors.ink, align = 'center', style, ...rest }: Props) {
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: bold ? fonts.arabicBold : fonts.arabic,
          fontSize: size,
          lineHeight: Math.round(size * 1.9),
          color,
          writingDirection: 'rtl',
          textAlign: align,
          includeFontPadding: false,
        },
        style,
      ]}
    />
  );
}
