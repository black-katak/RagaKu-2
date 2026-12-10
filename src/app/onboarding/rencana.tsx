import { Redirect, router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { ExerciseCard, MealCard, PlanJobStatus } from '@/components/plan-view';
import { PillButton } from '@/components/ui/pill-button';
import { Screen, TextLink } from '@/components/ui/screen';
import { buildProfile, screeningBlocked, todaysPlan } from '@/lib/model';
import { leaveSetup } from '@/lib/setup';

export default function RencanaPertamaScreen() {
  const { data, today, session, update, planJob, generatePlan } = useApp();
  const plan = todaysPlan(data, today);
  // stage 'done': layar ini sedang ditutup, jangan ikut mengarahkan.
  if (data.stage !== 'done' && (!buildProfile(data.answers) || screeningBlocked(data.answers.screening))) {
    return <Redirect href="/onboarding" />;
  }

  if (!plan) {
    return (
      <Screen title="Rencana pertamamu" backTo="/onboarding/hasil">
        <PlanJobStatus />
        {planJob.status === 'idle' ? (
          <PillButton label="Buat rencana mingguanku" onPress={() => void generatePlan()} />
        ) : null}
        <TextLink label="Buka Hari Ini" onPress={() => leaveSetup(update)} />
      </Screen>
    );
  }

  return (
    <Screen
      title="Rencana pertamamu"
      subtitle={plan.plan.summary}
      backTo="/onboarding/hasil"
      aside={<MealCard meals={plan.plan.meals} targetCalories={plan.targetCalories} />}>
      <PillButton label="Mulai latihan" onPress={() => leaveSetup(update, true)} />
      <PillButton
        label={session ? 'Nanti, buka Hari Ini' : 'Simpan rencanaku'}
        variant="outline"
        onPress={() => (session ? leaveSetup(update) : router.push('/registrasi'))}
      />
      <ExerciseCard title={`Latihan hari ini, ${plan.focus}`} exercises={plan.plan.exercises} />
    </Screen>
  );
}
