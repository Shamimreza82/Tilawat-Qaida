import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { ProgressBar, Row, Screen } from '@/components/ui/kit';
import { bnNum, colors, space } from '@/constants/theme';
import { getCompletedLessons, getVisitedPageIds } from '@/database/queries';
import { useUserQuery } from '@/hooks/useUserQuery';
import { LESSONS, pageId, pagesOfLesson } from '@/services/content/pages';

export default function Lessons() {
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());

  return (
    <Screen>
      {LESSONS.map((l) => {
        const pages = pagesOfLesson(l.id);
        const seen = pages.filter((p) => visited.has(pageId(p))).length;
        const done = completed.has(l.id);
        return (
          <Row
            key={l.id}
            onPress={() => router.push({ pathname: '/lessons/[id]', params: { id: l.id } })}
            title={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <Bn size={15.5} bold>
                  {l.label}
                </Bn>
                {done ? <MaterialCommunityIcons name="check-circle" size={18} color={colors.green} /> : null}
              </View>
            }
            subtitle={
              <View style={{ gap: 4, marginTop: 2 }}>
                {l.titleAr ? (
                  <Ar size={16} color={colors.green} align="left">
                    {l.titleAr}
                  </Ar>
                ) : null}
                <Bn size={12.5} color={colors.muted}>
                  পৃষ্ঠা {bnNum(l.startPage)}
                  {l.endPage !== l.startPage ? `–${bnNum(l.endPage)}` : ''} • পড়া হয়েছে {bnNum(seen)}/{bnNum(pages.length)}
                </Bn>
                <ProgressBar value={pages.length ? seen / pages.length : 0} />
              </View>
            }
          />
        );
      })}
    </Screen>
  );
}
