import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { Button, Card, Screen, SectionTitle } from '@/components/ui/kit';
import { bnNum, MIN_TOUCH, radius, space, type Palette, type ThemeName } from '@/constants/theme';
import { resetProgress } from '@/database/queries';
import { CLIP_RATES, CLIP_REPEATS, FONT_SCALES, THEMES, useSettings, useTheme, type ViewMode } from '@/hooks/useSettings';
import { hasAudio } from '@/services/content/assets';
import { PAGE_NUMBERS, curatedPageNumbers, getPage } from '@/services/content/pages';
import { collectElements } from '@/services/content/walk';
import { BILINGUAL, LANGUAGES } from '@/i18n/languages';
import { DAILY_GOALS } from '@/services/progress/daily';

const THEME_LABELS: Record<ThemeName, string> = {
  light: 'সাদা',
  sepia: 'সেপিয়া',
  dark: 'রাত (গাঢ়)',
};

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
  const db = useSQLiteContext();
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const {
    language,
    setLanguage,
    fontScale,
    setFontScale,
    viewMode,
    setViewMode,
    theme,
    setTheme,
    haptic,
    setHaptic,
    autoPlay,
    setAutoPlay,
    clipRate,
    setClipRate,
    clipRepeat,
    setClipRepeat,
    dailyGoal,
    setDailyGoal,
  } = useSettings();
  const curated = curatedPageNumbers();
  const cov = audioCoverage();

  const confirmReset = () =>
    Alert.alert('অগ্রগতি মুছবেন?', 'পড়া পৃষ্ঠা, সম্পন্ন পাঠ ও অনুশীলনের হিসাব মুছে যাবে। বুকমার্ক ও সেটিংস থাকবে।', [
      { text: 'না', style: 'cancel' },
      { text: 'মুছুন', style: 'destructive', onPress: () => resetProgress(db) },
    ]);

  return (
    <Screen>
      <SectionTitle>{BILINGUAL.settingsTitle}</SectionTitle>
      <Card>
        <Segment options={LANGUAGES.map((l) => [l.id, l.name])} value={language ?? 'bn'} onChange={setLanguage} />
      </Card>

      <SectionTitle>পড়ার থিম</SectionTitle>
      <Card>
        <View style={styles.segment}>
          {THEMES.map((m) => (
            <Pressable
              key={m}
              onPress={() => setTheme(m)}
              accessibilityRole="radio"
              accessibilityState={{ selected: theme === m }}
              accessibilityLabel={THEME_LABELS[m]}
              style={[styles.segBtn, { flex: 1 }, theme === m && styles.segOn]}
            >
              <Bn size={13} bold color={theme === m ? t.onPrimary : t.green} align="center">
                {THEME_LABELS[m]}
              </Bn>
            </Pressable>
          ))}
        </View>
        <Bn size={12.5} color={t.muted}>
          রাতে পড়ার জন্য “রাত (গাঢ়)” আর দিনের আলোয় চোখের আরামের জন্য “সেপিয়া” বেছে নিন।
        </Bn>
      </Card>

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
              <Bn size={13} bold color={fontScale === s ? t.onPrimary : t.green}>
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
              <Bn size={13} bold color={viewMode === m ? t.onPrimary : t.green} align="center">
                {label}
              </Bn>
            </Pressable>
          ))}
        </View>
        <Bn size={12.5} color={t.muted}>
          যে পৃষ্ঠা এখনো ডিজিটাল হয়নি, সেগুলো সবসময় মূল ছবিতে দেখাবে।
        </Bn>
      </Card>

      <SectionTitle>ট্যাপ ও শব্দ</SectionTitle>
      <Card>
        <Toggle
          label="চাপলেই উচ্চারণ শুনুন"
          description="বন্ধ করলে নীরবে পড়া যাবে — হরফ চাপলে শব্দ বাজবে না।"
          value={autoPlay}
          onChange={setAutoPlay}
        />
        <View style={[styles.divider, { backgroundColor: t.border }]} />
        <Toggle
          label="ট্যাপে কম্পন"
          description="হরফ চাপলে হালকা স্পর্শ-কম্পন অনুভব হবে।"
          value={haptic}
          onChange={setHaptic}
        />
        <View style={[styles.divider, { backgroundColor: t.border }]} />
        <Bn size={14.5} bold>
          উচ্চারণের গতি
        </Bn>
        <Segment
          options={CLIP_RATES.map((r) => [r, `${bnNum(r)}×`])}
          value={clipRate}
          onChange={setClipRate}
        />
        <Bn size={14.5} bold>
          প্রতি চাপে কতবার বাজবে
        </Bn>
        <Segment
          options={CLIP_REPEATS.map((r) => [r, `${bnNum(r)} বার`])}
          value={clipRepeat}
          onChange={setClipRepeat}
        />
        <Bn size={12} color={t.muted}>
          ধীরে (০.৭৫×) বা বারবার শুনে উচ্চারণ ভালোভাবে রপ্ত করুন। পড়ার পাতার নিচের বোতাম দিয়েও বদলানো যায়।
        </Bn>
      </Card>

      <SectionTitle>দৈনিক লক্ষ্য</SectionTitle>
      <Card>
        <Segment
          options={DAILY_GOALS.map((g) => [g, `${bnNum(g)} পৃষ্ঠা`])}
          value={dailyGoal}
          onChange={setDailyGoal}
        />
        <Bn size={12.5} color={t.muted}>
          প্রতিদিন কয়টি পৃষ্ঠা পড়বেন — হোম স্ক্রিনে “আজকের লক্ষ্য” এই হিসাবে দেখাবে।
        </Bn>
      </Card>

      <SectionTitle>অগ্রগতি</SectionTitle>
      <Card>
        <Bn size={12.5} color={t.inkSoft}>
          পড়া পৃষ্ঠা, সম্পন্ন পাঠ ও অনুশীলনের হিসাব মুছে নতুন করে শুরু করতে পারেন। বুকমার্ক ও সেটিংস অক্ষত থাকবে।
        </Bn>
        <Button label="অগ্রগতি মুছে ফেলুন" icon="restore" variant="ghost" onPress={confirmReset} />
      </Card>

      <SectionTitle>কন্টেন্টের অবস্থা</SectionTitle>
      <Card>
        <Info label="মোট পৃষ্ঠা" value={`${bnNum(PAGE_NUMBERS.length)} (পৃষ্ঠা ${bnNum(PAGE_NUMBERS[0])}–${bnNum(PAGE_NUMBERS.at(-1)!)})`} />
        <Info label="ডিজিটাল পৃষ্ঠা" value={curated.length ? curated.map(bnNum).join(', ') : '—'} />
        <Info label="রেকর্ড করা অডিও" value={`${bnNum(cov.recorded)} / ${bnNum(cov.total)}`} />
        <Bn size={12.5} color={t.inkSoft}>
          ডিজিটাল পৃষ্ঠাগুলো এখনো খসড়া — উস্তাদ/ক্বারী সাহেবের যাচাইয়ের অপেক্ষায়। যেসব অডিও রেকর্ড হয়নি, সেগুলোর জায়গায় অন্য কোনো
          আওয়াজ বাজানো হয় না।
        </Bn>
      </Card>

      <SectionTitle>পরিচিতি</SectionTitle>
      <Card>
        <Ar size={24} color={t.greenDark}>
          قاعدة التلاوة
        </Ar>
        <Bn size={14} align="center">
          আস-সিরাত তিলাওয়াত কায়দা — ইন্টারঅ্যাকটিভ সংস্করণ
        </Bn>
        <Info label="মূল বইয়ের প্রকাশক" value="As-Sirat Publications" />
        <Info label="সংস্করণ" value={bnNum(Constants.expoConfig?.version ?? '1.0.0')} />
        <Button label="অভিভাবক ও শিক্ষকের নির্দেশিকা" icon="account-supervisor-outline" variant="ghost" onPress={() => router.push('/about')} />
        <Bn size={12} color={t.muted}>
          ফন্ট: Noto Naskh Arabic ও Noto Serif Bengali (SIL Open Font License 1.1)। অ্যাপটি সম্পূর্ণ অফলাইনে চলে; কোনো তথ্য
          কোথাও পাঠানো হয় না।
        </Bn>
      </Card>
    </Screen>
  );
}

function Segment<T extends number | string>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  return (
    <View style={styles.segment}>
      {options.map(([v, label]) => (
        <Pressable
          key={v}
          onPress={() => onChange(v)}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === v }}
          accessibilityLabel={label}
          style={[styles.segBtn, { flex: 1 }, value === v && styles.segOn]}
        >
          <Bn size={13} bold color={value === v ? t.onPrimary : t.green} align="center">
            {label}
          </Bn>
        </Pressable>
      ))}
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
      <Bn size={14} color={t.inkSoft}>
        {label}
      </Bn>
      <Bn size={14} bold style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </Bn>
    </View>
  );
}

function Toggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Bn size={14.5} bold>
          {label}
        </Bn>
        <Bn size={12} color={t.muted}>
          {description}
        </Bn>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ false: t.borderStrong, true: t.green }}
        thumbColor={value ? t.white : t.card}
      />
    </View>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    segment: { flexDirection: 'row', gap: space.xs, flexWrap: 'wrap' },
    segBtn: {
      minHeight: MIN_TOUCH - 8,
      paddingHorizontal: space.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: t.green,
    },
    segOn: { backgroundColor: t.green },
    divider: { height: StyleSheet.hairlineWidth },
  });
