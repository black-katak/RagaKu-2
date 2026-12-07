import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Screen, WEB_WIDE_BREAKPOINT } from '@/components/ui/screen';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AuthLayoutProps = { title: string; subtitle?: string; backTo?: Href; children: ReactNode };

/** Kerangka Welcome, Masuk, Daftar, Lupa password. Web lebar: panel merek di kiri. */
export function AuthLayout({ title, subtitle, backTo, children }: AuthLayoutProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const wide = Platform.OS === 'web' && width >= WEB_WIDE_BREAKPOINT;

  return (
    <View style={styles.row}>
      {wide ? (
        <View style={[styles.brand, { backgroundColor: theme.primaryDark }]}>
          <Logo color="#FFFFFF" />
          <ThemedText style={styles.brandHeading}>LATIHAN YANG MENYESUAIKAN TUBUHMU</ThemedText>
        </View>
      ) : null}
      <View style={styles.form}>
        <Screen title={title} subtitle={subtitle} backTo={backTo} top={wide || backTo ? null : <Logo color={theme.primary} />}>
          {children}
        </Screen>
      </View>
    </View>
  );
}

function Logo({ color }: { color: string }) {
  return (
    <View style={styles.logo}>
      <Ionicons name="pulse" size={22} color={color} />
      <ThemedText type="smallBold" style={{ color }}>
        RAGAKU
      </ThemedText>
    </View>
  );
}

export function isValidEmail(value: string) {
  return /^\S+@\S+\.\S+$/.test(value);
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  brand: { width: '42%', justifyContent: 'center', gap: Spacing.four, padding: Spacing.six },
  logo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  brandHeading: { fontFamily: FontFamily.headingExtraBold, fontSize: 44, lineHeight: 50, color: '#FFFFFF' },
  form: { flex: 1 },
});
