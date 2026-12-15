import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Alert, View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { Button, Card, Empty, ProgressBar, Row, Screen, SectionTitle } from '@/components/ui/kit';
import { bnNum, colors, space } from '@/constants/theme';
import { getCompletedLessons, getPracticeTotals, getRecentPages, getVisitedPageIds, resetProgress } from '@/database/queries';
import { useUserQuery } from '@/hooks/useUserQuery';
import { LESSONS, PAGE_COUNT, getLesson, getPage, pageId, pagesOfLesson, printedFromId } from '@/services/content/pages';

const fmtDate = (ms: number) => {
  const d = new Date(ms);
  return bnNum(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
};

export default function Progress() {
  const db = useSQLiteContext();
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());
  const recent = useUserQuery((d) => getRecentPages(d, 8), []);
  const practice = useUserQuery(getPracticeTotals, { items: 0, taps: 0 });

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
      </Card>

      <SectionTitle>পাঠভিত্তিক</SectionTitle>
      {LESSONS.map((l) => {
        const pages = pagesOfLesson(l.id);
        const seen = pages.filter((p) => visited.has(pageId(p))).length;
        return (
          <View key={l.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', gap: space.xs, alignItems: 'center' }}>
                <Bn size={14}>{l.label}</Bn>
                {completed.has(l.id) ? <MaterialCommunityIcons name="check-circle" size={16} color={colors.green} /> : null}
              </View>
              <Bn size={12.5} color={colors.muted}>
                {bnNum(seen)}/{bnNum(pages.length)}
              </Bn>
            </View>
            <ProgressBar value={pages.length ? seen / pages.length : 0} />
          </View>
        );
      })}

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
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Bn size={14} color={colors.inkSoft}>
        {label}
      </Bn>
      <Bn size={14} bold>
        {value}
      </Bn>
    </View>
  );
}
