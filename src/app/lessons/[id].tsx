import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { View } from 'react-native';

import { LecturePlayer } from '@/components/audio/LecturePlayer';
import { Ar, Bn } from '@/components/ui/Text';
import { Button, Card, Empty, Row, Screen, SectionTitle } from '@/components/ui/kit';
import { bnNum, space } from '@/constants/theme';
import { getCompletedLessons, getVisitedPageIds, setLessonCompleted } from '@/database/queries';
import { useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { audio } from '@/services/audio';
import { hasAudio } from '@/services/content/assets';
import { lessonItems, pendingClipsOnPage, pendingForPages } from '@/services/content/items';
import { getLesson, getPage, isCurated, pageId, pagesOfLesson } from '@/services/content/pages';
import { canQuiz, quizPool } from '@/services/practice/quiz';

export default function LessonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const t = useTheme();
  const lesson = getLesson(id);
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());

  // Leaving the lesson screen stops any lecture playback.
  useEffect(() => () => audio.pauseLecture(), []);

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
  const quiz = canQuiz(quizPool(lessonItems(lesson.id).map((i) => i.el), hasAudio));
  const pending = pendingForPages(pages, hasAudio);

  return (
    <Screen>
      <Stack.Screen options={{ title: lesson.label }} />
      <Card>
        {lesson.titleAr ? (
          <Ar size={26} color={t.greenDark}>
            {lesson.titleAr}
          </Ar>
        ) : null}
        <Bn size={19} bold align="center">
          {lesson.label}
        </Bn>
        <Bn size={13} color={t.muted} align="center">
          পৃষ্ঠা {bnNum(lesson.startPage)}
          {lesson.endPage !== lesson.startPage ? `–${bnNum(lesson.endPage)}` : ''}
        </Bn>
        <View style={{ gap: 4, marginTop: space.sm }}>
          {lesson.topics.map((topic) => (
            <Bn key={topic} size={14} color={t.inkSoft}>
              • {topic}
            </Bn>
          ))}
        </View>
        {pending.clips > 0 || pending.explanations > 0 ? (
          <Bn size={12} color={t.muted}>
            অডিও বাকি: উচ্চারণ {bnNum(pending.clips)}টি • পৃষ্ঠার ব্যাখ্যা {bnNum(pending.explanations)}টি
          </Bn>
        ) : null}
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
        {quiz ? (
          <Button
            label="শুনে চিনুন কুইজ"
            icon="ear-hearing"
            variant="ghost"
            onPress={() => router.push({ pathname: '/quiz/[lesson]', params: { lesson: lesson.id } })}
          />
        ) : null}
        <Button
          label={done ? 'সম্পন্ন ✓ (বাতিল করতে চাপুন)' : 'পাঠ সম্পন্ন হিসেবে চিহ্নিত করুন'}
          icon={done ? 'check-circle' : 'check-circle-outline'}
          variant="ghost"
          onPress={() => setLessonCompleted(db, lesson.id, !done)}
        />
      </View>

      {lesson.lectures?.length ? (
        <>
          <SectionTitle>সহায়ক অডিও লেকচার</SectionTitle>
          {lesson.lectures.map((lecture) => (
            <LecturePlayer key={lecture.audioId} lecture={lecture} />
          ))}
        </>
      ) : null}

      <SectionTitle>পৃষ্ঠাসমূহ</SectionTitle>
      {pages.map((p) => {
        const pg = getPage(p);
        const missing = pg.status === 'scan-only' ? 0 : pendingClipsOnPage(pg, hasAudio);
        return (
          <Row
            key={p}
            onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(p) } })}
            title={`পৃষ্ঠা ${bnNum(p)}`}
            subtitle={
              pg.status === 'scan-only'
                ? 'মূল বইয়ের ছবি (ডিজিটাইজেশন চলছে)'
                : `ডিজিটাল পৃষ্ঠা — হরফ চাপলে উচ্চারণ${missing > 0 ? ` • ${bnNum(missing)}টি অডিও বাকি` : ''}`
            }
            right={
              visited.has(pageId(p)) ? <MaterialCommunityIcons name="eye-check-outline" size={20} color={t.green} /> : null
            }
          />
        );
      })}
    </Screen>
  );
}
