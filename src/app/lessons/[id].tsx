import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { Button, Card, Empty, Row, Screen, SectionTitle } from '@/components/ui/kit';
import { bnNum, colors, space } from '@/constants/theme';
import { getCompletedLessons, getVisitedPageIds, setLessonCompleted } from '@/database/queries';
import { useUserQuery } from '@/hooks/useUserQuery';
import { getLesson, getPage, isCurated, pageId, pagesOfLesson } from '@/services/content/pages';

export default function LessonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const lesson = getLesson(id);
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());

  if (!lesson) {
    return (
      <Screen>
        <Empty icon="book-remove-outline" text="পাঠটি পাওয়া যায়নি" />
      </Screen>
    );
  }

  const pages = pagesOfLesson(lesson.id);
  const done = completed.has(lesson.id);
  const practicable = pages.some(isCurated);

  return (
    <Screen>
      <Stack.Screen options={{ title: lesson.label }} />
      <Card>
        {lesson.titleAr ? (
          <Ar size={26} color={colors.greenDark}>
            {lesson.titleAr}
          </Ar>
        ) : null}
        <Bn size={19} bold align="center">
          {lesson.label}
        </Bn>
        <Bn size={13} color={colors.muted} align="center">
          পৃষ্ঠা {bnNum(lesson.startPage)}
          {lesson.endPage !== lesson.startPage ? `–${bnNum(lesson.endPage)}` : ''}
        </Bn>
        <View style={{ gap: 4, marginTop: space.sm }}>
          {lesson.topics.map((t) => (
            <Bn key={t} size={14} color={colors.inkSoft}>
              • {t}
            </Bn>
          ))}
        </View>
      </Card>

      <View style={{ gap: space.sm }}>
        <Button
          label="পড়া শুরু করুন"
          icon="book-open-variant"
          onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(lesson.startPage) } })}
        />
        {practicable ? (
          <Button
            label="হরফ অনুশীলন"
            icon="gesture-tap"
            variant="ghost"
            onPress={() => router.push({ pathname: '/practice/[lesson]', params: { lesson: lesson.id } })}
          />
        ) : null}
        <Button
          label={done ? 'সম্পন্ন ✓ (বাতিল করতে চাপুন)' : 'পাঠ সম্পন্ন হিসেবে চিহ্নিত করুন'}
          icon={done ? 'check-circle' : 'check-circle-outline'}
          variant="ghost"
          onPress={() => setLessonCompleted(db, lesson.id, !done)}
        />
      </View>

      <SectionTitle>পৃষ্ঠাসমূহ</SectionTitle>
      {pages.map((p) => {
        const pg = getPage(p);
        return (
          <Row
            key={p}
            onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(p) } })}
            title={`পৃষ্ঠা ${bnNum(p)}`}
            subtitle={pg.status === 'scan-only' ? 'মূল বইয়ের ছবি (ডিজিটাইজেশন চলছে)' : 'ডিজিটাল পৃষ্ঠা — হরফ চাপলে উচ্চারণ'}
            right={
              visited.has(pageId(p)) ? <MaterialCommunityIcons name="eye-check-outline" size={20} color={colors.green} /> : null
            }
          />
        );
      })}
    </Screen>
  );
}
