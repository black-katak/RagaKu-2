import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { BodyFigure } from '@/components/ui/body-figure';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function WelcomeScreen() {
  const { data, session } = useApp();
  const theme = useTheme();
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
        <BodyFigure bmi={31} color={theme.textMuted} height={110} />
        <Ionicons name="arrow-forward" size={24} color={theme.text} />
        {/* Saat layar dibuka, figur kanan berubah dari badan besar ke badan bugar. */}
        <BodyFigure bmi={21} from={31} color={theme.primary} height={110} duration={1400} />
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
router.push(resuming ? '/onboarding/atur' : '/onboarding/persetujuan')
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
