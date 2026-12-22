import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { Button, Card, ProgressBar, Screen } from '@/components/ui/kit';
import { space } from '@/constants/theme';
import { getQuizStats, isMastered, type QuizStat } from '@/database/queries';
import { useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { useLanguage, useT } from '@/i18n';
import { hasAudio } from '@/services/content/assets';
import { lessonItems } from '@/services/content/items';
import { lessonsIn } from '@/services/content/translate';
import { canQuiz, quizPool } from '@/services/practice/quiz';

/**
 * Choose a lesson to practise: tap-and-listen over its items, or the "শুনে চিনুন" listening quiz
 * (only over items that have a recording).
 */
export default function PracticeIndex() {
  const t = useTheme();
  const tr = useT();
  const lang = useLanguage();
  const stats = useUserQuery(getQuizStats, {} as Record<string, QuizStat>);
  const rows = useMemo(
    () =>
      lessonsIn(lang).map((l) => {
        const items = lessonItems(l.id).map((i) => i.el);
        return { lesson: l, items, pool: quizPool(items, hasAudio) };
      }),
    [lang],
  );

  return (
    <Screen>
      <Bn size={14} color={t.inkSoft}>
        {tr.practice.intro}
      </Bn>
      {rows.map(({ lesson: l, items, pool }) => {
        const mastered = pool.filter((e) => isMastered(stats[e.audioId])).length;
        const quiz = canQuiz(pool);
        return (
          <Card key={l.id}>
            <Bn size={15.5} bold>
              {l.label}
            </Bn>
            {items.length === 0 ? (
              <Bn size={13} color={t.muted}>
                {tr.practice.digitizing}
              </Bn>
            ) : (
              <>
                <Bn size={12.5} color={t.muted}>
                  {tr.practice.itemCount(items.length, pool.length)}
                </Bn>
                {quiz ? (
                  <View style={{ gap: 4 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Bn size={12} color={t.muted}>
                        {tr.practice.mastered}
                      </Bn>
                      <Bn size={12} color={t.muted}>
                        {tr.common.num(mastered)}/{tr.common.num(pool.length)}
                      </Bn>
                    </View>
                    <ProgressBar value={mastered / pool.length} color={t.green} />
                  </View>
                ) : null}
                <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
                  <View style={{ flexGrow: 1 }}>
                    <Button
                      label={tr.practice.listenAndSay}
                      icon="gesture-tap"
                      variant="ghost"
                      onPress={() => router.push({ pathname: '/practice/[lesson]', params: { lesson: l.id } })}
                    />
                  </View>
                  {quiz ? (
                    <View style={{ flexGrow: 1 }}>
                      <Button
                        label={tr.screens.quiz}
                        icon="ear-hearing"
                        onPress={() => router.push({ pathname: '/quiz/[lesson]', params: { lesson: l.id } })}
                      />
                    </View>
                  ) : null}
                </View>
              </>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
