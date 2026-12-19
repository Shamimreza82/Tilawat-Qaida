import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Bn } from '@/components/ui/Text';
import { Button, type IconName } from '@/components/ui/kit';
import { bnNum, radius, space, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';

interface Slide {
  icon: IconName;
  title: string;
  lines: { icon?: IconName; dot?: boolean; text: string }[];
  sample?: string;
}

const SLIDES: Slide[] = [
  {
    icon: 'gesture-tap',
    title: 'আরবি চাপুন, উচ্চারণ শুনুন',
    sample: 'بَ تَ ثَ',
    lines: [
      { icon: 'gesture-tap', text: 'বইয়ের প্রতিটি আরবি হরফ ও শব্দ চাপলে রেকর্ড করা সহীহ উচ্চারণ বাজবে।' },
      { icon: 'replay', text: 'যতবার চাপবেন, ততবার শুরু থেকে বাজবে। শুনে নিজে বলুন।' },
      { icon: 'play-circle-outline', text: '“সব শুনুন” চাপলে পৃষ্ঠার সব উচ্চারণ একটার পর একটা বাজবে।' },
    ],
  },
  {
    icon: 'volume-high',
    title: 'অডিওর চিহ্নগুলো',
    lines: [
      { icon: 'play', text: 'পৃষ্ঠার নিচের প্লেয়ারে ওই পৃষ্ঠার বাংলা ব্যাখ্যা শোনা যায়।' },
      {
        dot: true,
        text: 'হরফের কোণে ছোট ধূসর বিন্দু মানে ওই উচ্চারণের অডিও এখনো রেকর্ড হয়নি — তখন কোনো আওয়াজ বাজবে না, অন্য কিছুও বাজানো হবে না।',
      },
      { icon: 'speedometer-slow', text: 'নিচের গতি (০.৭৫×) ও পুনরাবৃত্তি (২×/৩×) বোতাম দিয়ে ধীরে বা বারবার শুনুন।' },
    ],
  },
  {
    icon: 'magnify-plus-outline',
    title: 'লেখা বড় করুন, মূল বই দেখুন',
    lines: [
      { icon: 'format-size', text: 'উপরের “Tt” চিহ্নে চাপ দিয়ে লেখার আকার বদলান।' },
      { icon: 'image-outline', text: 'ছবির চিহ্নে চাপ দিলে মূল বইয়ের পৃষ্ঠা দেখা যাবে; ছবিতে চাপ দিলে বড় করে দেখা যায়।' },
      { icon: 'bookmark-outline', text: 'বুকমার্ক চিহ্নে পৃষ্ঠা সংরক্ষণ করুন — পরে সহজে খুঁজে পাবেন।' },
    ],
  },
];

/** First-run introduction (also reachable from Settings). Calls onDone when finished or skipped. */
export function Onboarding({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const slide = SLIDES[i];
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
            {bnNum(i + 1)} / {bnNum(SLIDES.length)}
          </Bn>
          {!last ? (
            <Pressable onPress={finish} accessibilityRole="button" hitSlop={10}>
              <Bn size={14} bold color={t.green}>
                এড়িয়ে যান
              </Bn>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.body}>
          <View style={styles.badge}>
            <MaterialCommunityIcons name={slide.icon} size={48} color={t.onPrimary} />
          </View>
          <Bn size={22} bold align="center" color={t.greenDark}>
            {slide.title}
          </Bn>
          {slide.sample ? (
            <Ar size={40} color={t.green}>
              {slide.sample}
            </Ar>
          ) : null}
          <View style={styles.lines}>
            {slide.lines.map((l) => (
              <View key={l.text} style={styles.line}>
                {l.dot ? (
                  <View style={styles.dotWrap}>
                    <View style={[styles.dot, { backgroundColor: t.pending }]} />
                  </View>
                ) : (
                  <MaterialCommunityIcons name={l.icon ?? 'circle-small'} size={22} color={t.green} />
                )}
                <Bn size={14.5} color={t.inkSoft} style={{ flex: 1 }}>
                  {l.text}
                </Bn>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.dots}>
          {SLIDES.map((s, k) => (
            <View key={s.title} style={[styles.pager, k === i && { backgroundColor: t.green, width: 22 }]} />
          ))}
        </View>
        <View style={styles.actions}>
          {i > 0 ? (
            <View style={{ flex: 1 }}>
              <Button label="আগের" icon="chevron-left" variant="ghost" onPress={() => setI(i - 1)} />
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            <Button label={last ? 'শুরু করুন' : 'পরের'} icon={last ? 'check' : 'chevron-right'} onPress={last ? finish : () => setI(i + 1)} />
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
