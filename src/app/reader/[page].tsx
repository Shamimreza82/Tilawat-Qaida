import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClipPlayer, ClipPlayerStrip, useClipPlayerOpen } from '@/components/audio/ClipPlayer';
import { ExplanationPlayer } from '@/components/audio/ExplanationPlayer';
import { PendingToast } from '@/components/audio/PendingToast';
import { PageView } from '@/components/reader/PageView';
import { ReaderContext } from '@/components/reader/sections';
import { LessonEndCard } from '@/components/reader/LessonEndCard';
import { Bn } from '@/components/ui/Text';
import { MAX_CONTENT_WIDTH, MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { isBookmarked, recordPracticeTap, recordVisit, toggleBookmark } from '@/database/queries';
import { CLIP_RATES, CLIP_REPEATS, FONT_SCALES, useSettings, useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { useLanguage, useT } from '@/i18n';
import { audio } from '@/services/audio';
import { FIRST_PAGE, LAST_PAGE, PAGE_NUMBERS, getPage, isValidPage } from '@/services/content/pages';
import { lessonsIn } from '@/services/content/translate';
import type { Element } from '@/types/content';

const PREPEND = 3;

// Prepending pages while the learner scrolls up relies on `maintainVisibleContentPosition` to keep the
// current page in place. react-native-web does not implement it: each prepend leaves the list at offset 0,
// which fires `onStartReached` again, until every page down to the first is loaded and the reader shows
// page 1 whatever page was asked for. On web, earlier pages load from a button at the top instead.
const AUTO_PREPEND = Platform.OS !== 'web';

export default function Reader() {
  const params = useLocalSearchParams<{ page: string }>();
  const requested = Number(params.page);
  const initial = isValidPage(requested) ? requested : FIRST_PAGE;

  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const t = useTheme();
  const tr = useT();
  const lang = useLanguage();
  const styles = useMemo(() => createStyles(t), [t]);
  const { fontScale, setFontScale, viewMode, setViewMode, clipRate, setClipRate, clipRepeat, setClipRepeat } = useSettings();

  // The list starts at the requested page; earlier pages are prepended as the learner scrolls up.
  const [start, setStart] = useState(initial - FIRST_PAGE);
  const data = useMemo(() => PAGE_NUMBERS.slice(start), [start]);
  const [current, setCurrent] = useState(initial);
  const listRef = useRef<FlatList<number>>(null);
  const pendingScroll = useRef<number | null>(null);

  // The clip player takes the place of the bottom bar while an item plays. Shrunk, it stays a slim
  // strip above the page buttons until the learner opens it again or presses stop.
  const playerOpen = useClipPlayerOpen();
  const [playerShrunk, setPlayerShrunk] = useState(false);
  const stopPlayer = () => {
    setPlayerShrunk(false);
    audio.stopClip();
  };

  const page = getPage(current);
  const bookmarked = useUserQuery((d) => isBookmarked(d, page.id), false, [page.id]);

  // Page changed: stop the previous page's sounds, point the explanation at this page, remember it.
  // A clip (or "play all") that belongs to the page now on screen keeps going.
  useEffect(() => {
    if (!audio.getState().clip.elementId?.startsWith(`${page.id}.`)) audio.stopClip();
    audio.loadExplanation(page.explanationAudioId);
    const timer = setTimeout(() => recordVisit(db, page.id), 700);
    return () => clearTimeout(timer);
  }, [db, page.id, page.explanationAudioId]);

  // Leaving the reader stops all audio.
  useEffect(() => () => audio.pauseAll(), []);

  // Must keep the same identity for the FlatList's lifetime (FlatList throws if it changes).
  // Held in state, not useCallback: Fast Refresh re-creates memoized callbacks on every edit,
  // but keeps state. `setCurrent` is stable, so the closure never goes stale.
  const [onViewableItemsChanged] = useState(() => ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems.find((v) => v.isViewable);
    if (typeof first?.item === 'number') setCurrent(first.item);
  });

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

  const onTap = useCallback(
    (el: Element) => {
      recordPracticeTap(db, el.id, el.audioId).catch(() => {});
    },
    [db],
  );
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
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen
        options={{
          title: tr.reader.pageOf(current, LAST_PAGE),
          headerRight: () => (
            <View style={styles.headerActions}>
              <HeaderIcon
                icon="format-size"
                label={tr.reader.fontSize(Math.round(fontScale * 100))}
                onPress={cycleFont}
              />
              <HeaderIcon
                icon={showScan ? 'text-box-outline' : 'image-outline'}
                label={showScan ? tr.reader.showDigital : tr.reader.showScan}
                onPress={() => setViewMode(showScan ? 'native' : 'scan')}
              />
              <HeaderIcon
                icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
                label={bookmarked ? tr.reader.bookmarkRemove : tr.reader.bookmarkAdd}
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
          renderItem={({ item }) => (
            <View style={styles.column}>
              <PageView page={getPage(item)} showScan={showScan} onOpenScan={onOpenScan} />
              {lessonsIn(lang).filter((l) => l.endPage === item).map((l) => (
                <LessonEndCard key={l.id} lesson={l} onGoTo={goTo} />
              ))}
            </View>
          )}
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
                accessibilityLabel={tr.reader.earlierPages}
                style={({ pressed }) => [styles.loadEarlier, pressed && { opacity: 0.7 }]}
              >
                <MaterialCommunityIcons name="chevron-double-up" size={20} color={t.greenDark} />
                <Bn size={13.5} bold color={t.greenDark}>
                  {tr.reader.earlierPages}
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

      <View style={[styles.bottom, playerOpen && styles.bottomPlayer, { paddingBottom: insets.bottom }]}>
        {playerOpen && !playerShrunk ? (
          <ClipPlayer onShrink={() => setPlayerShrunk(true)} onStop={stopPlayer} />
        ) : (
          <>
            {playerOpen ? <ClipPlayerStrip onExpand={() => setPlayerShrunk(false)} /> : null}
            <View style={styles.nav}>
              <NavButton icon="chevron-up" label={tr.reader.previousPage} disabled={current <= FIRST_PAGE} onPress={() => goTo(current - 1)} />
              <AidToggle
                icon="speedometer-slow"
                text={`${tr.common.num(clipRate)}×`}
                on={clipRate !== 1}
                label={tr.audio.speedLabel(clipRate)}
                onPress={() => setClipRate(CLIP_RATES[(CLIP_RATES.indexOf(clipRate as (typeof CLIP_RATES)[number]) + 1) % CLIP_RATES.length])}
              />
              <Pressable
                onPress={() => router.push('/contents')}
                accessibilityRole="button"
                accessibilityLabel={tr.screens.contents}
                style={styles.indicator}
              >
                <Bn size={14} bold color={t.greenDark}>
                  {tr.reader.pageOf(current, LAST_PAGE)}
                </Bn>
                <Bn size={11.5} color={t.muted}>
                  {page.status === 'scan-only' ? tr.reader.statusScan : page.status === 'draft' ? tr.reader.statusDraft : tr.reader.statusDigital}
                </Bn>
              </Pressable>
              <AidToggle
                icon="repeat"
                text={`${tr.common.num(clipRepeat)}×`}
                on={clipRepeat !== 1}
                label={tr.audio.repeatLabel(clipRepeat)}
                onPress={() =>
                  setClipRepeat(CLIP_REPEATS[(CLIP_REPEATS.indexOf(clipRepeat as (typeof CLIP_REPEATS)[number]) + 1) % CLIP_REPEATS.length])
                }
              />
              <NavButton icon="chevron-down" label={tr.reader.nextPage} disabled={current >= LAST_PAGE} onPress={() => goTo(current + 1)} />
            </View>
            <ExplanationPlayer />
          </>
        )}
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
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={headerIconStyle}>
      <MaterialCommunityIcons name={icon} size={24} color={active ? t.gold : t.greenDark} />
    </Pressable>
  );
}

/** Small listening-aid switch in the bottom bar (speed, repeat). Highlighted when not at its default. */
function AidToggle({
  icon,
  text,
  label,
  on,
  onPress,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  text: string;
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.aid, on && { backgroundColor: t.greenSoft, borderColor: t.green }, pressed && { opacity: 0.7 }]}
    >
      <MaterialCommunityIcons name={icon} size={18} color={on ? t.green : t.muted} />
      <Bn size={11} bold color={on ? t.green : t.muted}>
        {text}
      </Bn>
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
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.navBtn, disabled && { opacity: 0.35 }, pressed && { opacity: 0.7 }]}
    >
      <MaterialCommunityIcons name={icon} size={28} color={t.onPrimary} />
    </Pressable>
  );
}

const headerIconStyle = { width: 42, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' } as const;

const createStyles = (t: Palette) =>
  StyleSheet.create({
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
      borderColor: t.border,
      backgroundColor: t.card,
    },
    column: { gap: space.lg, width: '100%', maxWidth: MAX_CONTENT_WIDTH + 2 * space.md, alignSelf: 'center' },
    bottom: { backgroundColor: t.card, borderTopWidth: 1, borderTopColor: t.border },
    bottomPlayer: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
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
      backgroundColor: t.green,
      alignItems: 'center',
      justifyContent: 'center',
    },
    indicator: { flex: 1, alignItems: 'center', paddingHorizontal: space.xs, minHeight: MIN_TOUCH, justifyContent: 'center' },
    aid: {
      width: MIN_TOUCH,
      height: MIN_TOUCH,
      marginHorizontal: 4,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
