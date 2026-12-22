import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { Button } from '@/components/ui/kit';
import { radius, space, type Palette } from '@/constants/theme';
import { getCompletedLessons, setLessonCompleted } from '@/database/queries';
import { useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { hasAudio } from '@/services/content/assets';
import { lessonItems } from '@/services/content/items';
import { LAST_PAGE, LESSONS } from '@/services/content/pages';
import { canQuiz, quizPool } from '@/services/practice/quiz';
import type { Lesson } from '@/types/content';

/**
 * Shown under the last page of a lesson: mark it complete and move on. "পরের পাঠে যান" also marks
 * the lesson complete; the learner can undo that from the lesson screen.
 */
export function LessonEndCard({ lesson, onGoTo }: { lesson: Lesson; onGoTo: (page: number) => void }) {
  const db = useSQLiteContext();
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const completed = useUserQuery(getCompletedLessons, new Set<string>());
  const done = completed.has(lesson.id);

  const next = LESSONS[LESSONS.findIndex((l) => l.id === lesson.id) + 1];
  // Lessons can share a page (21, 33, 39): the next lesson then already started on this page.
  const target = next ? Math.min(LAST_PAGE, Math.max(next.startPage, lesson.endPage + 1)) : null;
  const quiz = useMemo(() => canQuiz(quizPool(lessonItems(lesson.id).map((i) => i.el), hasAudio)), [lesson.id]);

  const complete = () => {
    if (!done) setLessonCompleted(db, lesson.id, true).catch(() => {});
  };

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <MaterialCommunityIcons name={done ? 'check-decagram' : 'flag-checkered'} size={26} color={done ? t.green : t.gold} />
        <View style={{ flex: 1 }}>
          <Bn size={15.5} bold>
            {lesson.label} — শেষ পৃষ্ঠা
          </Bn>
          <Bn size={12.5} color={t.muted}>
            {done ? 'এই পাঠ সম্পন্ন হিসেবে চিহ্নিত আছে।' : 'ভালোভাবে পড়া হলে পাঠটি সম্পন্ন হিসেবে চিহ্নিত করুন।'}
          </Bn>
        </View>
      </View>

      {next && target ? (
        <Button
          label={`পরের পাঠে যান — ${next.label}`}
          icon="arrow-right"
          onPress={() => {
            complete();
            onGoTo(target);
          }}
        />
      ) : (
        <>
          <Bn size={14} bold color={t.green} align="center">
            আলহামদুলিল্লাহ! বইয়ের সব পাঠ শেষ।
          </Bn>
          <Button
            label="হোমে ফিরে যান"
            icon="home-outline"
            onPress={() => {
              complete();
              router.dismissTo('/');
            }}
          />
        </>
      )}
      {!done ? <Button label="সম্পন্ন হিসেবে চিহ্নিত করুন" icon="check-circle-outline" variant="ghost" onPress={complete} /> : null}
      {quiz ? (
        <Button
          label="এই পাঠের শুনে চিনুন কুইজ"
          icon="ear-hearing"
          variant="ghost"
          onPress={() => router.push({ pathname: '/quiz/[lesson]', params: { lesson: lesson.id } })}
        />
      ) : null}
    </View>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    card: {
      marginHorizontal: space.md,
      padding: space.md,
      gap: space.sm,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: t.gold,
      backgroundColor: t.goldTint,
    },
    head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  });
