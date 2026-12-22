import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppLogo } from '@/components/AppLogo';
import { CoverStart } from '@/components/CoverStart';
import { Onboarding } from '@/components/Onboarding';
import { Ar, Bn } from '@/components/ui/Text';
import { Card, ProgressBar, Screen, type IconName } from '@/components/ui/kit';
import { bnNum, radius, space, type Palette } from '@/constants/theme';
import { getCompletedLessons, getDailyActivity, getLastPage, getVisitedPageIds } from '@/database/queries';
import { useSettings, useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { FIRST_PAGE, LESSONS, PAGE_COUNT, getLesson, getPage, printedFromId } from '@/services/content/pages';
import { computeStreak } from '@/services/progress/daily';

/** The cover start screen shows once per app launch; coming back to Home later skips it. */
let coverShown = false;

type MenuHref = '/contents' | '/lessons' | '/practice' | '/bookmarks' | '/progress' | '/settings' | '/about';

const MENU: { label: string; icon: IconName; href: MenuHref }[] = [
  { label: 'সূচিপত্র', icon: 'format-list-numbered', href: '/contents' },
  { label: 'পাঠসমূহ', icon: 'book-open-page-variant-outline', href: '/lessons' },
  { label: 'অনুশীলন', icon: 'gesture-tap', href: '/practice' },
  { label: 'বুকমার্ক', icon: 'bookmark-outline', href: '/bookmarks' },
  { label: 'অগ্রগতি', icon: 'chart-donut', href: '/progress' },
  { label: 'সেটিংস', icon: 'cog-outline', href: '/settings' },
  { label: 'নির্দেশিকা', icon: 'account-supervisor-outline', href: '/about' },
];

export default function Home() {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const lastPage = useUserQuery(getLastPage, null);
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());
  const daily = useUserQuery(getDailyActivity, { todayPages: 0, todayAnswers: 0, activeDays: [] });
  const { ready, onboarded, setOnboarded, dailyGoal } = useSettings();
  const [showCover, setShowCover] = useState(!coverShown);
  const closeCover = () => {
    coverShown = true;
    setShowCover(false);
  };
  const streak = computeStreak(daily.activeDays);
  const goalMet = daily.todayPages >= dailyGoal;
  const nextLesson = LESSONS.find((l) => !completed.has(l.id));

  const last = lastPage ? printedFromId(lastPage) : null;
  const lastLesson = last ? getLesson(getPage(last).lessonId) : null;

  return (
    <Screen padTop>
      <View style={styles.hero}>
        <View style={styles.heroText}>
          <AppLogo />
          <Ar size={30} bold color={t.greenDark}>
            قاعدة التلاوة
          </Ar>
          <Bn size={21} bold color={t.green} align="center">
            আস-সিরাত তিলাওয়াত কায়দা
          </Bn>
          <Bn size={12} color={t.muted} align="center">
            As-Sirat Publications
          </Bn>
          <Bn size={13} color={t.inkSoft} align="center">
            বইয়ের প্রতিটি হরফ চাপুন — সহীহ উচ্চারণ শুনুন
          </Bn>
        </View>
      </View>

      <Card style={styles.continue}>
        <Bn size={14} color={t.goldSoft}>
          {last ? 'যেখানে থেমেছিলেন' : 'শুরু করুন'}
        </Bn>
        <Bn size={19} bold color={t.white}>
          {last ? `পৃষ্ঠা ${bnNum(last)}${lastLesson ? ` — ${lastLesson.label}` : ''}` : `পৃষ্ঠা ${bnNum(FIRST_PAGE)} — ${LESSONS[0].label}`}
        </Bn>
        <View style={{ alignSelf: 'flex-start', marginTop: space.xs }}>
          <Pressable
            onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(last ?? FIRST_PAGE) } })}
            accessibilityRole="button"
            style={styles.continueBtn}
          >
            <MaterialCommunityIcons name="book-open-variant" size={20} color={t.onGold} />
            <Bn size={15} bold color={t.onGold}>
              {last ? 'পড়া চালিয়ে যান' : 'পড়া শুরু করুন'}
            </Bn>
          </Pressable>
        </View>
      </Card>

      <Card>
        <View style={styles.statRow}>
          <View style={styles.goalTitle}>
            <MaterialCommunityIcons name={goalMet ? 'check-circle' : 'target'} size={20} color={goalMet ? t.green : t.gold} />
            <Bn size={15} bold>
              আজকের লক্ষ্য
            </Bn>
          </View>
          <Bn size={14} bold color={goalMet ? t.green : t.ink}>
            {bnNum(Math.min(daily.todayPages, dailyGoal))} / {bnNum(dailyGoal)} পৃষ্ঠা
          </Bn>
        </View>
        <ProgressBar value={daily.todayPages / dailyGoal} color={goalMet ? t.green : t.gold} />
        <View style={styles.statRow}>
          <View style={styles.goalTitle}>
            <MaterialCommunityIcons name="fire" size={18} color={streak > 0 ? t.gold : t.borderStrong} />
            <Bn size={13} color={t.inkSoft}>
              {streak > 0 ? `টানা ${bnNum(streak)} দিন পড়ছেন` : 'আজ পড়া শুরু করলে টানা দিনের হিসাব শুরু হবে'}
            </Bn>
          </View>
          {daily.todayAnswers > 0 ? (
            <Bn size={12} color={t.muted}>
              আজ কুইজ: {bnNum(daily.todayAnswers)}টি
            </Bn>
          ) : null}
        </View>
        <Bn size={12} color={t.muted}>
          {goalMet ? 'মাশাআল্লাহ! আজকের লক্ষ্য পূরণ হয়েছে।' : 'অল্প অল্প করে প্রতিদিন পড়াই সবচেয়ে উপকারী।'}
        </Bn>
      </Card>

      <Card>
        <View style={styles.statRow}>
          <Bn size={14} color={t.inkSoft}>
            পড়া পৃষ্ঠা
          </Bn>
          <Bn size={14} bold>
            {bnNum(visited.size)} / {bnNum(PAGE_COUNT)}
          </Bn>
        </View>
        <ProgressBar value={visited.size / PAGE_COUNT} />
        <View style={styles.statRow}>
          <Bn size={14} color={t.inkSoft}>
            সম্পন্ন পাঠ
          </Bn>
          <Bn size={14} bold>
            {bnNum(completed.size)} / {bnNum(LESSONS.length)}
          </Bn>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {LESSONS.map((l) => {
            const done = completed.has(l.id);
            const isNext = nextLesson?.id === l.id;
            return (
              <Pressable
                key={l.id}
                onPress={() => router.push({ pathname: '/lessons/[id]', params: { id: l.id } })}
                accessibilityRole="button"
                accessibilityLabel={`${l.label}${done ? ' — সম্পন্ন' : ''}`}
                style={[styles.chip, done && styles.chipDone, isNext && styles.chipNext]}
              >
                {done ? <MaterialCommunityIcons name="check" size={14} color={t.green} /> : null}
                <Bn size={12.5} bold={isNext} color={done ? t.green : t.inkSoft}>
                  {l.label}
                </Bn>
              </Pressable>
            );
          })}
        </ScrollView>
      </Card>

      <View style={styles.menu}>
        {MENU.map((m) => (
          <Pressable
            key={m.href}
            onPress={() => router.push(m.href)}
            accessibilityRole="button"
            android_ripple={{ color: t.goldSoft }}
            style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}
          >
            <MaterialCommunityIcons name={m.icon} size={28} color={t.green} />
            <Bn size={14.5} bold>
              {m.label}
            </Bn>
          </Pressable>
        ))}
      </View>

      <CoverStart
        visible={showCover}
        lastPage={last}
        onStart={closeCover}
        onContinue={() => {
          closeCover();
          router.push({ pathname: '/reader/[page]', params: { page: String(last ?? FIRST_PAGE) } });
        }}
      />
      <Onboarding visible={ready && !onboarded && !showCover} onDone={() => setOnboarded(true)} />
    </Screen>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    hero: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
    heroText: { flex: 1, alignItems: 'center', gap: 2 },
    continue: { backgroundColor: t.heroBg, borderColor: t.green, gap: 2 },
    continueBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      backgroundColor: t.goldSoft,
      borderRadius: radius.pill,
      paddingHorizontal: space.lg,
      minHeight: 46,
    },
    statRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
    goalTitle: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
    chips: { gap: space.xs, paddingTop: space.xs },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      minHeight: 36,
      paddingHorizontal: space.md,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.cardAlt,
    },
    chipDone: { borderColor: t.green, backgroundColor: t.greenSoft },
    chipNext: { borderColor: t.gold, borderWidth: 2 },
    menu: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
    tile: {
      width: '47.8%',
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.xs,
      paddingVertical: space.lg,
      backgroundColor: t.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: t.border,
    },
  });
