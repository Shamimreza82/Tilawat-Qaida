import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { SectionView } from '@/components/reader/sections';
import { Bn } from '@/components/ui/Text';
import { bnNum, colors, radius, space } from '@/constants/theme';
import { scanFor } from '@/services/content/assets';
import { getLesson } from '@/services/content/pages';
import type { BookPage } from '@/types/content';

export const SCAN_ASPECT = 1132 / 1600;

interface Props {
  page: BookPage;
  showScan: boolean;
  onOpenScan: (printed: number) => void;
}

function PageViewBase({ page, showScan, onOpenScan }: Props) {
  const lesson = getLesson(page.lessonId);
  const scanOnly = page.status === 'scan-only';
  const scan = scanFor(page.printedPage);

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Bn size={13} color={colors.muted}>
          {lesson?.label}
        </Bn>
        <Bn size={13} bold color={colors.green}>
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
        <Pressable
          onPress={() => onOpenScan(page.printedPage)}
          accessibilityRole="imagebutton"
          accessibilityLabel={`মূল বইয়ের পৃষ্ঠা ${bnNum(page.printedPage)} — বড় করে দেখতে চাপুন`}
        >
          <Image source={scan} style={styles.scan} contentFit="contain" transition={0} />
          <View style={styles.zoomHint}>
            <MaterialCommunityIcons name="magnify-plus-outline" size={18} color={colors.white} />
          </View>
        </Pressable>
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

function Notice({ icon, text }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; text: string }) {
  return (
    <View style={styles.notice}>
      <MaterialCommunityIcons name={icon} size={18} color={colors.gold} />
      <Bn size={13} color={colors.inkSoft} style={{ flex: 1 }}>
        {text}
      </Bn>
    </View>
  );
}

export const PageView = memo(PageViewBase);

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.md,
    marginHorizontal: space.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingBottom: space.xs,
  },
  notice: {
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.cardAlt,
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
