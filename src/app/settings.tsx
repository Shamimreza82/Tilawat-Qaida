import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { Button, Card, Screen, SectionTitle } from '@/components/ui/kit';
import { MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { resetProgress } from '@/database/queries';
import { CLIP_RATES, CLIP_REPEATS, FONT_SCALES, THEMES, useSettings, useTheme, type ViewMode } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import { hasAudio } from '@/services/content/assets';
import { PAGE_NUMBERS, curatedPageNumbers, getPage } from '@/services/content/pages';
import { collectElements } from '@/services/content/walk';
import { BILINGUAL, LANGUAGES } from '@/i18n/languages';
import { DAILY_GOALS } from '@/services/progress/daily';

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
  const tr = useT();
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
    Alert.alert(tr.progress.resetTitle, tr.settings.resetBody, [
      { text: tr.progress.resetNo, style: 'cancel' },
      { text: tr.progress.resetYes, style: 'destructive', onPress: () => resetProgress(db) },
    ]);

  return (
    <Screen>
      <SectionTitle>{BILINGUAL.settingsTitle}</SectionTitle>
      <Card>
        <Segment options={LANGUAGES.map((l) => [l.id, l.name])} value={language ?? 'bn'} onChange={setLanguage} />
      </Card>

      <SectionTitle>{tr.settings.theme}</SectionTitle>
      <Card>
        <View style={styles.segment}>
          {THEMES.map((m) => (
            <Pressable
              key={m}
              onPress={() => setTheme(m)}
              accessibilityRole="radio"
              accessibilityState={{ selected: theme === m }}
              accessibilityLabel={tr.settings.themes[m]}
              style={[styles.segBtn, { flex: 1 }, theme === m && styles.segOn]}
            >
              <Bn size={13} bold color={theme === m ? t.onPrimary : t.green} align="center">
                {tr.settings.themes[m]}
              </Bn>
            </Pressable>
          ))}
        </View>
        <Bn size={12.5} color={t.muted}>
          {tr.settings.themeHint}
        </Bn>
      </Card>

      <SectionTitle>{tr.settings.fontSize}</SectionTitle>
      <Card>
        <View style={styles.segment}>
          {FONT_SCALES.map((s) => (
            <Pressable
              key={s}
              onPress={() => setFontScale(s)}
              accessibilityRole="radio"
              accessibilityState={{ selected: fontScale === s }}
              accessibilityLabel={`${tr.common.num(Math.round(s * 100))}%`}
              style={[styles.segBtn, fontScale === s && styles.segOn]}
            >
              <Bn size={13} bold color={fontScale === s ? t.onPrimary : t.green}>
                {tr.common.num(Math.round(s * 100))}%
              </Bn>
            </Pressable>
          ))}
        </View>
        <Ar size={Math.round(36 * fontScale)}>بَ تَ ثَ</Ar>
      </Card>

      <SectionTitle>{tr.settings.viewMode}</SectionTitle>
      <Card>
        <View style={styles.segment}>
          {(
            [
              ['native', tr.settings.viewNative],
              ['scan', tr.settings.viewScan],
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
          {tr.settings.viewHint}
        </Bn>
      </Card>

      <SectionTitle>{tr.settings.tapAndSound}</SectionTitle>
      <Card>
        <Toggle
          label={tr.settings.autoPlay}
          description={tr.settings.autoPlayHint}
          value={autoPlay}
          onChange={setAutoPlay}
        />
        <View style={[styles.divider, { backgroundColor: t.border }]} />
        <Toggle
          label={tr.settings.haptic}
          description={tr.settings.hapticHint}
          value={haptic}
          onChange={setHaptic}
        />
        <View style={[styles.divider, { backgroundColor: t.border }]} />
        <Bn size={14.5} bold>
          {tr.settings.speed}
        </Bn>
        <Segment
          options={CLIP_RATES.map((r) => [r, `${tr.common.num(r)}×`])}
          value={clipRate}
          onChange={setClipRate}
        />
        <Bn size={14.5} bold>
          {tr.settings.repeat}
        </Bn>
        <Segment
          options={CLIP_REPEATS.map((r) => [r, tr.settings.times(r)])}
          value={clipRepeat}
          onChange={setClipRepeat}
        />
        <Bn size={12} color={t.muted}>
          {tr.settings.speedHint}
        </Bn>
      </Card>

      <SectionTitle>{tr.settings.dailyGoal}</SectionTitle>
      <Card>
        <Segment
          options={DAILY_GOALS.map((g) => [g, tr.common.pages(g)])}
          value={dailyGoal}
          onChange={setDailyGoal}
        />
        <Bn size={12.5} color={t.muted}>
          {tr.settings.dailyGoalHint}
        </Bn>
      </Card>

      <SectionTitle>{tr.screens.progress}</SectionTitle>
      <Card>
        <Bn size={12.5} color={t.inkSoft}>
          {tr.settings.resetHint}
        </Bn>
        <Button label={tr.progress.reset} icon="restore" variant="ghost" onPress={confirmReset} />
      </Card>

      <SectionTitle>{tr.settings.contentStatus}</SectionTitle>
      <Card>
        <Info label={tr.settings.totalPages} value={tr.settings.totalPagesValue(PAGE_NUMBERS.length, PAGE_NUMBERS[0], PAGE_NUMBERS.at(-1)!)} />
        <Info label={tr.settings.digitalPages} value={curated.length ? curated.map(tr.common.num).join(', ') : '—'} />
        <Info label={tr.settings.recordedAudio} value={`${tr.common.num(cov.recorded)} / ${tr.common.num(cov.total)}`} />
        <Bn size={12.5} color={t.inkSoft}>
          {tr.settings.draftNote}
        </Bn>
      </Card>

      <SectionTitle>{tr.settings.about}</SectionTitle>
      <Card>
        <Ar size={24} color={t.greenDark}>
          قاعدة التلاوة
        </Ar>
        <Bn size={14} align="center">
          {tr.settings.edition}
        </Bn>
        <Info label={tr.settings.publisher} value="As-Sirat Publications" />
        <Info label={tr.settings.version} value={tr.common.num(Constants.expoConfig?.version ?? '1.0.0')} />
        <Button label={tr.common.guide} icon="account-supervisor-outline" variant="ghost" onPress={() => router.push('/about')} />
        <Bn size={12} color={t.muted}>
          {tr.settings.fontsAndPrivacy}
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
