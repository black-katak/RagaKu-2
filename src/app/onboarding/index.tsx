import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { setupStep } from '@/lib/setup';

export default function WelcomeScreen() {
  const { data, session } = useApp();
  const theme = useTheme();
  const step = setupStep(data.answers);
  const resuming = !!data.answers.goal;

  return (
    <Screen>
      <View style={styles.logo}>
        <View style={[styles.logoMark, { backgroundColor: theme.primary }]}>
          <Ionicons name="man" size={16} color="#FFFFFF" />
        </View>
        <ThemedText type="smallBold" style={styles.logoText}>
          RAGAKU
        </ThemedText>
      </View>

      {/* Dari sekarang ke versi dirimu yang lebih bugar. */}
      <View
        style={[styles.art, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
        accessible
        accessibilityLabel="Ilustrasi perubahan tubuh">
        <Ionicons name="man" size={96} color={theme.textMuted} style={styles.before} />
        <Ionicons name="arrow-forward" size={24} color={theme.text} />
        <Ionicons name="man" size={96} color={theme.primary} />
      </View>

      <View style={styles.copy}>
        <ThemedText style={styles.heading} accessibilityRole="header">
          LATIHAN DAN MAKAN YANG MENYESUAIKAN TUBUHMU
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          Jawab 4 langkah singkat, rencana hari ini langsung jadi.
        </ThemedText>
      </View>

      <View style={styles.spacer} />

      <PillButton
        label={resuming ? 'Lanjutkan' : 'Mulai'}
        onPress={() =>
          router.push(
            resuming
              ? // Semua terjawab tapi belum dikonfirmasi: kembali ke pertanyaan kesehatan.
                step === 'selesai'
                ? '/onboarding/kesehatan'
                : `/onboarding/${step}`
              : '/onboarding/persetujuan',
          )
        }
      />
      {session ? null : (
        <Pressable
          onPress={() => router.push('/login')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.login, pressed && styles.pressed]}>
          <ThemedText type="small" themeColor="textSecondary">
            Sudah punya akun?{' '}
            <ThemedText type="smallBold" themeColor="link">
              Masuk
            </ThemedText>
          </ThemedText>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  logoMark: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  logoText: { letterSpacing: 1 },
  art: {
    marginTop: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: Spacing.five,
  },
  before: { opacity: 0.45 },
  copy: { marginTop: Spacing.four, gap: Spacing.two, alignItems: 'center' },
  heading: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 28,
    lineHeight: 32,
    textAlign: 'center',
  },
  center: { textAlign: 'center' },
  spacer: { flex: 1, minHeight: Spacing.four },
  login: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
