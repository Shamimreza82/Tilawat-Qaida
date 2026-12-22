import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppLogo } from '@/components/AppLogo';
import { Onboarding } from '@/components/Onboarding';
import { Ar, Bn } from '@/components/ui/Text';
import { Button, Card, Screen, SectionTitle, type IconName } from '@/components/ui/kit';
import { radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { useLanguage, useT } from '@/i18n';
import { COVER_ASPECT, COVERS } from '@/services/content/assets';
import { LESSONS } from '@/services/content/pages';
import { lessonsIn } from '@/services/content/translate';

/** One icon per entry of `tr.about.tips`. */
const TIP_ICONS: IconName[] = [
  'account-voice',
  'ear-hearing',
  'calendar-check',
  'format-list-checks',
  'image-outline',
];

/** For parents and teachers: how the book is organised and how to study it with the app. */
export default function About() {
  const t = useTheme();
  const tr = useT();
  const lang = useLanguage();
  const [intro, setIntro] = useState(false);

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: space.xs, paddingVertical: space.sm }}>
        <AppLogo size={104} />
        <Bn size={19} bold color={t.green} align="center">
          {tr.common.appName}
        </Bn>
      </View>

      <SectionTitle>{tr.about.book}</SectionTitle>
      <View style={{ flexDirection: 'row', gap: space.md }}>
        {(['front', 'back'] as const).map((side) => (
          <Pressable
            key={side}
            onPress={() => router.push({ pathname: '/cover/[side]', params: { side } })}
            accessibilityRole="imagebutton"
            accessibilityLabel={tr.cover.openLabel(tr.cover.sides[side])}
            style={({ pressed }) => [{ flex: 1, alignItems: 'center', gap: space.xs }, pressed && { opacity: 0.85 }]}
          >
            <Image
              source={COVERS[lang][side].source}
              style={{ width: '100%', aspectRatio: COVER_ASPECT, borderRadius: radius.sm, borderWidth: 1, borderColor: t.border }}
              contentFit="cover"
              transition={0}
            />
            <Bn size={13} color={t.inkSoft}>
              {tr.cover.sides[side]}
            </Bn>
          </Pressable>
        ))}
      </View>

      <Card>
        <Ar size={28} color={t.greenDark}>
          قاعدة التلاوة
        </Ar>
        <Bn size={14} color={t.inkSoft} align="center">
          {tr.about.bookText(LESSONS[0].startPage, LESSONS.at(-1)!.endPage)}
        </Bn>
        <Bn size={13} bold color={t.greenDark} align="center">
          {tr.about.publisher}
        </Bn>
        <Bn size={12} color={t.muted} align="center">
          A sister organisation of As-Sirat Welfare Foundation.
        </Bn>
      </Card>

      <SectionTitle>{tr.about.howToStudy}</SectionTitle>
      <Card style={{ gap: space.md }}>
        {tr.about.tips.map((tip, i) => (
          <View key={tip} style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
            <MaterialCommunityIcons name={TIP_ICONS[i]} size={22} color={t.green} />
            <Bn size={14} color={t.inkSoft} style={{ flex: 1 }}>
              {tip}
            </Bn>
          </View>
        ))}
      </Card>

      <SectionTitle>{tr.about.curriculum}</SectionTitle>
      <Bn size={12.5} color={t.muted}>
        {tr.about.curriculumNote}
      </Bn>
      {lessonsIn(lang).map((l) => (
        <Card key={l.id} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}>
            <Bn size={15} bold style={{ flexShrink: 1 }}>
              {l.label}
            </Bn>
            <Bn size={12.5} color={t.muted}>
              {tr.common.pageRange(l.startPage, l.endPage)}
            </Bn>
          </View>
          {l.titleAr ? (
            <Ar size={18} color={t.green} align="left">
              {l.titleAr}
            </Ar>
          ) : null}
          {l.topics.map((topic) => (
            <Bn key={topic} size={13} color={t.inkSoft}>
              • {topic}
            </Bn>
          ))}
        </Card>
      ))}

      <SectionTitle>{tr.about.app}</SectionTitle>
      <Card>
        <Bn size={13} color={t.inkSoft}>
          {tr.about.appText}
        </Bn>
      </Card>

      <Button label={tr.about.introAgain} icon="presentation" variant="ghost" onPress={() => setIntro(true)} />
      <Button label={tr.about.toLessons} icon="book-open-page-variant-outline" onPress={() => router.push('/lessons')} />

      <Onboarding visible={intro} onDone={() => setIntro(false)} />
    </Screen>
  );
}
