import { router } from 'expo-router';

import { localDate } from './dates';
import { idealWeightRange } from './health';
import {
  AGE_RANGE,
  HEIGHT_RANGE,
  screeningBlocked,
  todaysPlan,
  unsafeWeightLoss,
  upsertByDate,
  WEIGHT_RANGE,
  type Answers,
  type AppData,
} from './model';

export type SetupStep = 'tujuan' | 'kesehatan' | 'tubuh' | 'latihan' | 'selesai';

export function inRange(value: number | null, range: { min: number; max: number }): value is number {
  return value != null && value >= range.min && value <= range.max;
}

export function bodyComplete(a: Answers): boolean {
  return !!a.sex && inRange(a.heightCm, HEIGHT_RANGE) && inRange(a.weightKg, WEIGHT_RANGE);
}

/** Langkah setup pertama yang belum terjawab. Riwayat gangguan makan melewati langkah 3 dan 4. */
export function setupStep(a: Answers): SetupStep {
  if (!a.goal || !inRange(a.age, AGE_RANGE)) return 'tujuan';
  if (!a.screening) return 'kesehatan';
  if (a.screening.hasEatingDisorderHistory) return 'selesai';
  if (!bodyComplete(a) || (!screeningBlocked(a.screening) && unsafeWeightLoss(a))) return 'tubuh';
  if (!a.place || a.daysPerWeek == null || a.minutes == null) return 'latihan';
  return 'selesai';
}

/** Rentang target berat yang sehat dan searah tujuan, atau `null` bila tidak relevan. */
export function targetWeightRange(a: Answers): { min: number; max: number } | null {
  if (a.heightCm == null || a.weightKg == null) return null;
  const { minKg, maxKg } = idealWeightRange(a.heightCm, a.bmiStandard);
  const range =
    a.goal === 'turun-berat'
      ? { min: minKg, max: Math.min(maxKg, a.weightKg) }
      : a.goal === 'naik-berat'
        ? { min: Math.max(minKg, a.weightKg), max: maxKg }
        : null;
  return range && range.max > range.min ? range : null;
}

/** Setup selesai: catat tanggal mulai dan berat awal. */
export function finishSetup(d: AppData): AppData {
  const today = localDate();
  const { weightKg, screening } = d.answers;
  const logWeight = weightKg != null && !screening?.hasEatingDisorderHistory;
  return {
    ...d,
    stage: 'ready',
    setupDate: d.setupDate ?? today,
    weights: logWeight ? upsertByDate(d.weights, { date: today, weightKg }) : d.weights,
  };
}

/** Keluar dari setup. Pindah layar dulu: guard menutup onboarding begitu stage 'done'. */
export function leaveSetup(update: (change: (d: AppData) => AppData) => void, startWorkout = false) {
  router.replace('/hari-ini');
  if (startWorkout) {
    update(startSession);
    router.push('/sesi');
  }
  update((d) => ({ ...d, stage: 'done' }));
}

/** Mulai sesi dari rencana hari ini. Sesi yang dijeda hari ini dilanjutkan. */
export function startSession(d: AppData): AppData {
  const today = localDate();
  const plan = todaysPlan(d, today);
  if (!plan || d.session?.date === today) return d;
  return { ...d, session: { date: today, exercises: plan.plan.exercises, index: 0, elapsed: 0, results: [] } };
}
