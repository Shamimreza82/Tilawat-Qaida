import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExplanationPlayer } from '@/components/audio/ExplanationPlayer';
import { PendingToast } from '@/components/audio/PendingToast';
import { PageView } from '@/components/reader/PageView';
import { ReaderContext } from '@/components/reader/sections';
import { Bn } from '@/components/ui/Text';
import { bnNum, colors, MIN_TOUCH, radius, space } from '@/constants/theme';
import { isBookmarked, recordPracticeTap, recordVisit, toggleBookmark } from '@/database/queries';
import { FONT_SCALES, useSettings } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { audio } from '@/services/audio';
import { FIRST_PAGE, LAST_PAGE, PAGE_NUMBERS, getPage, isValidPage } from '@/services/content/pages';
import type { Element } from '@/types/content';

const PREPEND = 3;

// Prepending pages while the learner scrolls up relies on `maintainVisibleContentPosition` to keep the
// current page in place. react-native-web does not implement it: each prepend leaves the list at offset 0,
// which fires `onStartReached` again, until every page down to the first is loaded and the reader shows
// page 5 whatever page was asked for. On web, earlier pages load from a button at the top instead.
const AUTO_PREPEND = Platform.OS !== 'web';

export default function Reader() {
  const params = useLocalSearchParams<{ page: string }>();
  const requested = Number(params.page);
  const initial = isValidPage(requested) ? requested : FIRST_PAGE;

  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { fontScale, setFontScale, viewMode, setViewMode } = useSettings();

  // The list starts at the requested page; earlier pages are prepended as the learner scrolls up.
  const [start, setStart] = useState(initial - FIRST_PAGE);
  const data = useMemo(() => PAGE_NUMBERS.slice(start), [start]);
  const [current, setCurrent] = useState(initial);
  const listRef = useRef<FlatList<number>>(null);
  const pendingScroll = useRef<number | null>(null);

  const page = getPage(current);
  const bookmarked = useUserQuery((d) => isBookmarked(d, page.id), false, [page.id]);

  // Page changed: stop the previous page's sounds, point the explanation at this page, remember it.
  useEffect(() => {
    audio.stopClip();
    audio.loadExplanation(page.explanationAudioId);
    const t = setTimeout(() => recordVisit(db, page.id), 700);
    return () => clearTimeout(t);
  }, [db, page.id, page.explanationAudioId]);

  // Leaving the reader stops all audio.
  useEffect(() => () => audio.pauseAll(), []);

  // Must keep the same identity for the FlatList's lifetime.
  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems.find((v) => v.isViewable);
    if (typeof first?.item === 'number') setCurrent(first.item);
  }, []);

  const scrollToPage = useCallback(
    (n: number, animated = true) => {
      const index = n - FIRST_PAGE - start;
      listRef.current?.scrollToIndex({ index, animated, viewPosition: 0 });
    },
    [start],
  );

  const goTo = useCallback(
    (n: number) => {
      if (!isValidPage(n)) return;
      if (n - FIRST_PAGE < start) {
        pendingScroll.current = n;
        setStart(n - FIRST_PAGE);
        return;
      }
      scrollToPage(n);
    },
    [scrollToPage, start],
  );

  // After prepending pages for a jump backwards, scroll to the target once it exists.
  useEffect(() => {
    if (pendingScroll.current == null) return;
    const n = pendingScroll.current;
    pendingScroll.current = null;
    requestAnimationFrame(() => scrollToPage(n));
  }, [start, scrollToPage]);

  const onStartReached = useCallback(() => {
    setStart((s) => Math.max(0, s - PREPEND));
  }, []);

  // Web only: load a few earlier pages and land on the one just above the current first page.
  const loadEarlier = useCallback(() => {
    pendingScroll.current = FIRST_PAGE + start - 1;
    setStart(Math.max(0, start - PREPEND));
  }, [start]);

  const onTap = useCallback((el: Element) => {
    recordPracticeTap(db, el.id, el.audioId).catch(() => {});
  }, [db]);
  const readerCtx = useMemo(() => ({ scale: fontScale, onTap }), [fontScale, onTap]);

  const onOpenScan = useCallback((n: number) => {
    router.push({ pathname: '/scan/[page]', params: { page: String(n) } });
  }, []);

  const cycleFont = () => {
    const i = FONT_SCALES.indexOf(fontScale as (typeof FONT_SCALES)[number]);
    setFontScale(FONT_SCALES[(i + 1) % FONT_SCALES.length]);
  };

  const showScan = viewMode === 'scan';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen
        options={{
          title: `পৃষ্ঠা ${bnNum(current)} / ${bnNum(LAST_PAGE)}`,
          headerRight: () => (
            <View style={styles.headerActions}>
              <HeaderIcon
                icon="format-size"
                label={`লেখার আকার (${bnNum(Math.round(fontScale * 100))}%)`}
                onPress={cycleFont}
              />
              <HeaderIcon
                icon={showScan ? 'text-box-outline' : 'image-outline'}
                label={showScan ? 'ডিজিটাল পৃষ্ঠা দেখুন' : 'মূল বইয়ের ছবি দেখুন'}
                onPress={() => setViewMode(showScan ? 'native' : 'scan')}
              />
              <HeaderIcon
                icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
                label={bookmarked ? 'বুকমার্ক সরান' : 'বুকমার্ক করুন'}
                onPress={() => toggleBookmark(db, page.id)}
                active={bookmarked}
              />
            </View>
          ),
        }}
      />

      <ReaderContext.Provider value={readerCtx}>
        <FlatList
          ref={listRef}
          data={data}
          keyExtractor={(n) => String(n)}
          renderItem={({ item }) => <PageView page={getPage(item)} showScan={showScan} onOpenScan={onOpenScan} />}
          ItemSeparatorComponent={PageGap}
          contentContainerStyle={{ paddingVertical: space.md }}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={VIEWABILITY}
          maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
          onStartReached={AUTO_PREPEND && start > 0 ? onStartReached : undefined}
          ListHeaderComponent={
            !AUTO_PREPEND && start > 0 ? (
              <Pressable
                onPress={loadEarlier}
                accessibilityRole="button"
                accessibilityLabel="আগের পৃষ্ঠাগুলো দেখুন"
                style={({ pressed }) => [styles.loadEarlier, pressed && { opacity: 0.7 }]}
              >
                <MaterialCommunityIcons name="chevron-double-up" size={20} color={colors.greenDark} />
                <Bn size={13.5} bold color={colors.greenDark}>
                  আগের পৃষ্ঠাগুলো দেখুন
                </Bn>
              </Pressable>
            ) : undefined
          }
          onStartReachedThreshold={1}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={5}
          removeClippedSubviews
          onScrollToIndexFailed={(info) => {
            listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
            setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, animated: false, viewPosition: 0 }), 120);
          }}
          extraData={readerCtx}
        />
      </ReaderContext.Provider>

      <PendingToast bottom={150 + insets.bottom} />

      <View style={[styles.bottom, { paddingBottom: insets.bottom }]}>
        <View style={styles.nav}>
          <NavButton icon="chevron-up" label="আগের পৃষ্ঠা" disabled={current <= FIRST_PAGE} onPress={() => goTo(current - 1)} />
          <Pressable
            onPress={() => router.push('/contents')}
            accessibilityRole="button"
            accessibilityLabel="সূচিপত্র"
            style={styles.indicator}
          >
            <Bn size={14} bold color={colors.greenDark}>
              পৃষ্ঠা {bnNum(current)} / {bnNum(LAST_PAGE)}
            </Bn>
            <Bn size={11.5} color={colors.muted}>
              {page.status === 'scan-only' ? 'মূল ছবি' : page.status === 'draft' ? 'ডিজিটাল (খসড়া)' : 'ডিজিটাল'}
            </Bn>
          </Pressable>
          <NavButton icon="chevron-down" label="পরের পৃষ্ঠা" disabled={current >= LAST_PAGE} onPress={() => goTo(current + 1)} />
        </View>
        <ExplanationPlayer printedPage={current} />
      </View>
    </View>
  );
}

const VIEWABILITY = { viewAreaCoveragePercentThreshold: 50, minimumViewTime: 120 };

function PageGap() {
  return <View style={{ height: space.lg }} />;
}

function HeaderIcon({
  icon,
  label,
  onPress,
  active,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.headerIcon}>
      <MaterialCommunityIcons name={icon} size={24} color={active ? colors.gold : colors.greenDark} />
    </Pressable>
  );
}

function NavButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.navBtn, disabled && { opacity: 0.35 }, pressed && { opacity: 0.7 }]}
    >
      <MaterialCommunityIcons name={icon} size={28} color={colors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  loadEarlier: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    alignSelf: 'center',
    minHeight: MIN_TOUCH,
    paddingHorizontal: space.md,
    marginBottom: space.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  headerIcon: { width: 42, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  bottom: { backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingTop: space.sm,
  },
  navBtn: {
    width: 52,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicator: { alignItems: 'center', paddingHorizontal: space.md, minHeight: MIN_TOUCH, justifyContent: 'center' },
});
