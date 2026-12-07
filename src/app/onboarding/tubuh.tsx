import { router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { BodyFields, UnderweightNotice } from '@/components/setup-forms';
import { OnboardingHeader } from '@/components/ui/onboarding-header';
import { PillButton } from '@/components/ui/pill-button';
import { Screen } from '@/components/ui/screen';
import { screeningBlocked, unsafeWeightLoss } from '@/lib/model';
import { bodyComplete } from '@/lib/setup';

export default function TubuhScreen() {
  const { data, setAnswers } = useApp();
  const { answers } = data;
  const complete = bodyComplete(answers);
  const unsafe = complete && !screeningBlocked(answers.screening) && unsafeWeightLoss(answers);

  return (
    <Screen>
      <OnboardingHeader
        step={3}
        totalSteps={4}
        title="Data tubuhmu"
        onBack={() => router.dismissTo('/onboarding/kesehatan')}
      />
      <BodyFields answers={answers} onChange={setAnswers} />
      {unsafe ? <UnderweightNotice onPick={(goal) => setAnswers({ goal, targetWeightKg: null })} /> : null}
      <PillButton label="Lanjut" disabled={!complete || unsafe} onPress={() => router.push('/onboarding/latihan')} />
    </Screen>
  );
}
