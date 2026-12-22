import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';

import { ArabicTappable } from '@/components/arabic/ArabicTappable';
import { Bn } from '@/components/ui/Text';
import { Button, Card, Empty, ProgressBar, Row, Screen, SectionTitle } from '@/components/ui/kit';
import { MIN_TOUCH, space } from '@/constants/theme';
import {
  getCompletedLessons,
  getDailyActivity,
  getPracticeTaps,
  getQuizStats,
  isMastered,
  type QuizStat,
  getPracticeTotals,
  getRecentPages,
  getVisitedPageIds,
  recordPracticeTap,
  resetProgress,
} from '@/database/queries';
import { useSettings, useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { useLanguage, useT } from '@/i18n';
import {
  LESSONS,
  PAGE_COUNT,
  curatedPageNumbers,
    getPage,
  lessonIdForPage,
  pageId,
  pagesOfLesson,
  printedFromId,
} from '@/services/content/pages';
import { hasAudio } from '@/services/content/assets';
import { lessonIn, lessonsIn } from '@/services/content/translate';
import { collectElements } from '@/services/content/walk';
import { computeStreak } from '@/services/progress/daily';
import { quizPool } from '@/services/practice/quiz';
import type { Element, LessonId } from '@/types/content';

interface ItemRef {
  el: Element;
  page: number;
  lessonId: LessonId;
}

/** Every distinct tappable item of a lesson's digitized pages, in book order. */
function itemsOfLesson(lessonId: LessonId): ItemRef[] {
  const out: ItemRef[] = [];
  for (const p of pagesOfLesson(lessonId).filter((n) => curatedPageNumbers().includes(n))) {
    const pg = getPage(p);
    for (const el of collectElements(pg)) out.push({ el, page: p, lessonId: pg.lessonId });
  }
  return out;
}

export default function Progress() {
  const db = useSQLiteContext();
  const t = useTheme();
  const tr = useT();
  const lang = useLanguage();
  const { fontScale } = useSettings();
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());
  const recent = useUserQuery((d) => getRecentPages(d, 8), []);
  const practice = useUserQuery(getPracticeTotals, { items: 0, taps: 0 });
  const taps = useUserQuery(getPracticeTaps, {} as Record<string, number>);
  const quizStats = useUserQuery(getQuizStats, {} as Record<string, QuizStat>);
  const daily = useUserQuery(getDailyActivity, { todayPages: 0, todayAnswers: 0, activeDays: [] });
  const streak = computeStreak(daily.activeDays);

  const itemsByLesson = useMemo(() => {
    const map = new Map<LessonId, ItemRef[]>();
    for (const l of LESSONS) map.set(l.id, itemsOfLesson(l.id));
    return map;
  }, []);

  // Lessons the learner has started (any page opened, marked complete, or tapped).
  const started = useMemo(() => {
    const set = new Set<LessonId>();
    for (const id of visited) set.add(lessonIdForPage(printedFromId(id)));
    for (const id of completed) set.add(id);
    for (const items of itemsByLesson.values()) {
      if (items.some((it) => (taps[it.el.id] ?? 0) > 0)) set.add(items[0].lessonId);
    }
    return set;
  }, [completed, itemsByLesson, taps, visited]);

  // Weak items: least-practised items in the lessons the learner has started.
  const weak = useMemo(() => {
    const list: ItemRef[] = [];
    for (const id of started) {
      if (id) list.push(...(itemsByLesson.get(id) ?? []));
    }
    return list
      .map((it, order) => ({ ...it, order, count: taps[it.el.id] ?? 0 }))
      .sort((a, b) => a.count - b.count || a.order - b.order)
      .slice(0, 8);
  }, [itemsByLesson, started, taps]);

  // Recorded, quiz-able items per lesson, for the "শুনে চেনা" mastery bar.
  const quizPools = useMemo(() => {
    const map = new Map<LessonId, Element[]>();
    for (const [id, items] of itemsByLesson) map.set(id, quizPool(items.map((i) => i.el), hasAudio));
    return map;
  }, [itemsByLesson]);
  const masteredTotal = useMemo(
    () => [...quizPools.values()].reduce((n, pool) => n + pool.filter((e) => isMastered(quizStats[e.audioId])).length, 0),
    [quizPools, quizStats],
  );

  /** Plain-text summary, shared through the phone's own share sheet (nothing is uploaded by the app). */
  const share = () => {
    const lines = [
      tr.progress.shareTitle,
      `${tr.common.pagesRead}: ${tr.common.num(visited.size)} / ${tr.common.num(PAGE_COUNT)}`,
      `${tr.common.lessonsDone}: ${tr.common.num(completed.size)} / ${tr.common.num(LESSONS.length)}`,
      tr.progress.shareMastered(masteredTotal),
      `${tr.progress.streakDays}: ${tr.common.num(streak)}`,
      ...lessonsIn(lang).filter((l) => completed.has(l.id)).map((l) => `✓ ${l.label}`),
    ];
    Share.share({ message: lines.join('\n') }).catch(() => {});
  };

  const onTap = (el: Element) => {
    recordPracticeTap(db, el.id, el.audioId).catch(() => {});
  };

  const confirmReset = () =>
    Alert.alert(tr.progress.resetTitle, tr.progress.resetBody, [
      { text: tr.progress.resetNo, style: 'cancel' },
      { text: tr.progress.resetYes, style: 'destructive', onPress: () => resetProgress(db) },
    ]);

  return (
    <Screen>
      <Card>
        <Stat label={tr.common.pagesRead} value={`${tr.common.num(visited.size)} / ${tr.common.num(PAGE_COUNT)}`} />
        <ProgressBar value={visited.size / PAGE_COUNT} />
        <Stat label={tr.common.lessonsDone} value={`${tr.common.num(completed.size)} / ${tr.common.num(LESSONS.length)}`} />
        <ProgressBar value={completed.size / LESSONS.length} />
        <Stat label={tr.progress.practised} value={tr.progress.practisedValue(practice.items, practice.taps)} />
        <Stat label={tr.practice.mastered} value={tr.progress.items(masteredTotal)} />
        <Stat label={tr.progress.streakDays} value={tr.progress.days(streak)} />
      </Card>
      <Button label={tr.progress.share} icon="share-variant-outline" variant="ghost" onPress={share} />

      <SectionTitle>{tr.progress.byLesson}</SectionTitle>
      {lessonsIn(lang).map((l) => {
        const pages = pagesOfLesson(l.id);
        const seen = pages.filter((p) => visited.has(pageId(p))).length;
        const items = itemsByLesson.get(l.id) ?? [];
        const practiced = items.filter((it) => (taps[it.el.id] ?? 0) > 0).length;
        const pool = quizPools.get(l.id) ?? [];
        const mastered = pool.filter((e) => isMastered(quizStats[e.audioId])).length;
        return (
          <View key={l.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', gap: space.xs, alignItems: 'center' }}>
                <Bn size={14}>{l.label}</Bn>
                {completed.has(l.id) ? <MaterialCommunityIcons name="check-circle" size={16} color={t.green} /> : null}
              </View>
              <Bn size={12.5} color={t.muted}>
                {tr.common.num(seen)}/{tr.common.num(pages.length)}
              </Bn>
            </View>
            <ProgressBar value={pages.length ? seen / pages.length : 0} />
            {items.length > 0 ? (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Bn size={12} color={t.muted}>
                    {tr.progress.practiceMastered}
                  </Bn>
                  <Bn size={12} color={t.muted}>
                    {tr.common.num(practiced)}/{tr.common.num(items.length)}
                  </Bn>
                </View>
                <ProgressBar value={practiced / items.length} color={t.green} />
              </>
            ) : null}
            {pool.length >= 2 ? (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Bn size={12} color={t.muted}>
                    {tr.practice.mastered}
                  </Bn>
                  <Bn size={12} color={t.muted}>
                    {tr.common.num(mastered)}/{tr.common.num(pool.length)}
                  </Bn>
                </View>
                <ProgressBar value={mastered / pool.length} color={t.greenDark} />
              </>
            ) : null}
          </View>
        );
      })}

      <SectionTitle>{tr.progress.weak}</SectionTitle>
      <Bn size={12.5} color={t.muted}>
        {tr.progress.weakIntro}
      </Bn>
      {weak.length === 0 ? (
        <Empty icon="gesture-tap" text={tr.progress.weakEmpty} />
      ) : (
        <Card style={{ gap: space.md }}>
          {weak.map((it) => (
            <View key={it.el.id} style={styles.weakRow}>
              <ArabicTappable el={it.el} size={Math.round(26 * fontScale)} variant="inline" onTap={onTap} />
              <View style={{ flex: 1, gap: 2 }}>
                <Bn size={12.5} bold>
                  {tr.common.page(it.page)}
                </Bn>
                <Bn size={11.5} color={t.muted}>
                  {it.count > 0 ? tr.progress.practisedTimes(it.count) : tr.progress.notPractised}
                </Bn>
              </View>
              <Pressable
                onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(it.page) } })}
                accessibilityRole="button"
                accessibilityLabel={tr.common.openPage(it.page)}
                hitSlop={6}
                style={styles.openPage}
              >
                <MaterialCommunityIcons name="book-open-page-variant-outline" size={22} color={t.green} />
              </Pressable>
            </View>
          ))}
        </Card>
      )}

      <SectionTitle>{tr.progress.recent}</SectionTitle>
      {recent.length === 0 ? (
        <Empty icon="history" text={tr.progress.recentEmpty} />
      ) : (
        recent.map((r) => {
          const n = printedFromId(r.page_id);
          return (
            <Row
              key={r.page_id}
              icon="history"
              title={tr.common.page(n)}
              subtitle={`${lessonIn(getPage(n).lessonId, lang)?.label ?? ''} • ${tr.common.date(r.last_opened_at)}`}
              onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(n) } })}
            />
          );
        })
      )}

      <Button label={tr.progress.reset} icon="restore" variant="ghost" onPress={confirmReset} />
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Bn size={14} color={t.inkSoft}>
        {label}
      </Bn>
      <Bn size={14} bold>
        {value}
      </Bn>
    </View>
  );
}

const styles = StyleSheet.create({
  weakRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  openPage: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
