import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { Empty, Row, Screen } from '@/components/ui/kit';
import { fonts, MIN_TOUCH, radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import { enNum } from '@/i18n/format';
import { FIRST_PAGE, LAST_PAGE, LESSONS, isValidPage } from '@/services/content/pages';

/** Table of contents: search lessons, jump to a page number, or open a lesson at its start page. */
export default function Contents() {
  const t = useTheme();
  const tr = useT();
  const [query, setQuery] = useState('');

  const trimmed = query.trim();
  const digits = enNum(trimmed);
  const pageCandidate = /^\d+$/.test(digits) ? Number(digits) : null;
  const pageValid = pageCandidate !== null && isValidPage(pageCandidate);

  const filtered = useMemo(() => {
    if (!trimmed) return LESSONS;
    const q = trimmed.toLowerCase();
    const qBn = digits || trimmed;
    return LESSONS.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        (l.titleAr ?? '').includes(trimmed) ||
        l.topics.some((topic) => topic.toLowerCase().includes(q) || topic.includes(qBn)),
    );
  }, [digits, trimmed]);

  return (
    <Screen>
      <View style={[styles.searchBox, { backgroundColor: t.card, borderColor: t.border }]}>
        <MaterialCommunityIcons name="magnify" size={22} color={t.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={tr.contents.search}
          placeholderTextColor={t.muted}
          style={[styles.input, { color: t.ink, fontFamily: fonts.bengali }]}
          returnKeyType="search"
          accessibilityLabel={tr.contents.search}
        />
        {query ? (
          <Pressable
            onPress={() => setQuery('')}
            accessibilityRole="button"
            accessibilityLabel={tr.contents.clear}
            hitSlop={8}
            style={styles.clearBtn}
          >
            <MaterialCommunityIcons name="close-circle" size={20} color={t.muted} />
          </Pressable>
        ) : null}
      </View>

      {pageValid ? (
        <Row
          icon="page-next-outline"
          title={tr.contents.goToPage(pageCandidate)}
          subtitle={tr.contents.bookPages(FIRST_PAGE, LAST_PAGE)}
          accessibilityLabel={tr.contents.goToPage(pageCandidate)}
          onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(pageCandidate) } })}
        />
      ) : pageCandidate !== null ? (
        <Bn size={13} color={t.danger}>
          {tr.contents.pageNotFound(pageCandidate, FIRST_PAGE, LAST_PAGE)}
        </Bn>
      ) : null}

      {pageCandidate !== null ? null : filtered.length === 0 ? (
        <Empty icon="book-search-outline" text={tr.contents.noLesson(trimmed)} />
      ) : (
        filtered.map((l) => (
          <Row
            key={l.id}
            onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(l.startPage) } })}
            accessibilityLabel={tr.contents.lessonLabel(l.label, l.startPage)}
            title={
              <View style={styles.titleRow}>
                <Bn size={15.5} bold style={{ flexShrink: 1 }}>
                  {l.label}
                </Bn>
                {l.titleAr ? (
                  <Ar size={18} color={t.green} align="right">
                    {l.titleAr}
                  </Ar>
                ) : null}
              </View>
            }
            subtitle={
              <Bn size={12.5} color={t.muted} numberOfLines={2}>
                {l.topics.join(' • ')}
              </Bn>
            }
            right={
              <View style={[styles.pageBadge, { backgroundColor: t.greenSoft }]}>
                <Bn size={13} bold color={t.green}>
                  {tr.common.num(l.startPage)}
                  {l.endPage !== l.startPage ? `–${tr.common.num(l.endPage)}` : ''}
                </Bn>
              </View>
            }
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: MIN_TOUCH + 4,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  input: { flex: 1, fontSize: 15, paddingVertical: space.sm },
  clearBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  pageBadge: {
    minWidth: 44,
    alignItems: 'center',
    paddingHorizontal: space.sm,
    borderRadius: 999,
  },
});
