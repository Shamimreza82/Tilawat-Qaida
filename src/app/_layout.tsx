import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors, fontFiles, fonts } from '@/constants/theme';
import { DATABASE_NAME, migrate } from '@/database/schema';
import { SettingsProvider } from '@/hooks/useSettings';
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
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
        <SettingsProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerShadowVisible: false,
              headerTintColor: colors.greenDark,
              headerTitleStyle: { fontFamily: fonts.bengaliBold, fontSize: 18, color: colors.greenDark },
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="contents" options={{ title: 'সূচিপত্র' }} />
            <Stack.Screen name="lessons/index" options={{ title: 'পাঠসমূহ' }} />
            <Stack.Screen name="lessons/[id]" options={{ title: 'পাঠ' }} />
            <Stack.Screen name="reader/[page]" options={{ title: '' }} />
            <Stack.Screen
              name="scan/[page]"
              options={{ presentation: 'fullScreenModal', headerShown: false, contentStyle: { backgroundColor: '#111' } }}
            />
            <Stack.Screen name="practice/index" options={{ title: 'অনুশীলন' }} />
            <Stack.Screen name="practice/[lesson]" options={{ title: 'অনুশীলন' }} />
            <Stack.Screen name="bookmarks" options={{ title: 'বুকমার্ক' }} />
            <Stack.Screen name="progress" options={{ title: 'অগ্রগতি' }} />
            <Stack.Screen name="settings" options={{ title: 'সেটিংস ও পরিচিতি' }} />
          </Stack>
        </SettingsProvider>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}
