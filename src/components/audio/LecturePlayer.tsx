import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { Card } from '@/components/ui/kit';
import { MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import { audio, useAudioState } from '@/services/audio';
import { hasAudio } from '@/services/content/assets';
import type { LessonLecture } from '@/types/content';

const mmss = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * Supplementary full-lesson lecture audio shown on the lesson detail screen.
 * It is separate from the per-item clips and the Bengali page explanations, and is never
 * presented as a substitute for a missing clip or page explanation.
 *
 * A lesson may show several of these. There is one lecture channel, so a player loads its recording
 * only when the learner presses play or replay; until then it shows its idle state, and a player whose
 * recording is not the loaded one never shows another lecture's progress.
 */
export function LecturePlayer({ lecture }: { lecture: LessonLecture }) {
  const l = useAudioState((s) => s.lecture);
  const t = useTheme();
  const tr = useT();
  const styles = useMemo(() => createStyles(t), [t]);
  const [barWidth, setBarWidth] = useState(0);

  const loaded = l.id === lecture.audioId;
  const ensureLoaded = () => {
    if (!loaded) audio.loadLecture(lecture.audioId);
  };

  const header = (
    <View style={{ gap: 2 }}>
      <Bn size={15.5} bold>
        {lecture.title}
      </Bn>
      <Bn size={12.5} color={t.muted}>
        {lecture.credit}
      </Bn>
    </View>
  );

  if (!hasAudio(lecture.audioId) || (loaded && (l.status === 'none' || l.status === 'pending'))) {
    return (
      <Card>
        {header}
        <View style={styles.pending}>
          <MaterialCommunityIcons name="volume-off" size={20} color={t.pending} />
          <Bn size={13} color={t.inkSoft} style={{ flex: 1 }}>
            {tr.audio.lectureMissing}
          </Bn>
        </View>
      </Card>
    );
  }

  // Not the loaded lecture: show it idle at the start.
  const position = loaded ? l.position : 0;
  const duration = loaded ? l.duration : 0;
  const playing = loaded && l.status === 'playing';
  const frac = duration > 0 ? Math.min(1, position / duration) : 0;

  return (
    <Card>
      {header}
      <Bn size={12.5} color={t.inkSoft}>
        {lecture.note}
      </Bn>

      <View style={styles.controls}>
        <Pressable
          onPress={() => {
            ensureLoaded();
            audio.toggleLecture();
          }}
          style={styles.play}
          accessibilityRole="button"
          accessibilityLabel={playing ? tr.audio.lecturePause : tr.audio.lecturePlay}
        >
          <MaterialCommunityIcons name={playing ? 'pause' : 'play'} size={28} color={t.onPrimary} />
        </Pressable>

        <View style={{ flex: 1, gap: 2 }}>
          <Pressable
            onLayout={(ev) => setBarWidth(ev.nativeEvent.layout.width)}
            onPress={(ev) =>
              loaded && barWidth > 0 && duration > 0 && audio.seekLecture((ev.nativeEvent.locationX / barWidth) * duration)
            }
            style={styles.trackHit}
            accessibilityRole="adjustable"
            accessibilityLabel={tr.audio.lectureProgress}
            accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(position) }}
          >
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${frac * 100}%` }]} />
            </View>
          </Pressable>
          <View style={styles.times}>
            <Bn size={11.5} color={t.muted}>
              {mmss(position)}
            </Bn>
            <Bn size={11.5} color={t.muted}>
              {duration ? mmss(duration) : '–'}
            </Bn>
          </View>
        </View>

        <Pressable
          onPress={() => {
            ensureLoaded();
            audio.replayLecture();
          }}
          style={styles.icon}
          accessibilityRole="button"
          accessibilityLabel={tr.audio.replay}
        >
          <MaterialCommunityIcons name="replay" size={24} color={t.green} />
        </Pressable>
      </View>
    </Card>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    pending: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      padding: space.sm,
      borderRadius: radius.md,
      backgroundColor: t.pendingBg,
    },
    controls: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xs },
    play: {
      width: 48,
      height: 48,
      borderRadius: 24,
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
