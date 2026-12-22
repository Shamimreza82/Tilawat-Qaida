import { Text, type TextProps, type TextStyle } from 'react-native';

import { fonts, textFont } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { useLanguage } from '@/i18n';

type Props = TextProps & { size?: number; bold?: boolean; color?: string; align?: TextStyle['textAlign'] };

/**
 * Bengali or English text (UI and book text). Always left-to-right, even when a line starts with an Arabic
 * letter (e.g. "■ ا و ى এর সঙ্গে …"), which would otherwise make the whole line right-to-left.
 */
export function Bn({ size = 16, bold, color, align, style, ...rest }: Props) {
  const t = useTheme();
  const lang = useLanguage();
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: textFont(lang, bold, rest.children),
          fontSize: size,
          lineHeight: Math.round(size * 1.6),
          color: color ?? t.ink,
          writingDirection: 'ltr',
        },
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}

/** Arabic text. Never set letterSpacing on Arabic — it breaks joining. */
export function Ar({ size = 28, bold, color, align = 'center', style, ...rest }: Props) {
  const t = useTheme();
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: bold ? fonts.arabicBold : fonts.arabic,
          fontSize: size,
          lineHeight: Math.round(size * 1.9),
          color: color ?? t.ink,
          writingDirection: 'rtl',
          textAlign: align,
          includeFontPadding: false,
        },
        style,
      ]}
    />
  );
}
