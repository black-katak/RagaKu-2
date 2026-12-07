import { router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { WorkoutFields } from '@/components/setup-forms';
import { OnboardingHeader } from '@/components/ui/onboarding-header';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { screeningBlocked } from '@/lib/model';
import { finishSetup, leaveSetup, setupStep } from '@/lib/setup';

export default function LatihanScreen() {
  const { data, update, setAnswers } = useApp();
  const step = setupStep(data.answers);

  const next = () => {
    // Langkah sebelumnya bisa kosong kalau halaman ini dibuka langsung dari URL.
    if (step !== 'selesai') {
      router.dismissTo(`/onboarding/${step}`);
      return;
    }
    update(finishSetup);
    if (screeningBlocked(data.answers.screening)) leaveSetup(update);
    else router.push('/onboarding/hasil');
  };

  return (
    <Screen>
      <OnboardingHeader step={4} totalSteps={4} title="Latihanmu" onBack={() => router.dismissTo('/onboarding/tubuh')} />
      <WorkoutFields answers={data.answers} onChange={setAnswers} />
      <PillButton
        label={screeningBlocked(data.answers.screening) ? 'Selesai' : 'Lihat hasilku'}
        disabled={step === 'latihan'}
        onPress={next}
      />
    </Screen>
  );
}
