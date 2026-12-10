import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { Disclaimer } from '@/components/disclaimer';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { Slider } from '@/components/ui/slider';
import { FontFamily, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { calculateBmi, calculateCalories, idealWeightRange, type BmiStandard } from '@/lib/health';
import { buildProfile, formatNumber, screeningBlocked, todaysPlan } from '@/lib/model';
import { inRange, setupStep, targetWeightRange } from '@/lib/setup';

type Band = { label: string; below: number; tone: ThemeColor };

/** Kategori BMI berurutan; `below` adalah batas atas (tidak termasuk). */
const BANDS: Record<BmiStandard, Band[]> = {
  asia_pacific: [
    { label: 'Kurus', below: 18.5, tone: 'warning' },
    { label: 'Normal', below: 23, tone: 'primary' },
    { label: 'Berisiko', below: 25, tone: 'warning' },
    { label: 'Obesitas I', below: 30, tone: 'danger' },
    { label: 'Obesitas II', below: Infinity, tone: 'danger' },
  ],
  who: [
    { label: 'Kurus', below: 18.5, tone: 'warning' },
    { label: 'Normal', below: 25, tone: 'primary' },
    { label: 'Berlebih', below: 30, tone: 'warning' },
    { label: 'Obesitas', below: Infinity, tone: 'danger' },
  ],
};

// 1 kg lemak tubuh kira-kira setara 7700 kkal.
const KCAL_PER_KG = 7700;

export default function HasilScreen() {
  const { data, today, setAnswers, generatePlan } = useApp();
  const theme = useTheme();
  const { answers } = data;
  const profile = buildProfile(answers);
  if (setupStep(answers) !== 'selesai' || !profile || screeningBlocked(answers.screening)) {
    return <Redirect href="/onboarding/atur" />;
  }

  const bmi = calculateBmi(profile.weightKg, profile.heightCm);
  const bands = BANDS[answers.bmiStandard];
  const bandIndex = bands.findIndex((b) => bmi < b.below);
  const band = bands[bandIndex];
  const low = bandIndex === 0 ? 15 : bands[bandIndex - 1].below;
  const high = band.below === Infinity ? 40 : band.below;
  const marker = (bandIndex + Math.min(1, Math.max(0, (bmi - low) / (high - low)))) / bands.length;

  const calories = calculateCalories(profile);
  const ideal = idealWeightRange(profile.heightCm, answers.bmiStandard);
  const range = targetWeightRange(answers);
  const losing = answers.goal === 'turun-berat';
  // Tanpa pilihan, target menuju batas rentang sehat yang terdekat.
  const target = range
    ? inRange(answers.targetWeightKg, range)
      ? answers.targetWeightKg
      : losing
        ? range.max
        : range.min
    : null;
  const kgPerWeek = (Math.abs(calories.targetCalories - calories.tdee) * 7) / KCAL_PER_KG;
  const weeks = target != null && kgPerWeek > 0 ? Math.ceil(Math.abs(profile.weightKg - target) / kgPerWeek) : null;

  const plan = todaysPlan(data, today);

  return (
    <Screen title="HASILMU" backTo="/onboarding/atur">
      <Card>
        <ThemedText type="smallBold" style={styles.label}>
          INDEKS MASSA TUBUH
        </ThemedText>
        <View style={styles.bmiRow}>
          <ThemedText style={styles.big}>{formatNumber(bmi)}</ThemedText>
          <View style={[styles.badge, { backgroundColor: theme[band.tone] }]}>
            <ThemedText type="smallBold" style={styles.badgeText}>
              {band.label}
            </ThemedText>
          </View>
        </View>
        <View accessible accessibilityLabel={`Kategori BMI: ${band.label}`}>
          <View style={styles.markerRow}>
            <View style={[styles.marker, { left: `${marker * 100}%`, backgroundColor: theme.text }]} />
          </View>
          <View style={styles.scale}>
            {bands.map((b) => (
              <View key={b.label} style={styles.segment}>
                <View style={[styles.bar, { backgroundColor: theme[b.tone] }]} />
                <ThemedText numberOfLines={1} style={[styles.scaleLabel, { color: theme[b.tone] }]}>
                  {b.label}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Standar {answers.bmiStandard === 'who' ? 'WHO' : 'Asia Pasifik'}
        </ThemedText>
      </Card>

      {range && target != null ? (
        <Card style={styles.card}>
          <ThemedText type="smallBold" style={styles.label}>
            TARGET BERATMU
          </ThemedText>
          <View style={styles.figures}>
            <Figure caption="Sekarang" kg={profile.weightKg} color={theme.textMuted} faded />
            <Ionicons name="arrow-forward" size={24} color={theme.primary} />
            <Figure caption="Target" kg={target} color={theme.primary} />
          </View>
          <View style={styles.sliderHead}>
            <ThemedText type="small" themeColor="textSecondary">
              Geser untuk sesuaikan target
            </ThemedText>
            <ThemedText type="smallBold" themeColor="primary">
              {formatNumber(target)} kg
            </ThemedText>
          </View>
          <Slider
            value={target}
            min={range.min}
            max={range.max}
            step={0.5}
            label="Target berat"
            valueText={`${formatNumber(target)} kg`}
            onChange={(targetWeightKg) => setAnswers({ targetWeightKg })}
          />
          <View style={styles.ends}>
            <ThemedText type="small" themeColor="textSecondary">
              {formatNumber(range.min)} kg
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {formatNumber(range.max)} kg
            </ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            Rentang sehat untuk tinggi {formatNumber(profile.heightCm)} cm: {formatNumber(ideal.minKg)} sampai{' '}
            {formatNumber(ideal.maxKg)} kg.
          </ThemedText>
        </Card>
      ) : null}

      <Card>
        <ThemedText type="smallBold" style={styles.label}>
          TARGET MAKAN PER HARI
        </ThemedText>
        <ThemedText style={[styles.kcal, { color: theme.primary }]}>
          {calories.targetCalories.toLocaleString('id-ID')} kkal
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {weeks != null
            ? `Perkiraan ${weeks} minggu ke target, ${losing ? 'turun' : 'naik'} sekitar ${formatNumber(Math.round(kgPerWeek * 10) / 10)} kg per minggu.`
            : 'Dihitung dari tubuh, tujuan, dan hari latihanmu.'}
        </ThemedText>
      </Card>

      <Disclaimer text="Angka ini perkiraan, bukan saran medis." />
      <View style={styles.spacer} />
      <PillButton
        label={plan ? 'Lihat rencanaku' : 'Buat rencana mingguanku'}
        onPress={() => {
          // Target yang tampil di layar ikut disimpan, walau penggesernya tidak disentuh.
          if (target != null && answers.targetWeightKg !== target) setAnswers({ targetWeightKg: target });
          if (!plan) void generatePlan();
          router.push('/onboarding/rencana');
        }}
      />
    </Screen>
  );
}

function Figure({ caption, kg, color, faded }: { caption: string; kg: number; color: string; faded?: boolean }) {
  return (
    <View style={styles.figure}>
      <Ionicons name="man" size={72} color={color} style={faded ? styles.faded : undefined} />
      <ThemedText type="small" themeColor="textSecondary">
        {caption}
      </ThemedText>
      <ThemedText type="smallBold" style={!faded ? { color } : undefined}>
        {formatNumber(kg)} kg
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  label: { letterSpacing: 0.5 },
  bmiRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  big: { fontFamily: FontFamily.headingExtraBold, fontSize: 48, lineHeight: 54 },
  badge: { paddingHorizontal: Spacing.two, paddingVertical: 2, borderRadius: 999 },
  badgeText: { color: '#FFFFFF' },
  markerRow: { height: 10 },
  marker: { position: 'absolute', width: 8, height: 8, borderRadius: 4, marginLeft: -4, top: 0 },
  scale: { flexDirection: 'row', gap: 2 },
  segment: { flex: 1, gap: Spacing.one, alignItems: 'center' },
  bar: { alignSelf: 'stretch', height: 6, borderRadius: 3 },
  scaleLabel: { fontSize: 10, lineHeight: 13, fontFamily: FontFamily.bodySemiBold, textAlign: 'center' },
  figures: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  figure: { alignItems: 'center', gap: 2 },
  faded: { opacity: 0.45 },
  sliderHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -Spacing.two },
  kcal: { fontFamily: FontFamily.headingExtraBold, fontSize: 36, lineHeight: 42 },
  spacer: { flex: 1, minHeight: Spacing.two },
});
