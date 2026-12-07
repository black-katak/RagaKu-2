import { router } from 'expo-router';
import { useState } from 'react';

import { AdjustSheet } from '@/components/adjust-sheet';
import { useApp } from '@/components/app-data';
import { Disclaimer } from '@/components/disclaimer';
import { MealSheet } from '@/components/meal-sheet';
import { ExerciseCard, MealCard, PlanJobStatus } from '@/components/plan-view';
import { UnderweightNotice } from '@/components/setup-forms';
import { ThemedText } from '@/components/themed-text';
import { TodayCard } from '@/components/today-card';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { Screen, TextLink } from '@/components/ui/screen';
import type { PlanExercise } from '@/lib/api';
import { addDays, formatDay } from '@/lib/dates';
import { avoidAreas } from '@/lib/exercises';
import { dayState, todaysPlan, unsafeWeightLoss, workoutMinutes } from '@/lib/model';
import { startSession } from '@/lib/setup';

const STRETCHES: PlanExercise[] = [
  { name: 'Putar lengan sambil duduk', type: 'mobilitas', duration_min: 2, intensity: 'ringan' },
  { name: 'Luruskan kaki sambil duduk', type: 'mobilitas', duration_min: 2, intensity: 'ringan' },
  { name: 'Latihan napas perut', type: 'pemulihan', duration_min: 3, intensity: 'ringan' },
];

export default function HariIniScreen() {
  const { data, today, update, setAnswers, planJob, generatePlan } = useApp();
  const [adjusting, setAdjusting] = useState(false);
  const [mealIndex, setMealIndex] = useState<number | null>(null);

  const state = dayState(data, today);
  const plan = todaysPlan(data, today);
  const workout = data.workouts.find((w) => w.date === today);
  const yesterday = data.workouts.find((w) => w.date === addDays(today, -1));
  const unsafe = unsafeWeightLoss(data.answers);
  const canGenerate = !plan && !unsafe && planJob.status === 'idle';

  if (state === 'pantau') return <PantauToday />;

  const openSession = () => {
    update(startSession);
    router.push('/sesi');
  };

  const meals = plan ? (
    <MealCard
      meals={plan.plan.meals}
      targetCalories={plan.targetCalories}
      eaten={plan.eaten}
      onToggle={(i) =>
        update((d) =>
          d.plan
            ? {
                ...d,
                plan: {
                  ...d.plan,
                  eaten: d.plan.eaten.includes(i) ? d.plan.eaten.filter((x) => x !== i) : [...d.plan.eaten, i],
                },
              }
            : d,
        )
      }
      onDetail={setMealIndex}
    />
  ) : null;

  return (
    <Screen
      tab
      title="Hari Ini"
      subtitle={formatDay(today)}
      aside={
        meals ? (
          <>
            {meals}
            <Disclaimer text="Rencana ini dibuat AI dan bersifat perkiraan, bukan saran medis." />
          </>
        ) : undefined
      }>
      {unsafe ? <UnderweightNotice onPick={(goal) => setAnswers({ goal, targetWeightKg: null })} /> : null}

      {state === 'empty' ? (
        <>
          {canGenerate ? (
            <PillButton label="Buat rencana hari ini" onPress={() => void generatePlan()} />
          ) : unsafe ? null : (
            <PlanJobStatus />
          )}
          {yesterday ? (
            <Card>
              <ThemedText type="smallBold">Kemarin</ThemedText>
              <ThemedText>
                Latihan selesai, {workoutMinutes(yesterday)} menit
                {yesterday.feedback ? `, terasa ${yesterday.feedback}` : ''}
              </ThemedText>
            </Card>
          ) : null}
        </>
      ) : null}

      {state === 'ready' && plan ? (
        <>
          <PillButton label="Mulai latihan" onPress={openSession} />
          {/* Rencana sedang diperbarui dari Profil; yang lama tetap bisa dipakai. */}
          <PlanJobStatus />
          <TodayCard />
          <ExerciseCard exercises={plan.plan.exercises} />
          <PillButton label="Sesuaikan" variant="outline" onPress={() => setAdjusting(true)} />
          <AdjustSheet visible={adjusting} plan={plan} onClose={() => setAdjusting(false)} />
        </>
      ) : null}

      {state === 'paused' && data.session ? (
        <>
          <PillButton label="Lanjutkan latihan" onPress={openSession} />
          {data.session.index < data.session.exercises.length ? (
            <ExerciseCard title="Sisa latihan" exercises={data.session.exercises.slice(data.session.index)} />
          ) : (
            <Notice title="Tinggal satu pertanyaan" message="Semua gerakan sudah lewat. Beri tahu rasanya supaya latihanmu tersimpan." />
          )}
        </>
      ) : null}

      {state === 'done' && workout ? (
        <>
          <Card>
            <ThemedText type="smallBold">Latihan hari ini selesai</ThemedText>
            <ThemedText type="subtitle">{workoutMinutes(workout)} menit</ThemedText>
            <ThemedText themeColor="textSecondary">
              {workout.exercises.filter((e) => !e.skipped).length} dari {workout.exercises.length} gerakan
              {workout.feedback ? `, terasa ${workout.feedback}` : ''}
            </ThemedText>
          </Card>
          <PillButton label="Lihat progres" onPress={() => router.navigate('/progress')} />
        </>
      ) : null}

      {state === 'rest' ? (
        <>
          <Card>
            <ThemedText type="subtitle">Istirahat</ThemedText>
            <ThemedText themeColor="textSecondary">
              Ototmu pulih hari ini. Peregangan ringan boleh, kalau terasa enak.
            </ThemedText>
          </Card>
          <ExerciseCard
            title="Peregangan ringan"
            exercises={avoidAreas(STRETCHES, [...data.answers.injuries, ...(plan?.painAreas ?? [])], true).filter((e) => e.type !== 'kekuatan' && e.type !== 'kardio')}
          />
          {canGenerate ? (
            <TextLink label="Buat menu makan hari ini" onPress={() => void generatePlan()} />
          ) : plan || unsafe ? null : (
            <PlanJobStatus />
          )}
          <TextLink
            label="Tetap mau latihan?"
            onPress={() => update((d) => ({ ...d, restOverride: today }))}
          />
        </>
      ) : null}

      {state === 'ready' || state === 'paused' ? null : <TodayCard />}
      {plan && mealIndex != null && plan.plan.meals[mealIndex] ? (
        <MealSheet key={mealIndex} plan={plan} index={mealIndex} onClose={() => setMealIndex(null)} />
      ) : null}
    </Screen>
  );
}

function PantauToday() {
  const { data, today } = useApp();
  return (
    <Screen tab title="Hari Ini" subtitle={formatDay(today)}>
      <Card>
        <ThemedText type="subtitle">Mode Pantau</ThemedText>
        <ThemedText themeColor="textSecondary">
          Dari jawaban kesehatanmu, RagaKu tidak membuat rencana latihan atau target kalori. Bicarakan dengan
          dokter atau tenaga kesehatan tentang aktivitas dan makan yang cocok untukmu.
        </ThemedText>
      </Card>
      {data.answers.screening?.hasEatingDisorderHistory ? (
        <PillButton label="Ngobrol dengan Coach" onPress={() => router.navigate('/coach')} />
      ) : (
        <PillButton label="Lihat progres" onPress={() => router.navigate('/progress')} />
      )}
      <TextLink label="Ubah jawaban kesehatan" onPress={() => router.push('/pengaturan/kesehatan')} />
    </Screen>
  );
}
