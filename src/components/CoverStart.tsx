import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bn } from '@/components/ui/Text';
import { colors, radius, space } from '@/constants/theme';
import { useLanguage, useT } from '@/i18n';
import { COVER_ASPECT, COVERS } from '@/services/content/assets';

/** The dark teal of the printed cover's border, so the photo runs into the screen without a seam. */
const COVER_EDGE = '#013330';
/** Room kept below the cover for the tagline and buttons. */
const ACTIONS_HEIGHT = 230;

/**
 * Start screen shown when the app opens: the book's front cover, in the app's language, with a "start reading" button.
 * The cover is never cropped (`contain`); on short screens it shrinks and the teal ground shows at its sides.
 */
export function CoverStart({
  visible,
  lastPage,
  onStart,
  onContinue,
}: {
  visible: boolean;
  /** Printed page number the learner stopped at, if any. */
  lastPage: number | null;
  onStart: () => void;
  onContinue: () => void;
}) {
  const tr = useT();
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const coverHeight = Math.min(width / COVER_ASPECT, height - insets.top - insets.bottom - ACTIONS_HEIGHT);

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onStart} statusBarTranslucent>
      <View style={styles.root}>
        <StatusBar style="light" />
        <Image
          source={COVERS[language].front.source}
          style={{ width, height: coverHeight, marginTop: insets.top }}
          contentFit="contain"
          transition={0}
          accessible
          accessibilityLabel={tr.cover.imageLabel}
        />
        <View style={[styles.actions, { paddingBottom: insets.bottom + space.xl }]}>
          <Bn size={15} color={colors.goldTint} align="center">
            {tr.common.tagline}
          </Bn>
          <Pressable
            onPress={onStart}
            accessibilityRole="button"
            style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.85 }]}
          >
            <MaterialCommunityIcons name="book-open-variant" size={22} color={colors.greenDark} />
            <Bn size={18} bold color={colors.greenDark}>
              {tr.common.startReading}
            </Bn>
          </Pressable>
          {lastPage ? (
            <Pressable onPress={onContinue} accessibilityRole="button" hitSlop={6} style={styles.continueLink}>
              <Bn size={14} color={colors.goldSoft} style={styles.underline}>
                {tr.cover.continueFrom(lastPage)}
              </Bn>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COVER_EDGE },
  actions: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    paddingHorizontal: space.xl + 4,
    paddingTop: space.md,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    alignSelf: 'stretch',
    minHeight: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.goldSoft,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 6 },
  },
  continueLink: { minHeight: 44, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
