import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArabicTappable } from '@/components/arabic/ArabicTappable';
import { PendingToast } from '@/components/audio/PendingToast';
import { Bn } from '@/components/ui/Text';
import { Card, Empty, Screen, SectionTitle } from '@/components/ui/kit';
import { MIN_TOUCH, radius, space } from '@/constants/theme';
import { recordPracticeTap } from '@/database/queries';
import { useSettings, useTheme } from '@/hooks/useSettings';
import { useLanguage, useT } from '@/i18n';
import { audio } from '@/services/audio';
import { getPage, isCurated, pagesOfLesson } from '@/services/content/pages';
import { lessonIn } from '@/services/content/translate';
import { collectElements } from '@/services/content/walk';
import type { Element } from '@/types/content';

/**
 * Tap-and-listen practice over every distinct item on a lesson's digitized pages.
 * Items are unique by audio (the same sound appears once), in book order.
 */
export default function Practice() {
  const { lesson: lessonId } = useLocalSearchParams<{ lesson: string }>();
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const t = useTheme();
  const tr = useT();
  const lang = useLanguage();
  const { fontScale } = useSettings();
  const lesson = lessonIn(lessonId, lang);

  const groups = useMemo(() => {
    const seen = new Set<string>();
    return pagesOfLesson(lessonId)
      .filter(isCurated)
      .map((p) => {
        const items = collectElements(getPage(p)).filter((e) => {
          if (seen.has(e.audioId)) return false;
          seen.add(e.audioId);
          return true;
        });
        return { page: p, items };
      })
      .filter((g) => g.items.length > 0);
  }, [lessonId]);
  const all = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  const [index, setIndex] = useState(0);
  const focus: Element | undefined = all[index];

  const onTap = useCallback(
    (el: Element) => {
      recordPracticeTap(db, el.id, el.audioId).catch(() => {});
    },
    [db],
  );

  const playFocus = useCallback(
    (i: number) => {
      const el = all[i];
      if (!el) return;
      setIndex(i);
      audio.playClip(el.audioId);
      onTap(el);
    },
    [all, onTap, setIndex],
  );

  useEffect(() => () => audio.stopClip(), []);

  if (!lesson || all.length === 0) {
    return (
      <Screen>
        <Empty icon="progress-clock" text={tr.practice.empty} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: tr.practice.title(lesson.label) }} />
      <Screen>
        {focus ? (
          <Card style={styles.focusCard}>
            <Bn size={12.5} color={t.muted} align="center">
              {tr.common.num(index + 1)} / {tr.common.num(all.length)}
            </Bn>
            <View style={styles.focusItem}>
              <ArabicTappable key={focus.id} el={focus} size={Math.round(64 * fontScale)} variant="inline" onTap={onTap} />
            </View>
            <View style={styles.focusNav}>
              <RoundBtn icon="chevron-right" label={tr.practice.previous} onPress={() => playFocus(Math.max(0, index - 1))} disabled={index === 0} />
              <RoundBtn icon="shuffle-variant" label={tr.practice.shuffle} onPress={() => playFocus(Math.floor(Math.random() * all.length))} />
              <RoundBtn
                icon="chevron-left"
                label={tr.practice.next}
                onPress={() => playFocus(Math.min(all.length - 1, index + 1))}
                disabled={index === all.length - 1}
              />
            </View>
          </Card>
        ) : null}

        {groups.map((g) => (
          <View key={g.page} style={{ gap: space.sm }}>
            <SectionTitle>{tr.common.page(g.page)}</SectionTitle>
            <View style={styles.chips}>
              {g.items.map((el) => (
                <ArabicTappable
                  key={el.id}
                  el={el}
                  size={Math.round(26 * fontScale)}
                  variant="inline"
                  onTap={(e) => {
                    setIndex(all.indexOf(e));
                    onTap(e);
                  }}
                />
              ))}
            </View>
          </View>
        ))}
      </Screen>
      <PendingToast bottom={insets.bottom + 24} />
    </View>
  );
}

function RoundBtn({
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
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.round,
        { backgroundColor: t.cardAlt, borderColor: t.border },
        disabled && { opacity: 0.35 },
        pressed && { opacity: 0.75 },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={26} color={t.green} />
      <Bn size={11} color={t.green}>
        {label}
      </Bn>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  focusCard: { alignItems: 'center' },
  focusItem: { minHeight: 120, justifyContent: 'center' },
  focusNav: { flexDirection: 'row-reverse', gap: space.lg },
  round: {
    minWidth: MIN_TOUCH + 16,
    minHeight: MIN_TOUCH + 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
  },
  chips: { flexDirection: 'row-reverse', flexWrap: 'wrap' },
});
