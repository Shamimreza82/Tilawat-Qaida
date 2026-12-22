import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import { audio, useAudioState } from '@/services/audio';

/** Seconds as m:ss; pass it to `tr.common.num` for display. */
export const mmss = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** Bottom bar for the current page's Bengali explanation. Hidden when the page has no recording. */
export function ExplanationPlayer() {
  const e = useAudioState((s) => s.explanation);
  const t = useTheme();
  const tr = useT();
  const styles = useMemo(() => createStyles(t), [t]);
  const [barWidth, setBarWidth] = useState(0);

  if (e.status === 'pending' || e.status === 'none') return null;

  const playing = e.status === 'playing';
  const frac = e.duration > 0 ? Math.min(1, e.position / e.duration) : 0;

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={() => audio.toggleExplanation()}
        style={styles.play}
        accessibilityRole="button"
        accessibilityLabel={playing ? tr.audio.explanationPause : tr.audio.explanationPlay}
      >
        <MaterialCommunityIcons name={playing ? 'pause' : 'play'} size={30} color={t.onPrimary} />
      </Pressable>

      <View style={{ flex: 1, gap: 2 }}>
        <Bn size={12.5} color={t.inkSoft}>
          {tr.audio.explanation}
        </Bn>
        <Pressable
          onLayout={(ev) => setBarWidth(ev.nativeEvent.layout.width)}
          onPress={(ev) => barWidth > 0 && e.duration > 0 && audio.seekExplanation((ev.nativeEvent.locationX / barWidth) * e.duration)}
          style={styles.trackHit}
          accessibilityRole="adjustable"
          accessibilityLabel={tr.audio.explanationProgress}
          accessibilityValue={{ min: 0, max: Math.round(e.duration), now: Math.round(e.position) }}
        >
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${frac * 100}%` }]} />
          </View>
        </Pressable>
        <View style={styles.times}>
          <Bn size={11.5} color={t.muted}>
            {mmss(e.position)}
          </Bn>
          <Bn size={11.5} color={t.muted}>
            {e.duration ? mmss(e.duration) : '–'}
          </Bn>
        </View>
      </View>

      <Pressable
        onPress={() => audio.replayExplanation()}
        style={styles.icon}
        accessibilityRole="button"
        accessibilityLabel={tr.audio.replay}
      >
        <MaterialCommunityIcons name="replay" size={24} color={t.green} />
      </Pressable>
    </View>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      paddingHorizontal: space.md,
      paddingVertical: space.sm,
      backgroundColor: t.card,
      borderTopWidth: 1,
      borderTopColor: t.border,
    },
    play: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: t.green,
      alignItems: 'center',
      justifyContent: 'center',
    },
    icon: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
    trackHit: { height: 24, justifyContent: 'center' },
    track: { height: 6, borderRadius: radius.pill, backgroundColor: t.border, overflow: 'hidden' },
    fill: { height: 6, backgroundColor: t.gold },
    times: { flexDirection: 'row', justifyContent: 'space-between' },
  });
