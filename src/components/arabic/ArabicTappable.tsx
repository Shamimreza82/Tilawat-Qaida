import { memo, useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Vibration, View, type StyleProp, type ViewStyle } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { MIN_TOUCH, radius } from '@/constants/theme';
import { useSettings, useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import { audio, useAudioState, useClipStatus } from '@/services/audio';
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
  const status = useClipStatus(el.audioId, el.id);
  const available = audio.isAvailable(el.audioId);
  const t = useTheme();
  const tr = useT();
  const { haptic, autoPlay } = useSettings();

  // The tap number while this item's missing recording was just asked for (0 otherwise); the inline
  // "অডিও বাকি" tag shows for a moment after each such tap.
  const pendingTap = useAudioState((s) =>
    s.clip.status === 'pending' && s.clip.id === el.audioId && (!s.clip.elementId || s.clip.elementId === el.id) ? s.clip.tap : 0,
  );
  const [hiddenTap, setHiddenTap] = useState(0);
  useEffect(() => {
    if (!pendingTap) return;
    const timer = setTimeout(() => setHiddenTap(pendingTap), 2500);
    return () => clearTimeout(timer);
  }, [pendingTap]);
  const showPendingTag = pendingTap > 0 && hiddenTap !== pendingTap;

  const onPress = useCallback(() => {
    if (haptic && Platform.OS !== 'web') {
      try {
        Vibration.vibrate(10);
      } catch {
        // Devices without a vibrator simply stay silent.
      }
    }
    if (autoPlay) audio.playClip(el.audioId, el.id);
    onTap?.(el);
  }, [autoPlay, el, haptic, onTap]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={el.ar}
      accessibilityHint={available ? tr.audio.listen : tr.audio.notRecorded}
      android_ripple={{ color: t.goldSoft, borderless: false }}
      style={({ pressed }) => [
        variant === 'cell' ? styles.cell : styles.inline,
        variant === 'cell' ? { backgroundColor: t.card } : { backgroundColor: t.card, borderColor: t.border },
        !available && styles.unavailable,
        status === 'playing' && { backgroundColor: t.active, borderColor: t.activeBorder },
        status === 'pending' && { backgroundColor: t.pendingBg },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ar size={size} color={status === 'playing' ? t.greenDark : t.ink}>
        {el.ar}
      </Ar>
      {!available && <View style={[styles.pendingDot, { backgroundColor: t.pending }]} />}
      {showPendingTag ? (
        // Inline, on the item itself: this recording does not exist yet (nothing else is played).
        <View
          pointerEvents="none"
          style={[styles.pendingTag, variant === 'inline' && styles.pendingTagInline, { backgroundColor: t.ink }]}
          accessibilityLiveRegion="polite"
        >
          <Bn size={9.5} color={t.bg} align="center" numberOfLines={1}>
            {tr.audio.pendingTag}
          </Bn>
        </View>
      ) : null}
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
  },
  unavailable: {},
  pressed: { opacity: 0.85 },
  pendingTag: {
    position: 'absolute',
    bottom: 2,
    alignSelf: 'center',
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    opacity: 0.85,
  },
  // Inline chips are short: sit on the bottom border so the tag does not cover the vowel marks.
  pendingTagInline: { bottom: -9, zIndex: 2, opacity: 0.95 },
  pendingDot: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 5,
    height: 5,
    borderRadius: 3,
    opacity: 0.6,
  },
});
