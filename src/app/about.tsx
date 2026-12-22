import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppLogo } from '@/components/AppLogo';
import { Onboarding } from '@/components/Onboarding';
import { Ar, Bn } from '@/components/ui/Text';
import { Button, Card, Screen, SectionTitle, type IconName } from '@/components/ui/kit';
import { bnNum, radius, space } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { COVER_ASPECT, COVERS } from '@/services/content/assets';
import { LESSONS } from '@/services/content/pages';

const TIPS: { icon: IconName; text: string }[] = [
  { icon: 'account-voice', text: 'এই অ্যাপ উস্তাদের বিকল্প নয়। প্রতিটি পাঠ উস্তাদ বা অভিজ্ঞ কারও কাছে শুনিয়ে শুদ্ধ করে নিন।' },
  { icon: 'ear-hearing', text: 'আগে মনোযোগ দিয়ে শুনুন, তারপর নিজে জোরে বলুন। দরকার হলে গতি ০.৭৫× করে ধীরে শুনুন।' },
  { icon: 'calendar-check', text: 'প্রতিদিন অল্প সময় নিয়মিত পড়ুন — এক দিনে বেশি পড়ার চেয়ে রোজ একটু পড়া বেশি উপকারী।' },
  { icon: 'format-list-checks', text: 'একটি পাঠ ভালোভাবে আয়ত্ত হলে তবেই পরের পাঠে যান। “শুনে চিনুন” কুইজে নিজেকে যাচাই করুন।' },
  { icon: 'image-outline', text: 'কোনো লেখায় সন্দেহ হলে মূল বইয়ের ছবির সঙ্গে মিলিয়ে নিন। ছাপা বই-ই মূল উৎস।' },
];

/** For parents and teachers: how the book is organised and how to study it with the app. */
export default function About() {
  const t = useTheme();
  const [intro, setIntro] = useState(false);

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: space.xs, paddingVertical: space.sm }}>
        <AppLogo size={104} />
        <Bn size={19} bold color={t.green} align="center">
          আস-সিরাত তিলাওয়াত কায়দা
        </Bn>
      </View>

      <SectionTitle>মূল বই</SectionTitle>
      <View style={{ flexDirection: 'row', gap: space.md }}>
        {(['front', 'back'] as const).map((side) => (
          <Pressable
            key={side}
            onPress={() => router.push({ pathname: '/cover/[side]', params: { side } })}
            accessibilityRole="imagebutton"
            accessibilityLabel={`মূল বইয়ের ${COVERS[side].label} — বড় করে দেখুন`}
            style={({ pressed }) => [{ flex: 1, alignItems: 'center', gap: space.xs }, pressed && { opacity: 0.85 }]}
          >
            <Image
              source={COVERS[side].source}
              style={{ width: '100%', aspectRatio: COVER_ASPECT, borderRadius: radius.sm, borderWidth: 1, borderColor: t.border }}
              contentFit="cover"
              transition={0}
            />
            <Bn size={13} color={t.inkSoft}>
              {COVERS[side].label}
            </Bn>
          </Pressable>
        ))}
      </View>

      <Card>
        <Ar size={28} color={t.greenDark}>
          قاعدة التلاوة
        </Ar>
        <Bn size={14} color={t.inkSoft} align="center">
          As-Sirat Publications প্রকাশিত ছাপা “তিলাওয়াত কায়দা” বইয়ের (পৃষ্ঠা {bnNum(LESSONS[0].startPage)}–
          {bnNum(LESSONS.at(-1)!.endPage)}) ডিজিটাল সংস্করণ। প্রতিটি আরবি হরফ ও শব্দ চাপলে রেকর্ড করা উচ্চারণ শোনা যায়, আর প্রতিটি
          পৃষ্ঠার বাংলা ব্যাখ্যা শোনার ব্যবস্থা আছে।
        </Bn>
        <Bn size={13} bold color={t.greenDark} align="center">
          প্রকাশক: As-Sirat Publications
        </Bn>
        <Bn size={12} color={t.muted} align="center">
          A sister organisation of As-Sirat Welfare Foundation.
        </Bn>
      </Card>

      <SectionTitle>কীভাবে পড়বেন</SectionTitle>
      <Card style={{ gap: space.md }}>
        {TIPS.map((tip) => (
          <View key={tip.text} style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
            <MaterialCommunityIcons name={tip.icon} size={22} color={t.green} />
            <Bn size={14} color={t.inkSoft} style={{ flex: 1 }}>
              {tip.text}
            </Bn>
          </View>
        ))}
      </Card>

      <SectionTitle>পাঠক্রম</SectionTitle>
      <Bn size={12.5} color={t.muted}>
        পাঠের নাম ও বিষয় বইয়ের শিরোনাম থেকে হুবহু নেওয়া।
      </Bn>
      {LESSONS.map((l) => (
        <Card key={l.id} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}>
            <Bn size={15} bold style={{ flexShrink: 1 }}>
              {l.label}
            </Bn>
            <Bn size={12.5} color={t.muted}>
              পৃষ্ঠা {bnNum(l.startPage)}
              {l.endPage !== l.startPage ? `–${bnNum(l.endPage)}` : ''}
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

      <SectionTitle>অ্যাপ সম্পর্কে</SectionTitle>
      <Card>
        <Bn size={13} color={t.inkSoft}>
          অ্যাপটি সম্পূর্ণ অফলাইনে চলে; কোনো তথ্য কোথাও পাঠানো হয় না। যেসব উচ্চারণের অডিও এখনো রেকর্ড হয়নি, সেগুলোর জায়গায় অন্য কোনো
          আওয়াজ বাজানো হয় না — সেখানে “অডিও বাকি” দেখায়। ডিজিটাল পৃষ্ঠাগুলো এখনো খসড়া, উস্তাদ/ক্বারী সাহেবের যাচাইয়ের অপেক্ষায়।
        </Bn>
      </Card>

      <Button label="শুরুর পরিচিতি আবার দেখুন" icon="presentation" variant="ghost" onPress={() => setIntro(true)} />
      <Button label="পাঠসমূহে যান" icon="book-open-page-variant-outline" onPress={() => router.push('/lessons')} />

      <Onboarding visible={intro} onDone={() => setIntro(false)} />
    </Screen>
  );
}
