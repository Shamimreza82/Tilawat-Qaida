import { memo, useContext, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ReaderContext } from '@/components/reader/sections';
import { useSettings, useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import { audio, useClipStatus } from '@/services/audio';
import { hotspotsFor, type Hotspot } from '@/services/content/hotspots';
import { collectElements } from '@/services/content/walk';
import type { BookPage, Element } from '@/types/content';

/**
 * Invisible-until-used tap areas over the printed scan: tapping an Arabic item on the picture plays
 * the same recording as in the digital view. Only items whose position is known have an area.
 */
export function ScanHotspots({ page }: { page: BookPage }) {
  const byId = useMemo(() => new Map(collectElements(page).map((e) => [e.id, e])), [page]);
  const spots = hotspotsFor(page.id);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {spots.map((s) => {
        const el = byId.get(s.elementId);
        return el ? <Spot key={s.elementId} spot={s} el={el} /> : null;
      })}
    </View>
  );
}

const Spot = memo(function Spot({ spot, el }: { spot: Hotspot; el: Element }) {
  const t = useTheme();
  const tr = useT();
  const { autoPlay } = useSettings();
  const { onTap } = useContext(ReaderContext);
  const status = useClipStatus(el.audioId, el.id);
  const available = audio.isAvailable(el.audioId);
  return (
    <Pressable
      onPress={() => {
        if (autoPlay) audio.playClip(el.audioId, el.id);
        onTap?.(el);
      }}
      accessibilityRole="button"
      accessibilityLabel={el.ar}
      accessibilityHint={available ? tr.audio.listen : tr.audio.notRecorded}
      style={({ pressed }) => [
        styles.spot,
        { left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, width: `${spot.w * 100}%`, height: `${spot.h * 100}%` },
        status === 'playing' && { backgroundColor: 'rgba(19,125,104,0.22)', borderColor: t.activeBorder },
        status === 'pending' && { backgroundColor: 'rgba(138,155,151,0.35)', borderColor: t.pending },
        pressed && { backgroundColor: 'rgba(197,155,66,0.25)' },
      ]}
    />
  );
});

const styles = StyleSheet.create({
  spot: { position: 'absolute', borderRadius: 4, borderWidth: 1.5, borderColor: 'transparent' },
});
