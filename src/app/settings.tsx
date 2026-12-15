import Constants from 'expo-constants';
import { Pressable, StyleSheet, View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { Card, Screen, SectionTitle } from '@/components/ui/kit';
import { bnNum, colors, MIN_TOUCH, radius, space } from '@/constants/theme';
import { FONT_SCALES, useSettings, type ViewMode } from '@/hooks/useSettings';
import { hasAudio } from '@/services/content/assets';
import { MISSING_FRONT_PAGES, PAGE_NUMBERS, curatedPageNumbers, getPage } from '@/services/content/pages';
import { collectElements } from '@/services/content/walk';

function audioCoverage() {
  const ids = new Set<string>();
  for (const n of PAGE_NUMBERS) {
    const p = getPage(n);
    if (p.status === 'scan-only') continue;
    ids.add(p.explanationAudioId);
    for (const e of collectElements(p)) ids.add(e.audioId);
  }
  const recorded = [...ids].filter(hasAudio).length;
  return { total: ids.size, recorded };
}

export default function Settings() {
  const { fontScale, setFontScale, viewMode, setViewMode } = useSettings();
  const curated = curatedPageNumbers();
  const cov = audioCoverage();

  return (
    <Screen>
      <SectionTitle>লেখার আকার</SectionTitle>
      <Card>
        <View style={styles.segment}>
          {FONT_SCALES.map((s) => (
            <Pressable
              key={s}
              onPress={() => setFontScale(s)}
              accessibilityRole="radio"
              accessibilityState={{ selected: fontScale === s }}
              accessibilityLabel={`${bnNum(Math.round(s * 100))}%`}
              style={[styles.segBtn, fontScale === s && styles.segOn]}
            >
              <Bn size={13} bold color={fontScale === s ? colors.white : colors.green}>
                {bnNum(Math.round(s * 100))}%
              </Bn>
            </Pressable>
          ))}
        </View>
        <Ar size={Math.round(36 * fontScale)}>بَ تَ ثَ</Ar>
      </Card>

      <SectionTitle>পৃষ্ঠা দেখার ধরন</SectionTitle>
      <Card>
        <View style={styles.segment}>
          {(
            [
              ['native', 'ডিজিটাল (হরফ চাপা যায়)'],
              ['scan', 'মূল বইয়ের ছবি'],
            ] as [ViewMode, string][]
          ).map(([m, label]) => (
            <Pressable
              key={m}
              onPress={() => setViewMode(m)}
              accessibilityRole="radio"
              accessibilityState={{ selected: viewMode === m }}
              style={[styles.segBtn, { flex: 1 }, viewMode === m && styles.segOn]}
            >
              <Bn size={13} bold color={viewMode === m ? colors.white : colors.green} align="center">
                {label}
              </Bn>
            </Pressable>
          ))}
        </View>
        <Bn size={12.5} color={colors.muted}>
          যে পৃষ্ঠা এখনো ডিজিটাল হয়নি, সেগুলো সবসময় মূল ছবিতে দেখাবে।
        </Bn>
      </Card>

      <SectionTitle>কন্টেন্টের অবস্থা</SectionTitle>
      <Card>
        <Info label="মোট পৃষ্ঠা" value={`${bnNum(PAGE_NUMBERS.length)} (পৃষ্ঠা ${bnNum(PAGE_NUMBERS[0])}–${bnNum(PAGE_NUMBERS.at(-1)!)})`} />
        <Info label="ডিজিটাল পৃষ্ঠা" value={curated.length ? curated.map(bnNum).join(', ') : '—'} />
        <Info label="রেকর্ড করা অডিও" value={`${bnNum(cov.recorded)} / ${bnNum(cov.total)}`} />
        <Bn size={12.5} color={colors.inkSoft}>
          ডিজিটাল পৃষ্ঠাগুলো এখনো খসড়া — উস্তাদ/ক্বারী সাহেবের যাচাইয়ের অপেক্ষায়। যেসব অডিও রেকর্ড হয়নি, সেগুলোর জায়গায় অন্য কোনো
          আওয়াজ বাজানো হয় না।
        </Bn>
        <Bn size={12.5} color={colors.inkSoft}>
          মূল বইয়ের পৃষ্ঠা {MISSING_FRONT_PAGES.map(bnNum).join(', ')} উৎস ফাইলে নেই।
        </Bn>
      </Card>

      <SectionTitle>পরিচিতি</SectionTitle>
      <Card>
        <Ar size={24} color={colors.greenDark}>
          قاعدة التلاوة
        </Ar>
        <Bn size={14} align="center">
          তিলাওয়াত কায়দা — ইন্টারঅ্যাকটিভ সংস্করণ
        </Bn>
        <Info label="সংস্করণ" value={bnNum(Constants.expoConfig?.version ?? '1.0.0')} />
        <Bn size={12} color={colors.muted}>
          ফন্ট: Noto Naskh Arabic ও Noto Serif Bengali (SIL Open Font License 1.1)। অ্যাপটি সম্পূর্ণ অফলাইনে চলে; কোনো তথ্য
          কোথাও পাঠানো হয় না।
        </Bn>
      </Card>
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
      <Bn size={14} color={colors.inkSoft}>
        {label}
      </Bn>
      <Bn size={14} bold style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </Bn>
    </View>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: 'row', gap: space.xs, flexWrap: 'wrap' },
  segBtn: {
    minHeight: MIN_TOUCH - 8,
    paddingHorizontal: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.green,
  },
  segOn: { backgroundColor: colors.green },
});
