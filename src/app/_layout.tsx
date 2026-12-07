import {
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
  BarlowCondensed_800ExtraBold,
  useFonts as useBarlowFonts,
} from '@expo-google-fonts/barlow-condensed';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts as useJakartaFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppDataProvider, useApp } from '@/components/app-data';
import { useTheme } from '@/hooks/use-theme';
import { onReminderTap } from '@/lib/reminders';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [barlowLoaded, barlowError] = useBarlowFonts({
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold,
  });
  const [jakartaLoaded, jakartaError] = useJakartaFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  // Kalau font gagal dimuat (jaringan putus dsb.), jangan macet di splash
  // screen selamanya -- lanjutkan render dengan font sistem sebagai fallback.
  const fontsLoaded = (barlowLoaded || !!barlowError) && (jakartaLoaded || !!jakartaError);

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SafeAreaProvider>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <AppDataProvider>
          <AnimatedSplashOverlay />
          <RootNavigator />
        </AppDataProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

/**
 * Guard navigasi. Akun bersifat opsional, jadi yang menentukan adalah tahap setup:
 * - onboarding: sampai rencana pertama dilewati (stage 'done')
 * - aplikasi utama: setelah setup selesai (stage 'ready' atau 'done')
 * - layar akun: selama belum masuk
 *
 * `index` tidak dijaga. Saat layar aktif ditutup guard, navigator kembali ke layar
 * sebelumnya atau ke `index`, yang lalu mengarahkan ke tempat yang benar.
 *
 * PENTING: <Stack> baru dipasang setelah `ready`. Kalau lebih awal, deep link (mis. reload
 * di /progress) di-resolve terhadap guard yang belum benar dan targetnya hilang.
 */
export const unstable_settings = {
  anchor: 'index',
};

function RootNavigator() {
  const { data, session, ready } = useApp();
  const theme = useTheme();
  const reminderOn = ready && !!data.reminder;

  // Pengingat yang diketuk membuka Hari Ini.
  useEffect(() => {
    if (!reminderOn) return;
    let stop = () => {};
    let active = true;
    void onReminderTap(() => router.navigate('/hari-ini')).then((unsubscribe) => {
      if (active) stop = unsubscribe;
      else unsubscribe();
    });
    return () => {
      active = false;
      stop();
    };
  }, [reminderOn]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: Platform.OS === 'web' ? 'none' : 'default' }}>
      <Stack.Screen name="index" />

      <Stack.Protected guard={data.stage !== 'done'}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>

      <Stack.Protected guard={data.stage !== 'new'}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="pengaturan" />
        <Stack.Screen name="measurement" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="sesi" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
      </Stack.Protected>

      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registrasi" />
        <Stack.Screen name="lupa-password" />
      </Stack.Protected>
    </Stack>
  );
}
