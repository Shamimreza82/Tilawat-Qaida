import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { Card, ProgressBar, Screen, type IconName } from '@/components/ui/kit';
import { bnNum, colors, radius, space } from '@/constants/theme';
import { getCompletedLessons, getLastPage, getVisitedPageIds } from '@/database/queries';
import { useUserQuery } from '@/hooks/useUserQuery';
import { FIRST_PAGE, LESSONS, PAGE_COUNT, getLesson, getPage, printedFromId } from '@/services/content/pages';

const MENU: { label: string; icon: IconName; href: '/contents' | '/lessons' | '/practice' | '/bookmarks' | '/progress' | '/settings' }[] = [
  { label: 'সূচিপত্র', icon: 'format-list-numbered', href: '/contents' },
  { label: 'পাঠসমূহ', icon: 'book-open-page-variant-outline', href: '/lessons' },
  { label: 'অনুশীলন', icon: 'gesture-tap', href: '/practice' },
  { label: 'বুকমার্ক', icon: 'bookmark-outline', href: '/bookmarks' },
  { label: 'অগ্রগতি', icon: 'chart-donut', href: '/progress' },
  { label: 'সেটিংস', icon: 'cog-outline', href: '/settings' },
];

export default function Home() {
  const lastPage = useUserQuery(getLastPage, null);
  const visited = useUserQuery(getVisitedPageIds, new Set());
  const completed = useUserQuery(getCompletedLessons, new Set());

  const last = lastPage ? printedFromId(lastPage) : null;
  const lastLesson = last ? getLesson(getPage(last).lessonId) : null;

  return (
    <Screen padTop>
      <View style={styles.hero}>
        <Ar size={34} bold color={colors.greenDark}>
          قاعدة التلاوة
        </Ar>
        <Bn size={24} bold color={colors.green} align="center">
          তিলাওয়াত কায়দা
        </Bn>
        <Bn size={13.5} color={colors.inkSoft} align="center">
          বইয়ের প্রতিটি হরফ চাপুন — সহীহ উচ্চারণ শুনুন
        </Bn>
      </View>

      <Card style={styles.continue}>
        <Bn size={14} color={colors.goldSoft}>
          {last ? 'যেখানে থেমেছিলেন' : 'শুরু করুন'}
        </Bn>
        <Bn size={19} bold color={colors.white}>
          {last ? `পৃষ্ঠা ${bnNum(last)}${lastLesson ? ` — ${lastLesson.label}` : ''}` : `পৃষ্ঠা ${bnNum(FIRST_PAGE)} — ${LESSONS[0].label}`}
        </Bn>
        <View style={{ alignSelf: 'flex-start', marginTop: space.xs }}>
          <Pressable
            onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(last ?? FIRST_PAGE) } })}
            accessibilityRole="button"
            style={styles.continueBtn}
          >
            <MaterialCommunityIcons name="book-open-variant" size={20} color={colors.greenDark} />
            <Bn size={15} bold color={colors.greenDark}>
              {last ? 'পড়া চালিয়ে যান' : 'পড়া শুরু করুন'}
            </Bn>
          </Pressable>
        </View>
      </Card>

      <Card>
        <View style={styles.statRow}>
          <Bn size={14} color={colors.inkSoft}>
            পড়া পৃষ্ঠা
          </Bn>
          <Bn size={14} bold>
            {bnNum(visited.size)} / {bnNum(PAGE_COUNT)}
          </Bn>
        </View>
        <ProgressBar value={visited.size / PAGE_COUNT} />
        <View style={styles.statRow}>
          <Bn size={14} color={colors.inkSoft}>
            সম্পন্ন পাঠ
          </Bn>
          <Bn size={14} bold>
            {bnNum(completed.size)} / {bnNum(LESSONS.length)}
          </Bn>
        </View>
      </Card>

      <View style={styles.menu}>
        {MENU.map((m) => (
          <Pressable
            key={m.href}
            onPress={() => router.push(m.href)}
            accessibilityRole="button"
            android_ripple={{ color: colors.goldSoft }}
            style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}
          >
            <MaterialCommunityIcons name={m.icon} size={28} color={colors.green} />
            <Bn size={14.5} bold>
              {m.label}
            </Bn>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 2, paddingVertical: space.md },
  continue: { backgroundColor: colors.green, borderColor: colors.greenDark, gap: 2 },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    minHeight: 46,
  },
  statRow: { flexDirection: 'row', justifyContent: 'space-between' },
  menu: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    width: '47.8%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    paddingVertical: space.lg,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
