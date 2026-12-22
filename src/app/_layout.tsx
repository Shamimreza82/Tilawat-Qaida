import { useFonts } from 'expo-font';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, Pressable } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LanguageScreen } from '@/components/LanguageScreen';
import { fontFiles, MIN_TOUCH, textFont } from '@/constants/theme';
import { DATABASE_NAME, migrate } from '@/database/schema';
import { SettingsProvider, useSettings, useTheme } from '@/hooks/useSettings';
import { useLanguage, useT } from '@/i18n';
import { audio, configureAudio } from '@/services/audio';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);

  useEffect(() => {
    configureAudio().catch(() => {});
    // Going to the background (or a phone call) pauses all audio; nothing resumes by itself.
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') audio.pauseAll();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
      <SettingsProvider>
        <AppShell />
      </SettingsProvider>
    </SQLiteProvider>
  );
}

/** Navigation shell; lives inside SettingsProvider so it follows the chosen reading theme. */
function AppShell() {
  const t = useTheme();
  const { ready, language, clipRate, clipRepeat } = useSettings();

  // Listening aids live in settings; the single audio service applies them to every clip.
  useEffect(() => audio.setClipRate(clipRate), [clipRate]);
  useEffect(() => audio.setClipRepeat(clipRepeat), [clipRepeat]);
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar style={t.statusBar} />
      {/* No screen is reachable, not even by deep link, until a language is chosen. */}
      {!ready ? null : !language ? <LanguageScreen /> : <Screens />}
    </GestureHandlerRootView>
  );
}

function Screens() {
  const t = useTheme();
  const lang = useLanguage();
  const tr = useT();
  return (
    <Stack
      screenOptions={{
        // Always shown. A screen opened directly (web reload, deep link) has nothing to go back to,
        // where the native back button would be missing; this one goes to the home screen then.
        headerLeft: ({ canGoBack }) => <HeaderBack canGoBack={!!canGoBack} color={t.greenDark} />,
        headerStyle: { backgroundColor: t.bg },
        headerShadowVisible: false,
        headerTintColor: t.greenDark,
        headerTitleStyle: { fontFamily: textFont(lang, true), fontSize: 18, color: t.greenDark },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: t.bg },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="contents" options={{ title: tr.screens.contents }} />
      <Stack.Screen name="lessons/index" options={{ title: tr.screens.lessons }} />
      <Stack.Screen name="lessons/[id]" options={{ title: tr.screens.lesson }} />
      <Stack.Screen name="reader/[page]" options={{ title: '' }} />
      <Stack.Screen
        name="scan/[page]"
        options={{ presentation: 'fullScreenModal', headerShown: false, contentStyle: { backgroundColor: '#111' } }}
      />
      <Stack.Screen
        name="cover/[side]"
        options={{ presentation: 'fullScreenModal', headerShown: false, contentStyle: { backgroundColor: '#111' } }}
      />
      <Stack.Screen name="practice/index" options={{ title: tr.screens.practice }} />
      <Stack.Screen name="practice/[lesson]" options={{ title: tr.screens.practice }} />
      <Stack.Screen name="quiz/[lesson]" options={{ title: tr.screens.quiz }} />
      <Stack.Screen name="bookmarks" options={{ title: tr.screens.bookmarks }} />
      <Stack.Screen name="progress" options={{ title: tr.screens.progress }} />
      <Stack.Screen name="settings" options={{ title: tr.screens.settings }} />
      <Stack.Screen name="about" options={{ title: tr.common.guide }} />
    </Stack>
  );
}

function HeaderBack({ canGoBack, color }: { canGoBack: boolean; color: string }) {
  const tr = useT();
  return (
    <Pressable
      onPress={() => (canGoBack ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      accessibilityLabel={canGoBack ? tr.common.back : tr.common.backHome}
      hitSlop={6}
      style={{ width: 42, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
    >
      <MaterialCommunityIcons name="arrow-left" size={24} color={color} />
    </Pressable>
  );
}
