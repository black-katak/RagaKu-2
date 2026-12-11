/**
 * Model data RagaKu. Seluruh data pengguna ada di satu objek `AppData`
 * (disimpan di perangkat, dan disalin ke akun bila pengguna masuk).
 */
import type { DailyPlan, PlanExercise, PlanMealSlot, ProgramWeek, ProposedProgram } from './api';
import { addDays, daysBetween } from './dates';
import { calculateBmi, calculateCalories, type ActivityLevel, type BmiStandard, type Gender, type Goal } from './health';

// --- Jawaban setup -------------------------------------------------------- //

export type MainGoal = 'turun-berat' | 'bentuk-otot' | 'naik-berat' | 'jaga-kebugaran';
export type Place = 'rumah-tanpa-alat' | 'rumah-dengan-alat' | 'gym';
export type BodyArea =
  | 'leher'
  | 'bahu'
  | 'punggung'
  | 'pergelangan-tangan'
  | 'pinggul'
  | 'lutut'
  | 'pergelangan-kaki';

export const GOAL_OPTIONS: { value: MainGoal; label: string; detail: string }[] = [
  { value: 'turun-berat', label: 'Turun berat badan', detail: 'Makan sedikit di bawah kebutuhan, tetap aktif' },
  { value: 'bentuk-otot', label: 'Bentuk otot', detail: 'Fokus latihan kekuatan dan protein' },
  { value: 'naik-berat', label: 'Naik berat badan', detail: 'Makan sedikit di atas kebutuhan' },
  { value: 'jaga-kebugaran', label: 'Jaga kebugaran', detail: 'Tetap bugar di berat sekarang' },
];

export const PLACE_OPTIONS: { value: Place; label: string }[] = [
  { value: 'rumah-tanpa-alat', label: 'Rumah, tanpa alat' },
  { value: 'rumah-dengan-alat', label: 'Rumah, dengan alat' },
  { value: 'gym', label: 'Gym' },
];

export const AREA_OPTIONS: { value: BodyArea; label: string }[] = [
  { value: 'leher', label: 'Leher' },
  { value: 'bahu', label: 'Bahu' },
  { value: 'punggung', label: 'Punggung' },
  { value: 'pergelangan-tangan', label: 'Pergelangan tangan' },
  { value: 'pinggul', label: 'Pinggul' },
  { value: 'lutut', label: 'Lutut' },
  { value: 'pergelangan-kaki', label: 'Pergelangan kaki' },
];

export const EQUIPMENT_OPTIONS = ['Dumbbell', 'Resistance band', 'Pull-up bar', 'Kettlebell', 'Matras', 'Barbell', 'Bench'];
export const SPORT_OPTIONS = ['Renang', 'Lari', 'Sepeda', 'Badminton', 'Basket', 'Futsal', 'Yoga', 'Pilates', 'HIIT', 'Calisthenics'];
export const MINUTE_OPTIONS = [15, 30, 45, 60];

export interface HealthScreening {
  isPregnant: boolean;
  hasChronicIllness: boolean;
  hasEatingDisorderHistory: boolean;
  /** Pertanyaan keamanan jantung sebelum olahraga. Data lama belum punya jawaban ini. */
  chestPain?: boolean;
  nearFainting?: boolean;
  heartProblem?: boolean;
  heartMedication?: boolean;
}

/** Ada tanda bahaya jantung: olahraga perlu izin dokter dulu. */
export function heartWarning(s: HealthScreening | null): boolean {
  return !!s && !!(s.chestPain || s.nearFainting || s.heartProblem || s.heartMedication);
}

/** `null` berarti belum dijawab. Tidak ada angka tubuh yang diisi otomatis. */
export interface Answers {
  goal: MainGoal | null;
  age: number | null;
  screening: HealthScreening | null;
  injuries: BodyArea[];
  sex: Gender | null;
  heightCm: number | null;
  weightKg: number | null;
  place: Place | null;
  daysPerWeek: number | null;
  minutes: number | null;
  // Ditanyakan belakangan, di layar hasil atau Profil.
  targetWeightKg: number | null;
  equipment: string[];
  sports: string[];
  dietNotes: string;
  /** Hal yang Coach ingat; hanya terisi setelah pengguna menekan Terapkan. */
  coachNote: string;
  bmiStandard: BmiStandard;
}

export const EMPTY_ANSWERS: Answers = {
  goal: null,
  age: null,
  screening: null,
  injuries: [],
  sex: null,
  heightCm: null,
  weightKg: null,
  place: null,
  daysPerWeek: null,
  minutes: null,
  targetWeightKg: null,
  equipment: [],
  sports: [],
  dietNotes: '',
  coachNote: '',
  bmiStandard: 'asia_pacific',
};

export const AGE_RANGE = { min: 18, max: 80 };
export const HEIGHT_RANGE = { min: 120, max: 220 };
export const WEIGHT_RANGE = { min: 30, max: 250 };

/** Mode Pantau: tidak ada rencana latihan atau target kalori. */
export function screeningBlocked(s: HealthScreening | null): boolean {
  return !!s && (s.isPregnant || s.hasChronicIllness || s.hasEatingDisorderHistory || heartWarning(s));
}

/** Profil lengkap yang dibutuhkan rumus dan backend. */
export interface Profile {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  dietNotes: string;
  bmiStandard: BmiStandard;
}

/** Frekuensi latihan dipakai sebagai perkiraan tingkat aktivitas untuk rumus kalori. */
function activityFromDays(days: number): ActivityLevel {
  if (days <= 1) return 'sedentary';
  if (days <= 3) return 'light';
  if (days <= 5) return 'active';
  return 'very_active';
}

/** `null` bila ada data wajib yang belum diisi. */
export function buildProfile(a: Answers): Profile | null {
  if (!a.goal || a.age == null || !a.sex || a.heightCm == null || a.weightKg == null) return null;
  if (!a.place || a.daysPerWeek == null || a.minutes == null) return null;
  const goal: Goal =
    a.goal === 'turun-berat' ? 'lose' : a.goal === 'jaga-kebugaran' ? 'maintain' : 'gain';
  return {
    age: a.age,
    gender: a.sex,
    heightCm: a.heightCm,
    weightKg: a.weightKg,
    activityLevel: activityFromDays(a.daysPerWeek),
    goal,
    dietNotes: a.dietNotes,
    bmiStandard: a.bmiStandard,
  };
}

/** Berat kurang tetapi ingin turun berat: target itu tidak ditawarkan. */
export function unsafeWeightLoss(a: Answers): boolean {
  return (
    a.goal === 'turun-berat' &&
    a.heightCm != null &&
    a.weightKg != null &&
    calculateBmi(a.weightKg, a.heightCm) < 18.5
  );
}

/** Sidik jari jawaban kesehatan. Rencana hanya berlaku selama nilainya sama. */
export function healthKey(a: Answers): string {
  const s = a.screening;
  return JSON.stringify([
    s?.isPregnant ?? null,
    s?.hasChronicIllness ?? null,
    s?.hasEatingDisorderHistory ?? null,
    heartWarning(s),
    [...a.injuries].sort(),
  ]);
}

// --- Catatan harian -------------------------------------------------------- //

export interface MeasurementRecord {
  date: string;
  waistCm?: number | null;
  hipCm?: number | null;
  armLengthCm?: number | null;
  shoulderWidthCm?: number | null;
  chestCm?: number | null;
  /** Opsional. Tanpa ini lemak tubuh tidak ditampilkan. */
  neckCm?: number | null;
  source?: 'photo' | 'manual';
}

export interface WeightEntry {
  date: string;
  weightKg: number;
}

export type Feedback = 'ringan' | 'pas' | 'berat';

export interface WorkoutRecord {
  id: string;
  date: string;
  exercises: { name: string; seconds: number; skipped: boolean }[];
  feedback: Feedback | null;
}

/** Satu hari di rencana mingguan. Tanpa gerakan berarti hari istirahat. */
export interface WeekDay {
  date: string;
  /** Mis. "Tubuh atas", "Kaki", "Istirahat". */
  focus: string;
  exercises: PlanExercise[];
  meals: PlanMealSlot[];
  /** Indeks gerakan yang sudah dicentang. */
  done: number[];
  /** Indeks slot makan yang sudah dimakan. */
  eaten: number[];
  /** Area yang dilaporkan sakit hari itu, di luar cedera di profil. */
  painAreas: BodyArea[];
}

/** Rencana 7 hari, mulai hari rencana dibuat. */
export interface StoredWeek {
  start: string;
  healthKey: string;
  targetCalories: number;
  proteinG: number;
  summary: string;
  days: WeekDay[];
}

/** Satu hari dari rencana mingguan, dalam bentuk yang dipakai layar latihan, Coach, dan menu. */
export interface StoredPlan {
  date: string;
  healthKey: string;
  targetCalories: number;
  proteinG: number;
  focus: string;
  plan: DailyPlan;
  done: number[];
  eaten: number[];
  painAreas: BodyArea[];
}

export interface ActiveSession {
  date: string;
  exercises: PlanExercise[];
  index: number;
  /** Detik yang sudah berjalan pada gerakan sekarang. */
  elapsed: number;
  results: WorkoutRecord['exercises'];
}

/** Program 1 minggu atau 1 bulan dari Coach. `day` di tiap minggu dihitung dari `start`. */
export interface StoredProgram {
  start: string;
  healthKey: string;
  summary: string;
  weeks: ProgramWeek[];
}

export interface PlanProposal {
  plan: DailyPlan | null;
  note: string | null;
  program?: ProposedProgram | null;
  date: string;
  healthKey: string;
  status: 'open' | 'applied';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  proposal?: PlanProposal;
}

export interface Reminder {
  /** 1 = Minggu ... 7 = Sabtu (format expo-notifications). */
  weekdays: number[];
  hour: number;
}

export interface AppData {
  version: 1;
  /** new: setup belum selesai. ready: setup selesai, rencana pertama belum dilewati. */
  stage: 'new' | 'ready' | 'done';
  setupDate: string | null;
  answers: Answers;
  week: StoredWeek | null;
  program: StoredProgram | null;
  session: ActiveSession | null;
  workouts: WorkoutRecord[];
  weights: WeightEntry[];
  measurements: MeasurementRecord[];
  chat: ChatMessage[];
  /** Khusus perangkat ini, tidak ikut disalin ke akun. */
  reminder: Reminder | null;
  reminderOffered: boolean;
  accountOffered: boolean;
  lastOpen: string | null;
  /** Tanggal pengguna kembali setelah 3 hari atau lebih. */
  comebackDate: string | null;
  weeklySeen: string | null;
  remeasureSeen: string | null;
}

export const EMPTY_DATA: AppData = {
  version: 1,
  stage: 'new',
  setupDate: null,
  answers: EMPTY_ANSWERS,
  week: null,
  program: null,
  session: null,
  workouts: [],
  weights: [],
  measurements: [],
  chat: [],
  reminder: null,
  reminderOffered: false,
  accountOffered: false,
  lastOpen: null,
  comebackDate: null,
  weeklySeen: null,
  remeasureSeen: null,
};

/** Simpan catatan bertanggal, menimpa catatan di tanggal yang sama. */
export function upsertByDate<T extends { date: string }>(list: T[], item: T): T[] {
  return [...list.filter((x) => x.date !== item.date), item].sort((a, b) => a.date.localeCompare(b.date));
}

// --- Keadaan hari ini ------------------------------------------------------ //

/** Rencana mingguan yang berlaku hari ini: mencakup hari ini dan jawaban kesehatannya masih sama. */
export function currentWeek(d: AppData, today: string): StoredWeek | null {
  const w = d.week;
  if (!w || screeningBlocked(d.answers.screening) || w.healthKey !== healthKey(d.answers)) return null;
  return w.days.some((day) => day.date === today) ? w : null;
}

/** Rencana satu hari dari minggu yang berlaku. */
export function dayPlan(d: AppData, today: string, date: string): StoredPlan | null {
  const w = currentWeek(d, today);
  const day = w?.days.find((x) => x.date === date);
  if (!w || !day) return null;
  return {
    date,
    healthKey: w.healthKey,
    targetCalories: w.targetCalories,
    proteinG: w.proteinG,
    focus: day.focus,
    plan: { summary: w.summary, exercises: day.exercises, meals: day.meals, tips: [] },
    done: day.done,
    eaten: day.eaten,
    painAreas: day.painAreas,
  };
}

/** Rencana hari lain tidak pernah dianggap rencana hari ini. */
export function todaysPlan(d: AppData, today: string): StoredPlan | null {
  return dayPlan(d, today, today);
}

/** Ubah satu hari di rencana mingguan lewat bentuk `StoredPlan`-nya. */
export function patchDay(d: AppData, date: string, change: (p: StoredPlan) => StoredPlan): AppData {
  const w = d.week;
  const day = w?.days.find((x) => x.date === date);
  if (!w || !day) return d;
  const before: StoredPlan = {
    date,
    healthKey: w.healthKey,
    targetCalories: w.targetCalories,
    proteinG: w.proteinG,
    focus: day.focus,
    plan: { summary: w.summary, exercises: day.exercises, meals: day.meals, tips: [] },
    done: day.done,
    eaten: day.eaten,
    painAreas: day.painAreas,
  };
  const p = change(before);
  if (p === before) return d;
  const next: WeekDay = {
    ...day,
    exercises: p.plan.exercises,
    meals: p.plan.meals,
    done: p.done,
    eaten: p.eaten,
    painAreas: p.painAreas,
  };
  return { ...d, week: { ...w, days: w.days.map((x) => (x.date === date ? next : x)) } };
}

/** Latihan dari program Coach untuk satu tanggal. 'rest' bila masih dalam program tanpa latihan, null bila di luar program. */
export function programDay(d: AppData, date: string): { focus: string; exercises: PlanExercise[] } | 'rest' | null {
  const p = d.program;
  if (!p || screeningBlocked(d.answers.screening) || p.healthKey !== healthKey(d.answers)) return null;
  const offset = daysBetween(p.start, date);
  if (offset < 0) return null;
  const week = p.weeks.find((w) => w.week === Math.floor(offset / 7) + 1);
  if (!week) return null;
  return week.days.find((x) => x.day === offset % 7) ?? 'rest';
}

/** Mis. "Program minggu 2 dari 4". */
export function programWeekLabel(d: AppData, date: string): string | null {
  if (!d.program || !programDay(d, date)) return null;
  return `Program minggu ${Math.floor(daysBetween(d.program.start, date) / 7) + 1} dari ${d.program.weeks.length}`;
}

/** "Rp12.000" */
export function formatRupiah(n: number): string {
  return `Rp${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/** Total harga menu dan berapa item yang punya harga. */
export function priceTotal(meals: PlanMealSlot[]): { total: number; priced: number; items: number } {
  let total = 0;
  let priced = 0;
  let items = 0;
  for (const meal of meals) {
    for (const item of meal.items) {
      items += 1;
      if (typeof item.price_idr === 'number') {
        priced += 1;
        total += item.price_idr;
      }
    }
  }
  return { total, priced, items };
}

/** "± Rp12.000" bila semua item berharga, "Sebagian harga belum ada" bila sebagian, null bila tidak ada harga. */
export function priceLine(meals: PlanMealSlot[]): string | null {
  const { total, priced, items } = priceTotal(meals);
  if (priced === 0) return null;
  return priced === items ? `± ${formatRupiah(total)}` : 'Sebagian harga belum ada';
}

/** Rencana lama yang masih aman dipakai lagi: jawaban kesehatan sama dan target kalori masih cocok. */
export function reusableWeek(d: AppData, today: string): StoredWeek | null {
  const profile = buildProfile(d.answers);
  const w = d.week;
  if (!w || currentWeek(d, today) || w.healthKey !== healthKey(d.answers)) return null;
  if (!profile || screeningBlocked(d.answers.screening) || unsafeWeightLoss(d.answers)) return null;
  const target = calculateCalories(profile).targetCalories;
  return Math.abs(w.targetCalories - target) <= target * 0.15 ? w : null;
}

/** Salin rencana lama ke 7 hari mulai `today`, dengan centang dikosongkan. */
export function restartWeek(w: StoredWeek, today: string): StoredWeek {
  return {
    ...w,
    start: today,
    days: w.days.map((day, i) => ({ ...day, date: addDays(today, i), done: [], eaten: [], painAreas: [] })),
  };
}

/** Jumlah yang sudah dicentang dari yang direncanakan: gerakan di hari latihan, makan di hari istirahat. */
export function dayProgress(day: WeekDay): { done: number; total: number } {
  return day.exercises.length > 0
    ? { done: day.done.length, total: day.exercises.length }
    : { done: day.eaten.length, total: day.meals.length };
}

/** Jumlah hari latihan pada minggu yang mulai di `monday`. */
export function workoutDaysInWeek(d: AppData, monday: string): number {
  const end = addDays(monday, 7);
  return new Set(d.workouts.filter((w) => w.date >= monday && w.date < end).map((w) => w.date)).size;
}

export type DayState = 'pantau' | 'paused' | 'done' | 'rest' | 'ready' | 'empty';

export function dayState(d: AppData, today: string): DayState {
  if (screeningBlocked(d.answers.screening)) return 'pantau';
  if (d.session?.date === today) return 'paused';
  if (d.workouts.some((w) => w.date === today)) return 'done';
  const plan = todaysPlan(d, today);
  if (!plan) return 'empty';
  return plan.plan.exercises.length > 0 ? 'ready' : 'rest';
}

export function totalMinutes(exercises: PlanExercise[]): number {
  return exercises.reduce((sum, e) => sum + e.duration_min, 0);
}

export function workoutMinutes(w: WorkoutRecord): number {
  return Math.max(1, Math.round(w.exercises.reduce((sum, e) => sum + e.seconds, 0) / 60));
}

/** Angka dengan koma desimal, paling banyak satu angka di belakang koma. */
export function formatNumber(value: number): string {
  return String(Math.round(value * 10) / 10).replace('.', ',');
}
