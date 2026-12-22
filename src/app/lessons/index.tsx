import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { ProgressBar, Row, Screen } from '@/components/ui/kit';
import { space } from '@/constants/theme';
import { getCompletedLessons, getVisitedPageIds } from '@/database/queries';
import { useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { useLanguage, useT } from '@/i18n';
import { hasAudio } from '@/services/content/assets';
import { pendingForPages } from '@/services/content/items';
import { pageId, pagesOfLesson } from '@/services/content/pages';
import { lessonsIn } from '@/services/content/translate';

export default function Lessons() {
  const t = useTheme();
  const tr = useT();
  const lang = useLanguage();
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());

  return (
    <Screen>
      {lessonsIn(lang).map((l) => {
        const pages = pagesOfLesson(l.id);
        const seen = pages.filter((p) => visited.has(pageId(p))).length;
        const done = completed.has(l.id);
        const pending = pendingForPages(pages, hasAudio).clips;
        return (
          <Row
            key={l.id}
            onPress={() => router.push({ pathname: '/lessons/[id]', params: { id: l.id } })}
            title={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <Bn size={15.5} bold>
                  {l.label}
                </Bn>
                {done ? <MaterialCommunityIcons name="check-circle" size={18} color={t.green} /> : null}
              </View>
            }
            subtitle={
              <View style={{ gap: 4, marginTop: 2 }}>
                {l.titleAr ? (
                  <Ar size={16} color={t.green} align="left">
                    {l.titleAr}
                  </Ar>
                ) : null}
                <Bn size={12.5} color={t.muted}>
                  {tr.common.pageRange(l.startPage, l.endPage)} • {tr.lessons.seen(seen, pages.length)}
                </Bn>
                <ProgressBar value={pages.length ? seen / pages.length : 0} />
                {pending > 0 ? (
                  <Bn size={11.5} color={t.muted}>
                    {tr.common.clipsPending(pending)}
                  </Bn>
                ) : null}
              </View>
            }
          />
        );
      })}
    </Screen>
  );
}
