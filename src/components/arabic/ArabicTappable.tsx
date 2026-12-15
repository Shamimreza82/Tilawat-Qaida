import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Ar } from '@/components/ui/Text';
import { colors, MIN_TOUCH, radius } from '@/constants/theme';
import { audio, useClipStatus } from '@/services/audio';
import type { Element } from '@/types/content';

interface Props {
  el: Element;
  size: number;
  /** Fills a grid cell (bordered box) vs. inline chip in a line of text. */
  variant?: 'cell' | 'inline';
  style?: StyleProp<ViewStyle>;
  onTap?: (el: Element) => void;
}

/**
 * One tappable Arabic item. Every tap (re)starts its pronunciation.
 * Shows a highlight while playing, and a dotted "pending" look when the recording does not exist yet.
 */
function ArabicTappableBase({ el, size, variant = 'cell', style, onTap }: Props) {
  const status = useClipStatus(el.audioId);
  const available = audio.isAvailable(el.audioId);

  const onPress = useCallback(() => {
    audio.playClip(el.audioId);
    onTap?.(el);
  }, [el, onTap]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={el.ar}
      accessibilityHint={available ? 'উচ্চারণ শুনুন' : 'এই উচ্চারণের অডিও এখনো যোগ করা হয়নি'}
      android_ripple={{ color: colors.goldSoft, borderless: false }}
      style={({ pressed }) => [
        variant === 'cell' ? styles.cell : styles.inline,
        !available && styles.unavailable,
        status === 'playing' && styles.playing,
        status === 'pending' && styles.pendingActive,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ar size={size} color={status === 'playing' ? colors.greenDark : colors.ink}>
        {el.ar}
      </Ar>
      {!available && <View style={styles.pendingDot} />}
    </Pressable>
  );
}

export const ArabicTappable = memo(ArabicTappableBase);

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    minHeight: MIN_TOUCH + 8,
    minWidth: MIN_TOUCH - 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    backgroundColor: colors.card,
  },
  inline: {
    flexShrink: 1,
    minHeight: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    paddingHorizontal: 8,
    marginHorizontal: 2,
    marginVertical: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  unavailable: {},
  playing: { backgroundColor: colors.active, borderColor: colors.activeBorder },
  pendingActive: { backgroundColor: colors.pendingBg },
  pressed: { opacity: 0.85 },
  pendingDot: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.pending,
    opacity: 0.6,
  },
});
