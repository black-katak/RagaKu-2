import { router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { HealthForm } from '@/components/health-form';
import { Notice } from '@/components/ui/notice';
import { OnboardingHeader } from '@/components/ui/onboarding-header';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { screeningBlocked } from '@/lib/model';
import { finishSetup, leaveSetup } from '@/lib/setup';

export default function KesehatanScreen() {
  const { data, update, setHealth } = useApp();
  const { screening, injuries } = data.answers;
  const skipBody = !!screening?.hasEatingDisorderHistory;

  const next = () => {
    if (!skipBody) {
      router.push('/onboarding/tubuh');
      return;
    }
    update(finishSetup);
    leaveSetup(update);
  };

  return (
    <Screen>
      <OnboardingHeader
        step={2}
        totalSteps={4}
        title="Ada kondisi kesehatan?"
        description="Jawabanmu menentukan apakah rencana aman dibuat."
        onBack={() => router.dismissTo('/onboarding/tujuan')}
      />
      <HealthForm
        screening={screening}
        injuries={injuries}
        onScreening={(value) => setHealth({ screening: value, injuries })}
        onInjuries={(value) => setHealth({ screening, injuries: value })}
      />
      {screeningBlocked(screening) ? (
        <Notice
          title="Kamu akan memakai Mode Pantau"
          message="Untuk kondisi ini RagaKu tidak membuat rencana latihan atau target kalori. Bicarakan dulu dengan tenaga kesehatan. Jawaban ini bisa diubah di Profil."
        />
      ) : null}
      <PillButton label={skipBody ? 'Selesai' : 'Lanjut'} disabled={!screening} onPress={next} />
    </Screen>
  );
}
