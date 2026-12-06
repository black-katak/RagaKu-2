import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Disclaimer } from '@/components/disclaimer';
import { useProfile } from '@/components/profile-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { PillButton } from '@/components/ui/pill-button';
import { Segmented } from '@/components/ui/segmented';
import { BottomTabInset, FontFamily, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlanResponse } from '@/lib/api';
import { storage } from '@/lib/storage';
import {
  bmiCategory,
  calculateBmi,
  calculateCalories,
  idealWeightRange,
  type ActivityLevel,
  type BmiStandard,
  type Goal,
} from '@/lib/health';

// Breakpoint above which the web layout splits into 2 columns (left: BMI +
// calorie result, right: activity/goal controls). Below it (incl. narrow
// web / all mobile) everything stacks in a single column -- unchanged.
const WEB_WIDE_BREAKPOINT = 880;
const WEB_WIDE_MAX_WIDTH = 1040;

const ACTIVITY_LABELS: { value: ActivityLevel; label: string }[] = [
  { value: 'sedentary', label: 'Jarang gerak' },
  { value: 'light', label: 'Ringan' },
  { value: 'active', label: 'Aktif' },
  { value: 'very_active', label: 'Sangat aktif' },
];

const GOAL_LABELS: { value: Goal; label: string }[] = [
  { value: 'lose', label: 'Turunkan berat' },
  { value: 'maintain', label: 'Jaga berat' },
  { value: 'gain', label: 'Naikkan berat' },
];

// Belum ada kalkulator angka-lain terpisah (di luar scope restructuring ini) —
// link ini sekadar menjelaskan ke user kalau fiturnya belum tersedia.
function showAlternativeCalculatorNotice() {
  const message = 'Kalkulator dengan angka lain belum tersedia. Untuk sekarang, ubah tinggi/berat lewat Profil.';
  if (Platform.OS === 'web') {
    // Alert.alert adalah no-op di react-native-web.
    window.alert(message);
  } else {
    Alert.alert('Hitung angka lain', message);
  }
}

export default function BerandaScreen() {
  const theme = useTheme();
  const { profile, updateProfile } = useProfile();
  const { width } = useWindowDimensions();
  const isWideWeb = Platform.OS === 'web' && width >= WEB_WIDE_BREAKPOINT;
  const [latestPlan, setLatestPlan] = useState<PlanResponse | null>(null);

  useFocusEffect(
    useCallback(() => {
      void storage.getLatestPlan().then(setLatestPlan);
    }, []),
  );

  const bmi = useMemo(
    () => calculateBmi(profile.weightKg, profile.heightCm),
    [profile.weightKg, profile.heightCm],
  );
  const category = bmiCategory(bmi, profile.bmiStandard);
  const ideal = idealWeightRange(profile.heightCm, profile.bmiStandard);
  const calories = useMemo(
    () =>
      calculateCalories({
        age: profile.age,
        gender: profile.gender,
        heightCm: profile.heightCm,
        weightKg: profile.weightKg,
        activityLevel: profile.activityLevel,
        goal: profile.goal,
      }),
    [profile],
  );

  const bmiColor =
    category === 'Normal' ? theme.primary : category.includes('kurang') ? theme.accent : theme.warning;

  const header = (
    <View>
      <ThemedText style={styles.title}>KONDISI TUBUHMU</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Dihitung dari data profilmu.
      </ThemedText>
    </View>
  );

  // Left column (web): hasil BMI + kebutuhan kalori -- data yang dihitung.
  const resultColumn = (
    <>
      <Card style={styles.bmiCard}>
        <View style={styles.rowBetween}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
            INDEKS MASSA TUBUH
          </ThemedText>
          <Segmented<BmiStandard>
            options={[
              { label: 'Asia-Pasifik', value: 'asia_pacific' },
              { label: 'WHO', value: 'who' },
            ]}
            value={profile.bmiStandard}
            onChange={(bmiStandard) => updateProfile({ bmiStandard })}
          />
        </View>
        <View style={styles.bmiValueRow}>
          <ThemedText style={[styles.bmiValue, { color: bmiColor }]}>{bmi.toFixed(1)}</ThemedText>
          <View style={[styles.categoryBadge, { backgroundColor: theme.backgroundSelected }]}>
            <ThemedText type="smallBold" style={{ color: bmiColor }}>
              {category}
            </ThemedText>
          </View>
        </View>
        <View style={[styles.idealBox, { backgroundColor: theme.background }]}>
          <Ionicons name="resize-outline" size={16} color={theme.primary} />
          <ThemedText type="small" themeColor="textSecondary">
            Rentang berat ideal:{' '}
            <ThemedText type="smallBold" themeColor="primary">
              {ideal.minKg} sampai {ideal.maxKg} kg
            </ThemedText>
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="primaryDark">
          Memakai tinggi {profile.heightCm} cm dan berat {profile.weightKg} kg dari profilmu. Berat
          berubah?{' '}
          <ThemedText
            type="smallBold"
            themeColor="primary"
            onPress={() => router.push('/profil')}>
            Perbarui di Profil
          </ThemedText>
          , atau{' '}
          <ThemedText
            type="smallBold"
            themeColor="textSecondary"
            onPress={showAlternativeCalculatorNotice}>
            hitung dengan angka lain
          </ThemedText>{' '}
          di bawah.
        </ThemedText>
      </Card>

      {/* Calorie summary (computed locally for display; backend is authoritative for the plan) */}
      <Card style={styles.section}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
          PERKIRAAN KEBUTUHAN HARIAN
        </ThemedText>
        <View style={styles.calorieRow}>
          <CalorieStat label="BMR" value={`${calories.bmr}`} unit="kkal" />
          <CalorieStat label="TDEE" value={`${calories.tdee}`} unit="kkal" />
          <CalorieStat label="Target" value={`${calories.targetCalories}`} unit="kkal" highlight />
        </View>
        {calories.floorApplied ? (
          <ThemedText type="small" themeColor="warning">
            Target dinaikkan ke batas aman {calories.safeFloor} kkal.
          </ThemedText>
        ) : null}
      </Card>

      <ThemedText type="small" themeColor="textSecondary">
        Estimasi edukatif untuk populasi umum, bukan saran medis individual.
      </ThemedText>
    </>
  );

  // Right column (web): kontrol yang diisi user -- tingkat aktivitas, tujuan, catatan.
  const controlsColumn = (
    <>
      <Card style={styles.section}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
          TINGKAT AKTIVITAS
        </ThemedText>
        <View style={styles.chipRow}>
          {ACTIVITY_LABELS.map((a) => (
            <Chip
              key={a.value}
              label={a.label}
              selected={profile.activityLevel === a.value}
              onPress={() => updateProfile({ activityLevel: a.value })}
            />
          ))}
        </View>

        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
          TUJUAN
        </ThemedText>
        <View style={styles.chipRow}>
          {GOAL_LABELS.map((g) => (
            <Chip
              key={g.value}
              label={g.label}
              selected={profile.goal === g.value}
              onPress={() => updateProfile({ goal: g.value })}
            />
          ))}
        </View>

        <ThemedText type="smallBold" themeColor="text">
          Catatan pola makan (opsional)
        </ThemedText>
        <TextInput
          value={profile.dietNotes}
          onChangeText={(dietNotes) => updateProfile({ dietNotes: dietNotes.slice(0, 200) })}
          placeholder="Contoh: vegetarian, alergi kacang, puasa"
          placeholderTextColor={theme.textMuted}
          multiline
          style={[
            styles.notesInput,
            { borderColor: theme.border, color: theme.text, backgroundColor: theme.background },
          ]}
        />
        <ThemedText type="small" themeColor="textMuted">
          {(profile.dietNotes ?? '').length}/200
        </ThemedText>
      </Card>

      {latestPlan ? (
        <PillButton label="Lihat rencana hari ini" onPress={() => router.push('/rencana-hari-ini')} />
      ) : (
        <PillButton label="Buat rencana hari ini" onPress={() => router.push('/rencana')} />
      )}
    </>
  );

  if (isWideWeb) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <ScrollView
            contentContainerStyle={[styles.wideScrollContent, { paddingBottom: BottomTabInset + Spacing.six }]}
            showsVerticalScrollIndicator={false}>
            {header}
            <View style={styles.webRow}>
              <View style={styles.webColumn}>{resultColumn}</View>
              <View style={styles.webColumn}>{controlsColumn}</View>
            </View>
            <Disclaimer />
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: BottomTabInset + Spacing.six }]}
          showsVerticalScrollIndicator={false}>
          {header}
          {resultColumn}
          {controlsColumn}
          <Disclaimer />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function CalorieStat({
  label,
  value,
  unit,
  highlight,
}: {
  label: string;
  value: string;
  unit: string;
  highlight?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.calorieStat, { backgroundColor: highlight ? theme.backgroundSelected : theme.background }]}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.calorieLabel}>
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={{ color: highlight ? theme.primary : theme.text, fontSize: 18 }}>
        {value}
      </ThemedText>
      <ThemedText type="small" themeColor="textMuted">
        {unit}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  // Jangan tambah alignItems: 'center' di sini -- baca catatan MaxContentWidth di constants/theme.ts.
  safeArea: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  // Web wide (>=880px): 2 kolom berdampingan, lebar maksimum lebih besar.
  wideScrollContent: {
    width: '100%',
    maxWidth: WEB_WIDE_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  webRow: { flexDirection: 'row', gap: Spacing.four, alignItems: 'flex-start' },
  webColumn: { flex: 1, gap: Spacing.three },
  title: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 36,
    lineHeight: 42,
    ...(Platform.select({ android: { includeFontPadding: false as const } }) ?? {}),
  },
  bmiCard: { gap: Spacing.three },
  section: { gap: Spacing.three },
  sectionLabel: { letterSpacing: 0.4 },
  rowBetween: { gap: Spacing.two },
  bmiValueRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  bmiValue: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 64,
    lineHeight: 74,
    ...(Platform.select({ android: { includeFontPadding: false as const } }) ?? {}),
  },
  categoryBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  idealBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: Spacing.two, borderRadius: 12 },
  calorieRow: { flexDirection: 'row', gap: Spacing.two },
  calorieStat: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: Spacing.three, borderRadius: 12 },
  calorieLabel: { fontSize: 11, letterSpacing: 0.3 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  notesInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
    minHeight: 72,
    textAlignVertical: 'top',
    fontSize: 14,
  },
});
