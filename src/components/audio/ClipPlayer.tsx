import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { mmss } from '@/components/audio/ExplanationPlayer';
import { Bn } from '@/components/ui/Text';
import { MAX_CONTENT_WIDTH, MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { CLIP_RATES, CLIP_REPEATS, useSettings, useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import { audio, useAudioState } from '@/services/audio';
import { getPage, printedFromId } from '@/services/content/pages';
import { collectElements } from '@/services/content/walk';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

/** The reader's clip player is open while a recorded item is loaded: playing, paused or just ended. */
export const useClipPlayerOpen = () =>
  useAudioState((s) => s.clip.id !== null && s.clip.elementId !== null && s.clip.status !== 'pending');

/** Playing, or in the short gap before the next item of "সব শুনুন". */
const useClipActive = () =>
  useAudioState((s) => s.clip.status === 'playing' || (s.clip.status === 'idle' && s.sequence.active));

const nextOf = <T,>(options: readonly T[], value: T) => options[(options.indexOf(value) + 1) % options.length];

/** Full player for the Arabic item being played: seek bar, stop, previous/next, speed and repeat. */
export function ClipPlayer({ onShrink, onStop }: { onShrink: () => void; onStop: () => void }) {
  const t = useTheme();
  const tr = useT();
  const styles = useMemo(() => createStyles(t), [t]);
  const { clipRate, setClipRate, clipRepeat, setClipRepeat } = useSettings();
  const active = useClipActive();
  const elementId = useAudioState((s) => s.clip.elementId);

  // Previous/next walk the page the item is printed on, which may not be the page in view.
  const pageId = elementId?.split('.')[0];
  const items = useMemo(
    () =>
      pageId ? collectElements(getPage(printedFromId(pageId))).map((e) => ({ audioId: e.audioId, elementId: e.id })) : [],
    [pageId],
  );
  const hasPrev = useAudioState(() => audio.clipNeighbour(-1, items) !== null);
  const hasNext = useAudioState(() => audio.clipNeighbour(1, items) !== null);

  const shrinkDrag = usePanGesture({ runOnJS: true, activeOffsetY: 12, onActivate: onShrink });

  return (
    <View style={styles.panel}>
      <GestureDetector gesture={shrinkDrag}>
        <View>
          <Pressable
            onPress={onShrink}
            accessibilityRole="button"
            accessibilityLabel={tr.audio.shrink}
            hitSlop={{ top: 6, bottom: 6 }}
            style={styles.handle}
          >
            <MaterialCommunityIcons name="drag-horizontal" size={28} color={t.inkSoft} />
          </Pressable>
        </View>
      </GestureDetector>

      <SeekBar />

      <View style={styles.controls}>
        <Control icon="stop-circle-outline" label={tr.common.close} onPress={onStop} />
        <Control icon="skip-previous-outline" label={tr.audio.previous} disabled={!hasPrev} onPress={() => audio.skipClip(-1, items)} />
        <Control
          icon={active ? 'pause' : 'play-outline'}
          size={40}
          label={active ? tr.audio.pause : tr.audio.play}
          onPress={() => audio.toggleClip()}
        />
        <Control icon="skip-next-outline" label={tr.audio.next} disabled={!hasNext} onPress={() => audio.skipClip(1, items)} />
        <Control
          text={`${tr.common.num(clipRate)}×`}
          on={clipRate !== 1}
          label={tr.audio.speedLabel(clipRate)}
          onPress={() => setClipRate(nextOf<number>(CLIP_RATES, clipRate))}
        />
        <Control
          icon="repeat"
          badge={clipRepeat !== 1 ? tr.common.num(clipRepeat) : undefined}
          on={clipRepeat !== 1}
          label={tr.audio.repeatLabel(clipRepeat)}
          onPress={() => setClipRepeat(nextOf<number>(CLIP_REPEATS, clipRepeat))}
        />
        <Control icon="cog-outline" label={tr.home.menuSettings} onPress={() => router.push('/settings')} />
      </View>
    </View>
  );
}

/** The player shrunk to one line above the page buttons. */
export function ClipPlayerStrip({ onExpand }: { onExpand: () => void }) {
  const t = useTheme();
  const tr = useT();
  const styles = useMemo(() => createStyles(t), [t]);
  const active = useClipActive();
  const frac = useAudioState((s) => fraction(s.clipProgress.position, s.clipProgress.duration));
  return (
    <View style={styles.strip}>
      <Pressable
        onPress={() => audio.toggleClip()}
        accessibilityRole="button"
        accessibilityLabel={active ? tr.audio.pause : tr.audio.play}
        style={styles.stripPlay}
      >
        <MaterialCommunityIcons name={active ? 'pause' : 'play-outline'} size={28} color={t.green} />
      </Pressable>
      <Pressable onPress={onExpand} accessibilityRole="button" accessibilityLabel={tr.audio.expand} style={styles.stripOpen}>
        <View style={[styles.track, { flex: 1 }]}>
          <View style={[styles.fill, { width: `${frac * 100}%` }]} />
        </View>
        <MaterialCommunityIcons name="chevron-up" size={24} color={t.inkSoft} />
      </Pressable>
    </View>
  );
}

const fraction = (position: number, duration: number) => (duration > 0 ? Math.min(1, position / duration) : 0);

function SeekBar() {
  const t = useTheme();
  const tr = useT();
  const styles = useMemo(() => createStyles(t), [t]);
  const { position, duration } = useAudioState((s) => s.clipProgress);
  const [width, setWidth] = useState(0);
  /** Where the finger is (0–1) while dragging; the clip moves only on release. */
  const [drag, setDrag] = useState<number | null>(null);

  const at = (x: number) => (width > 0 ? Math.max(0, Math.min(1, x / width)) : 0);
  // onBegin/onFinalize also run for a plain tap, which never becomes a drag.
  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    onBegin: (e) => setDrag(at(e.x)),
    onUpdate: (e) => setDrag(at(e.x)),
    onFinalize: (e) => {
      setDrag(null);
      audio.seekClip(at(e.x) * duration);
    },
  });

  const shown = drag === null ? position : drag * duration;
  const frac = drag ?? fraction(position, duration);

  return (
    <View style={styles.seekRow}>
      <Bn size={13} color={t.muted} style={styles.time}>
        {tr.common.num(mmss(shown))}
      </Bn>
      <GestureDetector gesture={pan}>
        <View
          onLayout={(ev) => setWidth(ev.nativeEvent.layout.width)}
          style={styles.seekHit}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={tr.audio.clipProgress}
          accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(shown) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(ev) => audio.seekClip(position + (ev.nativeEvent.actionName === 'increment' ? 1 : -1))}
        >
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${frac * 100}%` }]} />
          </View>
          <View style={[styles.thumb, { left: `${frac * 100}%` }]} />
        </View>
      </GestureDetector>
      <Bn size={13} color={t.muted} align="right" style={styles.time}>
        {duration ? `-${tr.common.num(mmss(Math.ceil(duration - shown)))}` : '–'}
      </Bn>
    </View>
  );
}

function Control({
  icon,
  text,
  badge,
  size = 32,
  label,
  on,
  disabled,
  onPress,
}: {
  icon?: IconName;
  text?: string;
  badge?: string;
  size?: number;
  label: string;
  on?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const color = on ? t.green : t.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.control, disabled && { opacity: 0.35 }, pressed && { opacity: 0.6 }]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={size} color={color} /> : null}
      {text ? (
        <Bn size={17} bold color={color} numberOfLines={1}>
          {text}
        </Bn>
      ) : null}
      {badge ? (
        <View style={styles.badge}>
          <Bn size={10} bold color={t.onPrimary} style={{ lineHeight: 16 }}>
            {badge}
          </Bn>
        </View>
      ) : null}
    </Pressable>
  );
}

const THUMB = 18;

const createStyles = (t: Palette) =>
  StyleSheet.create({
    panel: {
      width: '100%',
      maxWidth: MAX_CONTENT_WIDTH,
      alignSelf: 'center',
      paddingHorizontal: space.sm,
      paddingBottom: space.sm,
    },
    handle: { height: 36, alignItems: 'center', justifyContent: 'center' },
    seekRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.sm },
    time: { minWidth: 40, fontVariant: ['tabular-nums'] },
    seekHit: { flex: 1, height: MIN_TOUCH, justifyContent: 'center' },
    track: { height: 4, borderRadius: radius.pill, backgroundColor: t.borderStrong, overflow: 'hidden' },
    fill: { height: 4, backgroundColor: t.green },
    thumb: {
      position: 'absolute',
      top: (MIN_TOUCH - THUMB) / 2,
      width: THUMB,
      height: THUMB,
      marginLeft: -THUMB / 2,
      borderRadius: THUMB / 2,
      backgroundColor: t.green,
    },
    controls: { flexDirection: 'row', alignItems: 'center' },
    control: { flex: 1, height: MIN_TOUCH + 4, alignItems: 'center', justifyContent: 'center' },
    badge: {
      position: 'absolute',
      top: 4,
      left: '50%',
      marginLeft: 8,
      minWidth: 16,
      height: 16,
      borderRadius: 8,
      alignItems: 'center',
      backgroundColor: t.green,
    },
    strip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: space.md,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    stripPlay: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
    stripOpen: { flex: 1, height: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  });
