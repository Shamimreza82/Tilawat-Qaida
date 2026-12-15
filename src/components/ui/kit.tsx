import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bn } from '@/components/ui/Text';
import { colors, MIN_TOUCH, radius, space } from '@/constants/theme';

export type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export function Screen({ children, scroll = true, padTop = false }: { children: ReactNode; scroll?: boolean; padTop?: boolean }) {
  const insets = useSafeAreaInsets();
  const style = { padding: space.lg, paddingTop: padTop ? insets.top + space.lg : space.sm, paddingBottom: insets.bottom + space.xl, gap: space.lg };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: colors.bg }, style]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={style}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Bn size={15} bold color={colors.green}>
      {children}
    </Bn>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <View style={[styles.fill, { width: `${Math.max(0, Math.min(1, value)) * 100}%` }]} />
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
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: colors.goldSoft }}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={22} color={colors.green} /> : null}
      <View style={{ flex: 1 }}>
        {typeof title === 'string' ? <Bn size={15.5} bold>{title}</Bn> : title}
        {subtitle ? typeof subtitle === 'string' ? <Bn size={13} color={colors.muted}>{subtitle}</Bn> : subtitle : null}
      </View>
      {right}
      {onPress ? <MaterialCommunityIcons name="chevron-right" size={22} color={colors.muted} /> : null}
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
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, primary ? styles.btnPrimary : styles.btnGhost, pressed && { opacity: 0.85 }]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={20} color={primary ? colors.white : colors.green} /> : null}
      <Bn size={15} bold color={primary ? colors.white : colors.green}>
        {label}
      </Bn>
    </Pressable>
  );
}

export function Empty({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.empty}>
      <MaterialCommunityIcons name={icon} size={40} color={colors.borderStrong} />
      <Bn size={14} color={colors.muted} align="center">
        {text}
      </Bn>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.sm,
  },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.pill, backgroundColor: colors.gold },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: MIN_TOUCH + 8,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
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
  btnPrimary: { backgroundColor: colors.green },
  btnGhost: { borderWidth: 1, borderColor: colors.green },
  empty: { alignItems: 'center', gap: space.sm, paddingVertical: space.xxl },
});
