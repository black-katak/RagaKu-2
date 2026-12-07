import { router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { GoalPicker } from '@/components/setup-forms';
import { Notice } from '@/components/ui/notice';
import { NumberField } from '@/components/ui/number-field';
import { OnboardingHeader } from '@/components/ui/onboarding-header';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { AGE_RANGE } from '@/lib/model';
import { inRange } from '@/lib/setup';

export default function TujuanScreen() {
  const { data, setAnswers } = useApp();
  const { answers } = data;
  // Satu angka ("1", "2") kemungkinan besar masih diketik.
  const outside = answers.age != null && answers.age >= 10 && !inRange(answers.age, AGE_RANGE);

  return (
    <Screen>
      <OnboardingHeader step={1} totalSteps={4} title="Apa tujuanmu?" onBack={() => router.dismissTo('/onboarding')} />
      <GoalPicker answers={answers} onChange={setAnswers} />
      <NumberField
        label="Umur (tahun)"
        value={answers.age}
        {...AGE_RANGE}
        onChange={(age) => setAnswers({ age })}
        rangeMessage="RagaKu untuk usia 18 sampai 80 tahun"
      />
      {outside ? (
        <Notice
          tone="warning"
          title="RagaKu belum cocok untuk usiamu"
          message="Perhitungan di aplikasi ini dibuat untuk usia 18 sampai 80 tahun. Untuk usiamu, bicarakan rencana olahraga dan makan dengan dokter atau tenaga kesehatan."
        />
      ) : null}
      <PillButton
        label="Lanjut"
        disabled={!answers.goal || !inRange(answers.age, AGE_RANGE)}
        onPress={() => router.push('/onboarding/kesehatan')}
      />
    </Screen>
  );
}
