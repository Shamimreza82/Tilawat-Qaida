import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';

import { ArabicTappable } from '@/components/arabic/ArabicTappable';
import { Bn } from '@/components/ui/Text';
import { Button, Card, Empty, ProgressBar, Row, Screen, SectionTitle } from '@/components/ui/kit';
import { bnNum, MIN_TOUCH, space } from '@/constants/theme';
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
import {
  LESSONS,
  PAGE_COUNT,
  curatedPageNumbers,
  getLesson,
  getPage,
  lessonIdForPage,
  pageId,
  pagesOfLesson,
  printedFromId,
} from '@/services/content/pages';
import { hasAudio } from '@/services/content/assets';
import { collectElements } from '@/services/content/walk';
import { computeStreak } from '@/services/progress/daily';
import { quizPool } from '@/services/practice/quiz';
import type { Element, LessonId } from '@/types/content';

const fmtDate = (ms: number) => {
  const d = new Date(ms);
  return bnNum(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
};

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
      'আস-সিরাত তিলাওয়াত কায়দা — আমার অগ্রগতি',
      `পড়া পৃষ্ঠা: ${bnNum(visited.size)} / ${bnNum(PAGE_COUNT)}`,
      `সম্পন্ন পাঠ: ${bnNum(completed.size)} / ${bnNum(LESSONS.length)}`,
      `শুনে চেনা আয়ত্ত: ${bnNum(masteredTotal)}টি হরফ/শব্দ`,
      `টানা পড়ার দিন: ${bnNum(streak)}`,
      ...LESSONS.filter((l) => completed.has(l.id)).map((l) => `✓ ${l.label}`),
    ];
    Share.share({ message: lines.join('\n') }).catch(() => {});
  };

  const onTap = (el: Element) => {
    recordPracticeTap(db, el.id, el.audioId).catch(() => {});
  };

  const confirmReset = () =>
    Alert.alert('অগ্রগতি মুছবেন?', 'পড়া পৃষ্ঠা, সম্পন্ন পাঠ ও অনুশীলনের হিসাব মুছে যাবে। বুকমার্ক থাকবে।', [
      { text: 'না', style: 'cancel' },
      { text: 'মুছুন', style: 'destructive', onPress: () => resetProgress(db) },
    ]);

  return (
    <Screen>
      <Card>
        <Stat label="পড়া পৃষ্ঠা" value={`${bnNum(visited.size)} / ${bnNum(PAGE_COUNT)}`} />
        <ProgressBar value={visited.size / PAGE_COUNT} />
        <Stat label="সম্পন্ন পাঠ" value={`${bnNum(completed.size)} / ${bnNum(LESSONS.length)}`} />
        <ProgressBar value={completed.size / LESSONS.length} />
        <Stat label="অনুশীলনে শোনা হরফ/শব্দ" value={`${bnNum(practice.items)} (মোট ${bnNum(practice.taps)} বার)`} />
        <Stat label="শুনে চেনা আয়ত্ত" value={`${bnNum(masteredTotal)}টি`} />
        <Stat label="টানা পড়ার দিন" value={`${bnNum(streak)} দিন`} />
      </Card>
      <Button label="অগ্রগতি শেয়ার করুন" icon="share-variant-outline" variant="ghost" onPress={share} />

      <SectionTitle>পাঠভিত্তিক</SectionTitle>
      {LESSONS.map((l) => {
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
                {bnNum(seen)}/{bnNum(pages.length)}
              </Bn>
            </View>
            <ProgressBar value={pages.length ? seen / pages.length : 0} />
            {items.length > 0 ? (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Bn size={12} color={t.muted}>
                    অনুশীলন আয়ত্ত
                  </Bn>
                  <Bn size={12} color={t.muted}>
                    {bnNum(practiced)}/{bnNum(items.length)}
                  </Bn>
                </View>
                <ProgressBar value={practiced / items.length} color={t.green} />
              </>
            ) : null}
            {pool.length >= 2 ? (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Bn size={12} color={t.muted}>
                    শুনে চেনা আয়ত্ত
                  </Bn>
                  <Bn size={12} color={t.muted}>
                    {bnNum(mastered)}/{bnNum(pool.length)}
                  </Bn>
                </View>
                <ProgressBar value={mastered / pool.length} color={t.greenDark} />
              </>
            ) : null}
          </View>
        );
      })}

      <SectionTitle>দুর্বল অংশ</SectionTitle>
      <Bn size={12.5} color={t.muted}>
        যে হরফ/শব্দগুলো সবচেয়ে কম অনুশীলন হয়েছে — চেপে শুনুন, তারপর পৃষ্ঠায় গিয়ে আবার পড়ুন।
      </Bn>
      {weak.length === 0 ? (
        <Empty icon="gesture-tap" text="কিছু পৃষ্ঠা পড়া বা অনুশীলন শুরু করলে দুর্বল অংশ এখানে দেখা যাবে।" />
      ) : (
        <Card style={{ gap: space.md }}>
          {weak.map((it) => (
            <View key={it.el.id} style={styles.weakRow}>
              <ArabicTappable el={it.el} size={Math.round(26 * fontScale)} variant="inline" onTap={onTap} />
              <View style={{ flex: 1, gap: 2 }}>
                <Bn size={12.5} bold>
                  পৃষ্ঠা {bnNum(it.page)}
                </Bn>
                <Bn size={11.5} color={t.muted}>
                  {it.count > 0 ? `${bnNum(it.count)} বার অনুশীলন` : 'এখনো অনুশীলন হয়নি'}
                </Bn>
              </View>
              <Pressable
                onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(it.page) } })}
                accessibilityRole="button"
                accessibilityLabel={`পৃষ্ঠা ${bnNum(it.page)} খুলুন`}
                hitSlop={6}
                style={styles.openPage}
              >
                <MaterialCommunityIcons name="book-open-page-variant-outline" size={22} color={t.green} />
              </Pressable>
            </View>
          ))}
        </Card>
      )}

      <SectionTitle>সাম্প্রতিক পৃষ্ঠা</SectionTitle>
      {recent.length === 0 ? (
        <Empty icon="history" text="এখনো কোনো পৃষ্ঠা পড়া হয়নি।" />
      ) : (
        recent.map((r) => {
          const n = printedFromId(r.page_id);
          return (
            <Row
              key={r.page_id}
              icon="history"
              title={`পৃষ্ঠা ${bnNum(n)}`}
              subtitle={`${getLesson(getPage(n).lessonId)?.label ?? ''} • ${fmtDate(r.last_opened_at)}`}
              onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(n) } })}
            />
          );
        })
      )}

      <Button label="অগ্রগতি মুছে ফেলুন" icon="restore" variant="ghost" onPress={confirmReset} />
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
