import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Pressable } from 'react-native';

import { Empty, Row, Screen } from '@/components/ui/kit';
import { bnNum, colors, MIN_TOUCH } from '@/constants/theme';
import { getBookmarks, toggleBookmark } from '@/database/queries';
import { useUserQuery } from '@/hooks/useUserQuery';
import { getLesson, getPage, printedFromId } from '@/services/content/pages';

export default function Bookmarks() {
  const db = useSQLiteContext();
  const marks = useUserQuery(getBookmarks, []);

  if (marks.length === 0) {
    return (
      <Screen>
        <Empty icon="bookmark-outline" text={'কোনো বুকমার্ক নেই।\nপড়ার সময় উপরের বুকমার্ক চিহ্নে চাপুন।'} />
      </Screen>
    );
  }

  return (
    <Screen>
      {marks.map((m) => {
        const n = printedFromId(m.page_id);
        const lesson = getLesson(getPage(n).lessonId);
        return (
          <Row
            key={m.page_id}
            icon="bookmark"
            title={`পৃষ্ঠা ${bnNum(n)}`}
            subtitle={lesson?.label}
            onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(n) } })}
            right={
              <Pressable
                onPress={() => toggleBookmark(db, m.page_id)}
                accessibilityRole="button"
                accessibilityLabel={`পৃষ্ঠা ${bnNum(n)} বুকমার্ক থেকে সরান`}
                hitSlop={8}
                style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
              >
                <MaterialCommunityIcons name="close" size={20} color={colors.muted} />
              </Pressable>
            }
          />
        );
      })}
    </Screen>
  );
}
