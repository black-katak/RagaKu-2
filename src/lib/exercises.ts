/**
 * Penyesuaian latihan tanpa AI, supaya Sesuaikan selalu cepat dan bisa dipakai offline.
 *
 * Semua gerakan pengganti tidak butuh alat. `loads` sengaja dibuat luas: lebih baik satu
 * gerakan ikut terbuang daripada area yang sakit tetap terbebani.
 */
import type { PlanExercise } from './api';
import { totalMinutes, type BodyArea } from './model';

const LIBRARY: (Omit<PlanExercise, 'duration_min'> & { loads: BodyArea[] })[] = [
  { name: 'Jalan di tempat', type: 'kardio', intensity: 'ringan', loads: ['lutut', 'pinggul', 'pergelangan-kaki', 'punggung'] },
  { name: 'Squat tanpa beban', type: 'kekuatan', intensity: 'sedang', loads: ['lutut', 'pinggul', 'punggung', 'pergelangan-kaki'] },
  { name: 'Push-up di dinding', type: 'kekuatan', intensity: 'ringan', loads: ['bahu', 'pergelangan-tangan'] },
  { name: 'Glute bridge', type: 'kekuatan', intensity: 'sedang', loads: ['pinggul', 'punggung', 'leher', 'lutut'] },
  { name: 'Plank siku', type: 'kekuatan', intensity: 'sedang', loads: ['bahu', 'punggung', 'leher'] },
  { name: 'Dead bug', type: 'kekuatan', intensity: 'ringan', loads: ['bahu', 'pinggul', 'punggung'] },
  { name: 'Angkat tumit', type: 'kekuatan', intensity: 'ringan', loads: ['pergelangan-kaki', 'lutut'] },
  { name: 'Angkat kaki samping sambil berbaring', type: 'kekuatan', intensity: 'ringan', loads: ['pinggul', 'punggung'] },
  { name: 'Putar lengan sambil duduk', type: 'mobilitas', intensity: 'ringan', loads: ['bahu', 'leher'] },
  { name: 'Luruskan kaki sambil duduk', type: 'kekuatan', intensity: 'ringan', loads: ['lutut', 'pinggul'] },
  { name: 'Putar pergelangan kaki sambil duduk', type: 'mobilitas', intensity: 'ringan', loads: ['pergelangan-kaki'] },
  { name: 'Remas handuk', type: 'kekuatan', intensity: 'ringan', loads: ['pergelangan-tangan'] },
  { name: 'Latihan napas perut', type: 'pemulihan', intensity: 'ringan', loads: [] },
];

/** Kata kunci nama gerakan dari AI. Area dari semua pola yang cocok digabung. */
const KEYWORDS: [RegExp, BodyArea[]][] = [
  [/squat|lunge|step.?up|leg press|wall sit/, ['lutut', 'pinggul', 'punggung', 'pergelangan-kaki']],
  [/lari|jog|sprint|treadmill|jalan|walk|tangga/, ['lutut', 'pinggul', 'punggung', 'pergelangan-kaki']],
  [/lompat|jump|jack|skipping|burpee|hiit|high knee/, ['lutut', 'pinggul', 'punggung', 'pergelangan-kaki', 'bahu', 'pergelangan-tangan']],
  [/sepeda|cycling|bike/, ['lutut', 'pinggul', 'punggung', 'pergelangan-tangan']],
  [/renang|swim/, ['bahu', 'leher', 'punggung', 'lutut']],
  [/lutut|knee|kneeling/, ['lutut']],
  [/push.?up|press|\bdips?\b|\bfly/, ['bahu', 'pergelangan-tangan']],
  [/pull.?up|chin.?up|pulldown|\brow|dayung/, ['bahu', 'punggung', 'pergelangan-tangan', 'leher']],
  [/curl|tricep|bicep|lateral raise|shrug/, ['bahu', 'pergelangan-tangan', 'leher']],
  [/deadlift|hip thrust|good morning|swing/, ['punggung', 'pinggul', 'lutut', 'pergelangan-tangan', 'bahu']],
  [/plank|mountain climber/, ['bahu', 'punggung', 'pergelangan-tangan', 'leher', 'pinggul']],
  [/crunch|sit.?up|leg raise|russian twist/, ['leher', 'punggung', 'pinggul']],
  [/bird.?dog|superman/, ['punggung', 'bahu', 'pergelangan-tangan', 'lutut', 'leher']],
  [/bridge/, ['pinggul', 'punggung', 'leher', 'lutut']],
  [/calf|tumit|betis/, ['pergelangan-kaki', 'lutut']],
  [/badminton|basket|futsal/, ['lutut', 'pinggul', 'punggung', 'pergelangan-kaki', 'bahu', 'pergelangan-tangan']],
];

/** Area yang dibebani, atau `null` bila gerakannya tidak dikenali. */
function loadedAreas(name: string): BodyArea[] | null {
  const lower = name.toLowerCase();
  const own = LIBRARY.find((e) => e.name.toLowerCase() === lower);
  if (own) return own.loads;
  const hits = KEYWORDS.filter(([pattern]) => pattern.test(lower));
  return hits.length ? [...new Set(hits.flatMap(([, areas]) => areas))] : null;
}

function replacement(avoid: BodyArea[], used: string[], minutes: number): PlanExercise | null {
  const found = LIBRARY.find((e) => !used.includes(e.name) && !e.loads.some((a) => avoid.includes(a)));
  return found
    ? { name: found.name, type: found.type, intensity: found.intensity, duration_min: Math.min(minutes, 5) }
    : null;
}

/**
 * Ganti gerakan yang membebani area tertentu.
 * `strict` (sakit saat ini): gerakan yang tidak dikenali juga diganti.
 */
export function avoidAreas(exercises: PlanExercise[], areas: BodyArea[], strict: boolean): PlanExercise[] {
  if (areas.length === 0) return exercises;
  const isSafe = (e: PlanExercise) => {
    const loads = loadedAreas(e.name);
    return loads ? !loads.some((a) => areas.includes(a)) : !strict;
  };
  const used = exercises.filter(isSafe).map((e) => e.name);
  return exercises.flatMap((exercise) => {
    if (isSafe(exercise)) return [exercise];
    const next = replacement(areas, used, exercise.duration_min);
    if (!next) return [];
    used.push(next.name);
    return [next];
  });
}

/** Ganti satu gerakan. `null` bila tidak ada pengganti yang aman. */
export function swapExercise(exercises: PlanExercise[], index: number, avoid: BodyArea[]): PlanExercise[] | null {
  const next = replacement(avoid, exercises.map((e) => e.name), exercises[index].duration_min);
  return next && exercises.map((e, i) => (i === index ? next : e));
}

export function makeEasier(exercises: PlanExercise[]): PlanExercise[] {
  return exercises.map((e) => ({
    ...e,
    intensity: e.intensity === 'tinggi' ? 'sedang' : 'ringan',
    duration_min: Math.max(1, Math.round(e.duration_min * 0.75)),
  }));
}

/** Pendekkan sampai total menit tidak melebihi `minutes`. */
export function shorten(exercises: PlanExercise[], minutes: number): PlanExercise[] {
  if (totalMinutes(exercises) <= minutes) return exercises;
  const kept = exercises.slice(0, Math.max(1, Math.floor(minutes / 3)));
  const total = totalMinutes(kept);
  if (total <= minutes) return kept;
  const result = kept.map((e) => ({
    ...e,
    duration_min: Math.max(1, Math.floor((e.duration_min * minutes) / total)),
  }));
  while (totalMinutes(result) > minutes) {
    const longest = result.reduce((a, b) => (b.duration_min > a.duration_min ? b : a));
    longest.duration_min -= 1;
  }
  return result;
}
