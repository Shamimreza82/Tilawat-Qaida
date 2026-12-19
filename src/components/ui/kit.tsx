import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bn } from '@/components/ui/Text';
import { MAX_CONTENT_WIDTH, MIN_TOUCH, radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';

export type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export function Screen({ children, scroll = true, padTop = false }: { children: ReactNode; scroll?: boolean; padTop?: boolean }) {
  const insets = useSafeAreaInsets();
  const t = useTheme();
  const style = {
    padding: space.lg,
    paddingTop: padTop ? insets.top + space.lg : space.sm,
    paddingBottom: insets.bottom + space.xl,
    gap: space.lg,
    // Tablets and landscape: a centred reading column instead of over-wide cards.
    width: '100%' as const,
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center' as const,
  };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: t.bg }, style]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={style}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.card, borderColor: t.border }, styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <Bn size={15} bold color={t.green}>
      {children}
    </Bn>
  );
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const t = useTheme();
  return (
    <View
      style={[styles.track, { backgroundColor: t.border }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    >
      <View style={[styles.fill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color ?? t.gold }]} />
    </View>
  );
}

export function Row({
  title,
  subtitle,
  right,
  icon,
  onPress,
  accessibilityLabel,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  icon?: IconName;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: t.goldSoft }}
      style={({ pressed }) => [styles.row, { backgroundColor: t.card, borderColor: t.border }, pressed && { opacity: 0.8 }]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={22} color={t.green} /> : null}
      <View style={{ flex: 1 }}>
        {typeof title === 'string' ? <Bn size={15.5} bold>{title}</Bn> : title}
        {subtitle ? typeof subtitle === 'string' ? <Bn size={13} color={t.muted}>{subtitle}</Bn> : subtitle : null}
      </View>
      {right}
      {onPress ? <MaterialCommunityIcons name="chevron-right" size={22} color={t.muted} /> : null}
    </Pressable>
  );
}

export function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  variant?: 'primary' | 'ghost';
}) {
  const t = useTheme();
  const primary = variant === 'primary';
  const fg = primary ? t.onPrimary : t.green;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, primary ? { backgroundColor: t.green } : { borderWidth: 1, borderColor: t.green }, pressed && { opacity: 0.85 }]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={20} color={fg} /> : null}
      <Bn size={15} bold color={fg}>
        {label}
      </Bn>
    </Pressable>
  );
}

export function Empty({ icon, text }: { icon: IconName; text: string }) {
  const t = useTheme();
  return (
    <View style={styles.empty}>
      <MaterialCommunityIcons name={icon} size={40} color={t.borderStrong} />
      <Bn size={14} color={t.muted} align="center">
        {text}
      </Bn>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: space.lg,
    gap: space.sm,
  },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.pill },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: MIN_TOUCH + 8,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    minHeight: MIN_TOUCH,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
  },
  empty: { alignItems: 'center', gap: space.sm, paddingVertical: space.xxl },
});
