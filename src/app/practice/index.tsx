import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { Button, Card, ProgressBar, Screen } from '@/components/ui/kit';
import { bnNum, space } from '@/constants/theme';
import { getQuizStats, isMastered, type QuizStat } from '@/database/queries';
import { useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { hasAudio } from '@/services/content/assets';
import { lessonItems } from '@/services/content/items';
import { LESSONS } from '@/services/content/pages';
import { canQuiz, quizPool } from '@/services/practice/quiz';

/**
 * Choose a lesson to practise: tap-and-listen over its items, or the "শুনে চিনুন" listening quiz
 * (only over items that have a recording).
 */
export default function PracticeIndex() {
  const t = useTheme();
  const stats = useUserQuery(getQuizStats, {} as Record<string, QuizStat>);
  const rows = useMemo(
    () =>
      LESSONS.map((l) => {
        const items = lessonItems(l.id).map((i) => i.el);
        return { lesson: l, items, pool: quizPool(items, hasAudio) };
      }),
    [],
  );

  return (
    <Screen>
      <Bn size={14} color={t.inkSoft}>
        পাঠ বেছে নিন। “শুনুন ও বলুন”-এ প্রতিটি হরফ চেপে শুনে নিজে বলুন; “শুনে চিনুন”-এ উচ্চারণ শুনে সঠিক লেখাটি খুঁজে নিন।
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
                ডিজিটাইজেশন চলছে
              </Bn>
            ) : (
              <>
                <Bn size={12.5} color={t.muted}>
                  {bnNum(items.length)}টি হরফ/শব্দ • রেকর্ড করা {bnNum(pool.length)}টি
                </Bn>
                {quiz ? (
                  <View style={{ gap: 4 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Bn size={12} color={t.muted}>
                        শুনে চেনা আয়ত্ত
                      </Bn>
                      <Bn size={12} color={t.muted}>
                        {bnNum(mastered)}/{bnNum(pool.length)}
                      </Bn>
                    </View>
                    <ProgressBar value={mastered / pool.length} color={t.green} />
                  </View>
                ) : null}
                <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
                  <View style={{ flexGrow: 1 }}>
                    <Button
                      label="শুনুন ও বলুন"
                      icon="gesture-tap"
                      variant="ghost"
                      onPress={() => router.push({ pathname: '/practice/[lesson]', params: { lesson: l.id } })}
                    />
                  </View>
                  {quiz ? (
                    <View style={{ flexGrow: 1 }}>
                      <Button
                        label="শুনে চিনুন"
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
