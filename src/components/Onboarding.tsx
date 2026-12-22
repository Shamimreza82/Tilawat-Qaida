import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Bn } from '@/components/ui/Text';
import { Button, type IconName } from '@/components/ui/kit';
import { radius, space, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';

/** Icons for `tr.onboarding.slides`, line by line. 'dot' draws the grey "not recorded" dot instead. */
const SLIDES: { icon: IconName; lines: (IconName | 'dot')[]; sample?: string }[] = [
  { icon: 'gesture-tap', sample: 'بَ تَ ثَ', lines: ['gesture-tap', 'replay', 'play-circle-outline'] },
  { icon: 'volume-high', lines: ['play', 'dot', 'speedometer-slow'] },
  { icon: 'magnify-plus-outline', lines: ['format-size', 'image-outline', 'bookmark-outline'] },
];

/** First-run introduction (also reachable from Settings). Calls onDone when finished or skipped. */
export function Onboarding({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const t = useTheme();
  const tr = useT();
  const styles = useMemo(() => createStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const slide = SLIDES[i];
  const text = tr.onboarding.slides[i];
  const last = i === SLIDES.length - 1;

  const finish = () => {
    setI(0);
    onDone();
  };

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={finish} statusBarTranslucent>
      <View style={[styles.root, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.top}>
          <Bn size={13} color={t.muted}>
            {tr.common.num(i + 1)} / {tr.common.num(SLIDES.length)}
          </Bn>
          {!last ? (
            <Pressable onPress={finish} accessibilityRole="button" hitSlop={10}>
              <Bn size={14} bold color={t.green}>
                {tr.onboarding.skip}
              </Bn>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.body}>
          <View style={styles.badge}>
            <MaterialCommunityIcons name={slide.icon} size={48} color={t.onPrimary} />
          </View>
          <Bn size={22} bold align="center" color={t.greenDark}>
            {text.title}
          </Bn>
          {slide.sample ? (
            <Ar size={40} color={t.green}>
              {slide.sample}
            </Ar>
          ) : null}
          <View style={styles.lines}>
            {slide.lines.map((icon, k) => (
              <View key={icon} style={styles.line}>
                {icon === 'dot' ? (
                  <View style={styles.dotWrap}>
                    <View style={[styles.dot, { backgroundColor: t.pending }]} />
                  </View>
                ) : (
                  <MaterialCommunityIcons name={icon} size={22} color={t.green} />
                )}
                <Bn size={14.5} color={t.inkSoft} style={{ flex: 1 }}>
                  {text.lines[k]}
                </Bn>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.dots}>
          {SLIDES.map((s, k) => (
            <View key={s.icon} style={[styles.pager, k === i && { backgroundColor: t.green, width: 22 }]} />
          ))}
        </View>
        <View style={styles.actions}>
          {i > 0 ? (
            <View style={{ flex: 1 }}>
              <Button label={tr.onboarding.previous} icon="chevron-left" variant="ghost" onPress={() => setI(i - 1)} />
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            <Button label={last ? tr.onboarding.finish : tr.onboarding.next} icon={last ? 'check' : 'chevron-right'} onPress={last ? finish : () => setI(i + 1)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg, paddingHorizontal: space.xl, gap: space.lg },
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 32 },
    body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, maxWidth: 560, width: '100%', alignSelf: 'center' },
    badge: { width: 96, height: 96, borderRadius: 48, backgroundColor: t.green, alignItems: 'center', justifyContent: 'center' },
    lines: { gap: space.md, alignSelf: 'stretch', marginTop: space.sm },
    line: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
    dotWrap: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
    dot: { width: 7, height: 7, borderRadius: 4 },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
    pager: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: t.border },
    actions: { flexDirection: 'row', gap: space.md, maxWidth: 560, width: '100%', alignSelf: 'center' },
  });
