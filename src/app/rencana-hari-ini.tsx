import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { PlanView } from '@/components/plan-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PillButton } from '@/components/ui/pill-button';
import { FontFamily, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlanResponse } from '@/lib/api';
import { storage } from '@/lib/storage';

/** Halaman "Rencana Hari Ini" — rencana terbaru tanpa perlu scroll chat. */
export default function RencanaHariIniScreen() {
  const theme = useTheme();
  const [plan, setPlan] = useState<PlanResponse | null | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      void storage.getLatestPlan().then(setPlan);
    }, []),
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, { borderColor: theme.border }, pressed && styles.pressed]}>
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </Pressable>
          <ThemedText style={styles.title}>RENCANA HARI INI</ThemedText>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Spacing.six }]}
          showsVerticalScrollIndicator={false}>
          {plan === undefined ? null : plan === null ? (
            <View style={styles.emptyState}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
                Belum ada rencana yang dibuat hari ini.
              </ThemedText>
              <PillButton label="Buat rencana di chat" onPress={() => router.push('/rencana')} />
            </View>
          ) : (
            <PlanView plan={plan} />
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, alignItems: 'center', width: '100%' },
  header: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  title: { fontFamily: FontFamily.headingExtraBold, fontSize: 24 },
  scrollView: { flex: 1, width: '100%' },
  scrollContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  emptyState: { alignItems: 'flex-start', gap: Spacing.three, paddingTop: Spacing.six },
  emptyText: { textAlign: 'left' },
});
