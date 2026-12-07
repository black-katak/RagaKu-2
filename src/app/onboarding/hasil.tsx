import { Redirect, router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { Disclaimer } from '@/components/disclaimer';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { NumberField } from '@/components/ui/number-field';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { bmiCategory, calculateBmi, calculateCalories } from '@/lib/health';
import { buildProfile, formatNumber, screeningBlocked, todaysPlan } from '@/lib/model';
import { inRange, setupStep, targetWeightRange } from '@/lib/setup';

export default function HasilScreen() {
  const { data, today, setAnswers, generatePlan } = useApp();
  const { answers } = data;
  const step = setupStep(answers);
  const profile = buildProfile(answers);
  if (step !== 'selesai') return <Redirect href={`/onboarding/${step}`} />;
  if (!profile || screeningBlocked(answers.screening)) return <Redirect href="/onboarding/kesehatan" />;

  const bmi = calculateBmi(profile.weightKg, profile.heightCm);
  const target = targetWeightRange(answers);
  const plan = todaysPlan(data, today);

  return (
    <Screen title="Hasilmu" backTo="/onboarding/latihan">
      <Card>
        <ThemedText type="small" themeColor="textSecondary">
          Indeks massa tubuh (BMI)
        </ThemedText>
        <ThemedText type="subtitle">{formatNumber(bmi)}</ThemedText>
        <ThemedText>{bmiCategory(bmi, answers.bmiStandard)} untuk standar Asia Pasifik</ThemedText>
      </Card>
      <Card>
        <ThemedText type="small" themeColor="textSecondary">
          Target makan per hari
        </ThemedText>
        <ThemedText type="subtitle">{calculateCalories(profile).targetCalories} kkal</ThemedText>
        <ThemedText>Dihitung dari tubuh, tujuan, dan hari latihanmu</ThemedText>
      </Card>
      {target ? (
        <NumberField
          label={`Target berat, opsional (${formatNumber(target.min)} sampai ${formatNumber(target.max)} kg)`}
          value={answers.targetWeightKg}
          {...target}
          decimal
          rangeMessage={`Pilih antara ${formatNumber(target.min)} dan ${formatNumber(target.max)} kg`}
          onChange={(value) => setAnswers({ targetWeightKg: inRange(value, target) ? value : null })}
        />
      ) : null}
      <Disclaimer text="Angka ini perkiraan, bukan saran medis." />
      <PillButton
        label={plan ? 'Lihat rencanaku' : 'Buat rencana pertamaku'}
        onPress={() => {
          if (!plan) void generatePlan();
          router.push('/onboarding/rencana');
        }}
      />
    </Screen>
  );
}
