import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { BmiCard, TargetWeightCard } from '@/components/bmi-view';
import { Disclaimer } from '@/components/disclaimer';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { calculateBmi, calculateCalories } from '@/lib/health';
import { buildProfile, screeningBlocked, todaysPlan } from '@/lib/model';
import { inRange, setupStep, targetWeightRange } from '@/lib/setup';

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

  const calories = calculateCalories(profile);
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
      <BmiCard bmi={bmi} target={target != null ? calculateBmi(target, profile.heightCm) : null} standard={answers.bmiStandard} />

      {range && target != null ? (
        <TargetWeightCard
          weightKg={profile.weightKg}
          heightCm={profile.heightCm}
          standard={answers.bmiStandard}
          target={target}
          range={range}
          onChange={(targetWeightKg) => setAnswers({ targetWeightKg })}
        />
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
            ? `Perkiraan ${weeks} minggu ke target, ${losing ? 'turun' : 'naik'} sekitar ${kgPerWeek.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg per minggu.`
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

const styles = StyleSheet.create({
  label: { letterSpacing: 0.5 },
  kcal: { fontFamily: FontFamily.headingExtraBold, fontSize: 36, lineHeight: 42 },
  spacer: { flex: 1, minHeight: Spacing.two },
});
