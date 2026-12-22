import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { colors, radius, space } from '@/constants/theme';
import { useT } from '@/i18n';
import { useAudioState } from '@/services/audio';

/** Shown briefly when the learner taps an item whose recording does not exist yet. */
export function PendingToast({ bottom = 90 }: { bottom?: number }) {
  const tr = useT();
  const status = useAudioState((s) => s.clip.status);
  const tap = useAudioState((s) => s.clip.tap);
  const [hiddenTap, setHiddenTap] = useState(0);

  useEffect(() => {
    if (status !== 'pending') return;
    const t = setTimeout(() => setHiddenTap(tap), 1800);
    return () => clearTimeout(t);
  }, [status, tap]);

  if (status !== 'pending' || hiddenTap === tap) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom }]}>
      <View style={styles.toast} accessibilityLiveRegion="polite">
        <Bn size={13.5} color={colors.white}>
          {tr.audio.notRecorded}
        </Bn>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: {
    backgroundColor: 'rgba(43,42,38,0.92)',
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
  },
});
