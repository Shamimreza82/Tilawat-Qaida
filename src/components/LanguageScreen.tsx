import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppLogo } from '@/components/AppLogo';
import { Ar, Bn } from '@/components/ui/Text';
import { Button, Screen } from '@/components/ui/kit';
import { radius, space } from '@/constants/theme';
import { useSettings, useTheme } from '@/hooks/useSettings';
import { BILINGUAL, LANGUAGES, type Language } from '@/i18n/languages';

/** Shown until a language has been chosen. The choice is saved only when the button is pressed. */
export function LanguageScreen() {
  const t = useTheme();
  const { setLanguage } = useSettings();
  const [choice, setChoice] = useState<Language>('bn');
  return (
    <Screen padTop>
      <View style={styles.hero}>
        <AppLogo size={120} />
        <Ar size={32} bold color={t.greenDark}>
          قاعدة التلاوة
        </Ar>
      </View>
      <View>
        <Bn size={20} bold color={t.greenDark} align="center">
          {BILINGUAL.chooseBn}
        </Bn>
        <Bn size={16} color={t.inkSoft} align="center">
          {BILINGUAL.chooseEn}
        </Bn>
      </View>
      <View style={styles.options} accessibilityRole="radiogroup">
        {LANGUAGES.map(({ id, name }) => {
          const on = choice === id;
          return (
            <Pressable
              key={id}
              onPress={() => setChoice(id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={name}
              style={[
                styles.option,
                { backgroundColor: on ? t.greenSoft : t.card, borderColor: on ? t.green : t.border },
              ]}
            >
              <MaterialCommunityIcons
                name={on ? 'radiobox-marked' : 'radiobox-blank'}
                size={24}
                color={on ? t.green : t.muted}
              />
              <Bn size={18} bold={on}>
                {name}
              </Bn>
            </Pressable>
          );
        })}
      </View>
      <Button label={BILINGUAL.enter} icon="arrow-right" onPress={() => setLanguage(choice)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: space.sm, paddingTop: space.xl },
  options: { gap: space.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    borderWidth: 2,
  },
});
