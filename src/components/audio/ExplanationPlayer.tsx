import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { bnNum, MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { audio, useAudioState } from '@/services/audio';

/** Seconds as m:ss in Bengali digits. */
export const mmss = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return bnNum(`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
};

/** Bottom bar for the current page's Bengali explanation. */
export function ExplanationPlayer({ printedPage }: { printedPage: number }) {
  const e = useAudioState((s) => s.explanation);
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const [barWidth, setBarWidth] = useState(0);

  if (e.status === 'pending' || e.status === 'none') {
    return (
      <View style={[styles.bar, styles.pendingBar]} accessibilityRole="summary">
        <MaterialCommunityIcons name="microphone-off" size={22} color={t.pending} />
        <Bn size={13} color={t.inkSoft} style={{ flex: 1 }}>
          পৃষ্ঠা {bnNum(printedPage)}-এর বাংলা ব্যাখ্যার অডিও এখনো রেকর্ড করা হয়নি।
        </Bn>
      </View>
    );
  }

  const playing = e.status === 'playing';
  const frac = e.duration > 0 ? Math.min(1, e.position / e.duration) : 0;

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={() => audio.toggleExplanation()}
        style={styles.play}
        accessibilityRole="button"
        accessibilityLabel={playing ? 'ব্যাখ্যা থামান' : 'ব্যাখ্যা শুনুন'}
      >
        <MaterialCommunityIcons name={playing ? 'pause' : 'play'} size={30} color={t.onPrimary} />
      </Pressable>

      <View style={{ flex: 1, gap: 2 }}>
        <Bn size={12.5} color={t.inkSoft}>
          পৃষ্ঠার ব্যাখ্যা
        </Bn>
        <Pressable
          onLayout={(ev) => setBarWidth(ev.nativeEvent.layout.width)}
          onPress={(ev) => barWidth > 0 && e.duration > 0 && audio.seekExplanation((ev.nativeEvent.locationX / barWidth) * e.duration)}
          style={styles.trackHit}
          accessibilityRole="adjustable"
          accessibilityLabel="ব্যাখ্যার অগ্রগতি"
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
        accessibilityLabel="শুরু থেকে আবার শুনুন"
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
    pendingBar: { backgroundColor: t.pendingBg },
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
