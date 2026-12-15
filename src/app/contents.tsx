import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Ar, Bn } from '@/components/ui/Text';
import { Row, Screen } from '@/components/ui/kit';
import { bnNum, colors, space } from '@/constants/theme';
import { LESSONS, MISSING_FRONT_PAGES } from '@/services/content/pages';

/** Table of contents: every lesson with its printed page range. Opens the reader at the start page. */
export default function Contents() {
  return (
    <Screen>
      {LESSONS.map((l) => (
        <Row
          key={l.id}
          onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(l.startPage) } })}
          accessibilityLabel={`${l.label}, পৃষ্ঠা ${bnNum(l.startPage)}`}
          title={
            <View style={styles.titleRow}>
              <Bn size={15.5} bold style={{ flexShrink: 1 }}>
                {l.label}
              </Bn>
              {l.titleAr ? (
                <Ar size={18} color={colors.green} align="right">
                  {l.titleAr}
                </Ar>
              ) : null}
            </View>
          }
          subtitle={
            <Bn size={12.5} color={colors.muted} numberOfLines={2}>
              {l.topics.join(' • ')}
            </Bn>
          }
          right={
            <View style={styles.pageBadge}>
              <Bn size={13} bold color={colors.green}>
                {bnNum(l.startPage)}
                {l.endPage !== l.startPage ? `–${bnNum(l.endPage)}` : ''}
              </Bn>
            </View>
          }
        />
      ))}
      <Bn size={12} color={colors.muted} align="center">
        মূল বইয়ের পৃষ্ঠা {MISSING_FRONT_PAGES.map(bnNum).join(', ')} (প্রচ্ছদ/ভূমিকা) উৎস ফাইলে নেই।
      </Bn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  pageBadge: {
    minWidth: 44,
    alignItems: 'center',
    paddingHorizontal: space.sm,
    borderRadius: 999,
    backgroundColor: colors.greenSoft,
  },
});
