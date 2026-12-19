import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ScanHotspots } from '@/components/reader/ScanHotspots';
import { SectionView } from '@/components/reader/sections';
import { Bn } from '@/components/ui/Text';
import { bnNum, radius, space, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { audio, useAudioState } from '@/services/audio';
import { hasAudio, scanFor } from '@/services/content/assets';
import { pendingClipsOnPage } from '@/services/content/items';
import { hotspotsFor } from '@/services/content/hotspots';
import { getLesson } from '@/services/content/pages';
import { collectElements } from '@/services/content/walk';
import type { BookPage } from '@/types/content';

export const SCAN_ASPECT = 1132 / 1600;

interface Props {
  page: BookPage;
  showScan: boolean;
  onOpenScan: (printed: number) => void;
}

function PageViewBase({ page, showScan, onOpenScan }: Props) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const lesson = getLesson(page.lessonId);
  const scanOnly = page.status === 'scan-only';
  const scan = scanFor(page.printedPage);
  const pending = useMemo(() => (scanOnly ? 0 : pendingClipsOnPage(page, hasAudio)), [page, scanOnly]);

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Bn size={13} color={t.muted}>
            {lesson?.label}
          </Bn>
          {pending > 0 ? (
            <View style={styles.pendingRow}>
              <View style={[styles.pendingDot, { backgroundColor: t.pending }]} />
              <Bn size={11.5} color={t.muted}>
                {bnNum(pending)}টি উচ্চারণের অডিও বাকি
              </Bn>
            </View>
          ) : null}
        </View>
        {!scanOnly ? <PlayAll page={page} /> : null}
        <Bn size={13} bold color={t.green}>
          পৃষ্ঠা {bnNum(page.printedPage)}
        </Bn>
      </View>

      {scanOnly ? (
        <Notice icon="progress-clock" text="এই পৃষ্ঠার ডিজিটাইজেশন চলছে — আপাতত মূল বইয়ের ছবি দেখানো হচ্ছে।" />
      ) : page.status === 'draft' && page.unresolved.length > 0 && !showScan ? (
        <Notice
          icon="information-outline"
          text="খসড়া: এই পৃষ্ঠার কিছু অংশ উস্তাদের যাচাইয়ের অপেক্ষায়। সন্দেহ হলে মূল পৃষ্ঠা দেখুন।"
        />
      ) : null}

      {scanOnly || showScan ? (
        <>
          <Pressable
            onPress={() => onOpenScan(page.printedPage)}
            accessibilityRole="imagebutton"
            accessibilityLabel={`মূল বইয়ের পৃষ্ঠা ${bnNum(page.printedPage)} — বড় করে দেখতে চাপুন`}
          >
            <Image source={scan} style={styles.scan} contentFit="contain" transition={0} />
            {!scanOnly ? <ScanHotspots page={page} /> : null}
            <View style={styles.zoomHint} pointerEvents="none">
              <MaterialCommunityIcons name="magnify-plus-outline" size={18} color={t.white} />
            </View>
          </Pressable>
          {!scanOnly && hotspotsFor(page.printedPage).length > 0 ? (
            <Bn size={12} color={t.muted} align="center">
              ছবির আরবি লেখায় চাপ দিলে উচ্চারণ শোনা যাবে • অন্য জায়গায় চাপ দিলে বড় করে দেখুন
            </Bn>
          ) : null}
        </>
      ) : (
        <View style={styles.sections}>
          {page.sections.map((s) => (
            <SectionView key={s.id} s={s} />
          ))}
        </View>
      )}
    </View>
  );
}

/**
 * "সব শুনুন": plays this page's recorded items in reading order (foreground only). Items without a
 * recording are skipped, never replaced. Shows progress and stops on a second press.
 */
function PlayAll({ page }: { page: BookPage }) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const items = useMemo(
    () => collectElements(page).map((e) => ({ audioId: e.audioId, elementId: e.id })),
    [page],
  );
  const recorded = useMemo(() => items.some((i) => hasAudio(i.audioId)), [items]);
  const seq = useAudioState((s) => s.sequence);
  const mine = useAudioState((s) => s.sequence.active && (s.clip.elementId?.startsWith(`${page.id}.`) ?? false));
  if (!recorded) return null;
  return (
    <Pressable
      onPress={() => (mine ? audio.stopClip() : audio.playSequence(items))}
      accessibilityRole="button"
      accessibilityLabel={mine ? 'সব শোনা থামান' : 'এই পৃষ্ঠার সব উচ্চারণ ধারাবাহিকভাবে শুনুন'}
      hitSlop={4}
      style={({ pressed }) => [styles.playAll, mine && { backgroundColor: t.green }, pressed && { opacity: 0.8 }]}
    >
      <MaterialCommunityIcons name={mine ? 'stop' : 'play-circle-outline'} size={18} color={mine ? t.onPrimary : t.green} />
      <Bn size={12.5} bold color={mine ? t.onPrimary : t.green}>
        {mine ? `থামান ${bnNum(seq.index + 1)}/${bnNum(seq.total)}` : 'সব শুনুন'}
      </Bn>
    </Pressable>
  );
}

function Notice({ icon, text }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; text: string }) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  return (
    <View style={styles.notice}>
      <MaterialCommunityIcons name={icon} size={18} color={t.gold} />
      <Bn size={13} color={t.inkSoft} style={{ flex: 1 }}>
        {text}
      </Bn>
    </View>
  );
}

export const PageView = memo(PageViewBase);

const createStyles = (t: Palette) =>
  StyleSheet.create({
    page: {
      backgroundColor: t.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: t.border,
      padding: space.md,
      gap: space.md,
      marginHorizontal: space.md,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: space.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: t.border,
      paddingBottom: space.xs,
    },
    pendingRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    pendingDot: { width: 5, height: 5, borderRadius: 3, opacity: 0.6 },
    playAll: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      minHeight: 36,
      paddingHorizontal: space.sm,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: t.green,
    },
    notice: {
      flexDirection: 'row',
      gap: space.sm,
      alignItems: 'flex-start',
      backgroundColor: t.cardAlt,
      borderRadius: radius.md,
      padding: space.sm,
    },
    sections: { gap: space.lg },
    scan: { width: '100%', aspectRatio: SCAN_ASPECT, borderRadius: radius.sm },
    zoomHint: {
      position: 'absolute',
      right: 8,
      bottom: 8,
      backgroundColor: 'rgba(20,61,46,0.75)',
      borderRadius: radius.pill,
      padding: 6,
    },
  });
