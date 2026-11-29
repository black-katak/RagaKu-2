import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AuthHeader } from '@/components/ui/auth-header';
import { PillButton } from '@/components/ui/pill-button';
import { TextField } from '@/components/ui/text-field';
import { FontFamily, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

function isValidEmail(value: string) {
  return /^\S+@\S+\.\S+$/.test(value);
}

// Breakpoint above which auth screens split into a brand panel (left) +
// form card (right), per Figma "RagaKu v2 — Web". Below it (incl. narrow
// web / all mobile) the single-column layout stays exactly as-is.
const WEB_WIDE_BREAKPOINT = 880;
const BRAND_HEADING = 'TENANG, AKUNMU BISA DIPULIHKAN';
const BRAND_TAGLINE =
  'Program latihan personal yang menyesuaikan kondisi tubuh, alat, dan waktu yang kamu punya.';

export default function LupaPasswordScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWideWeb = Platform.OS === 'web' && width >= WEB_WIDE_BREAKPOINT;
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    const nextError = isValidEmail(email) ? undefined : 'Masukkan email yang valid';

    setError(nextError);
    if (nextError) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 700);
  };

  const formContent = (
    <>
      <ThemedText type="subtitle" style={styles.heading}>
        ATUR ULANG KATA SANDI
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.subheading}>
        Masukkan email yang terdaftar. Kami kirim tautan untuk membuat kata sandi baru.
      </ThemedText>

      <View style={styles.form}>
        <TextField
          label="Email"
          placeholder="nama@email.com"
          keyboardType="email-address"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (error) setError(undefined);
          }}
          errorText={error}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />

        <ThemedText type="small" themeColor="textSecondary" style={styles.hintText}>
          Tautan hanya dikirim ke email yang sudah terdaftar.
        </ThemedText>

        <PillButton
          label={sent ? 'Tautan terkirim' : 'Kirim tautan'}
          loading={loading}
          disabled={sent}
          onPress={handleSubmit}
          style={styles.submitButton}
        />
      </View>

      <Pressable
        style={({ pressed }) => [styles.footerRow, pressed && styles.pressed]}
        hitSlop={8}
        accessibilityRole="button"
        onPress={() => router.back()}>
        <ThemedText type="smallBold" themeColor="primary">
          Kembali ke halaman masuk
        </ThemedText>
      </Pressable>
    </>
  );

  if (isWideWeb) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeAreaWide} edges={['top']}>
          <View style={styles.webRow}>
            <View style={[styles.brandPanel, { backgroundColor: theme.primaryDark }]}>
              <View style={styles.brandLogoRow}>
                <View style={styles.brandLogoMark}>
                  <Ionicons name="pulse" size={18} color="#FFFFFF" />
                </View>
                <ThemedText style={styles.brandLogoWord}>RAGAKU</ThemedText>
                <ThemedText style={styles.brandLogoSuper}>AI</ThemedText>
              </View>
              <ThemedText style={styles.brandHeading}>{BRAND_HEADING}</ThemedText>
              <ThemedText style={styles.brandTagline}>{BRAND_TAGLINE}</ThemedText>
            </View>

            <ScrollView
              style={styles.formColumn}
              contentContainerStyle={styles.webFormContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              {formContent}
            </ScrollView>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <AuthHeader />
            {formContent}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  // Jangan tambah alignItems: 'center' di sini -- baca catatan MaxContentWidth di constants/theme.ts.
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  heading: {
    marginTop: Spacing.three,
    textAlign: 'center',
  },
  subheading: {
    marginTop: 4,
    textAlign: 'center',
  },
  form: {
    marginTop: Spacing.four,
    gap: Spacing.three,
  },
  hintText: {
    marginLeft: 4,
    fontSize: 13,
  },
  submitButton: {
    marginTop: Spacing.two,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
  },
  pressed: { opacity: 0.6 },

  // Web ≥880px: brand panel (left) + form card (right), per Figma "RagaKu v2 — Web".
  safeAreaWide: {
    flex: 1,
  },
  webRow: {
    flex: 1,
    flexDirection: 'row',
  },
  brandPanel: {
    flex: 1,
    maxWidth: 560,
    justifyContent: 'center',
    gap: Spacing.four,
    paddingHorizontal: Spacing.six,
    paddingVertical: Spacing.six,
  },
  brandLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandLogoMark: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLogoWord: {
    fontSize: 18,
    color: '#FFFFFF',
    fontFamily: FontFamily.bodyBold,
    letterSpacing: 0.4,
  },
  brandLogoSuper: {
    fontSize: 12,
    fontFamily: FontFamily.bodyBold,
    color: 'rgba(255,255,255,0.85)',
    marginLeft: -2,
    marginTop: -8,
  },
  brandHeading: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 34,
    lineHeight: 38,
    color: '#FFFFFF',
  },
  brandTagline: {
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 380,
    color: 'rgba(255,255,255,0.85)',
  },
  formColumn: {
    flex: 1,
  },
  webFormContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    gap: Spacing.three,
  },
});
