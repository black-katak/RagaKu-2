import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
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

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export const WEB_WIDE_BREAKPOINT = 880;

/** Kembali, atau ke `fallback` bila tidak ada riwayat (mis. halaman web dimuat ulang). */
export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

type ScreenProps = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  /** Kolom kanan di web lebar; di layar sempit tampil di bawah `children`. */
  aside?: ReactNode;
  /** Layar di dalam tab: sisakan ruang untuk tab bar. */
  tab?: boolean;
  /** Tampilkan tombol kembali. */
  backTo?: Href;
  /** Isi di atas judul, mis. logo. */
  top?: ReactNode;
};

export function Screen({ title, subtitle, children, aside, tab, backTo, top }: ScreenProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const wide = Platform.OS === 'web' && width >= WEB_WIDE_BREAKPOINT && !!aside;

  return (
    <ThemedView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <SafeAreaView style={styles.flex} edges={tab ? ['top'] : ['top', 'bottom']}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.content,
              { maxWidth: wide ? 1040 : 640, paddingBottom: (tab ? BottomTabInset : 0) + Spacing.five },
            ]}>
            {backTo ? (
              <Pressable
                onPress={() => goBack(backTo)}
                accessibilityRole="button"
                accessibilityLabel="Kembali"
                style={({ pressed }) => [styles.back, { borderColor: theme.border }, pressed && styles.pressed]}>
                <Ionicons name="chevron-back" size={20} color={theme.text} />
              </Pressable>
            ) : null}
            {top}
            {title ? (
              <View style={styles.heading}>
                <ThemedText type="screenTitle" accessibilityRole="header">
                  {title}
                </ThemedText>
                {subtitle ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    {subtitle}
                  </ThemedText>
                ) : null}
              </View>
            ) : null}
            {wide ? (
              <View style={styles.row}>
                <View style={styles.column}>{children}</View>
                <View style={styles.column}>{aside}</View>
              </View>
            ) : (
              <>
                {children}
                {aside}
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

/** Tautan teks dengan area sentuh 44 px. */
export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <ThemedText type="smallBold" themeColor="link" style={styles.linkText}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  heading: { gap: Spacing.one, marginBottom: Spacing.two },
  row: { flexDirection: 'row', gap: Spacing.four, alignItems: 'flex-start' },
  column: { flex: 1, gap: Spacing.three },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { textAlign: 'center' },
});
