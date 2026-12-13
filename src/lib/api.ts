/**
 * RagaKu backend API client.
 *
 * Base URL comes from EXPO_PUBLIC_API_URL (set in app config / env). The
 * OpenRouter key is NEVER present in the app — the backend holds it
 * (PRD section 7). This client only talks to our own FastAPI backend.
 */
import Constants from 'expo-constants';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import type { ActivityLevel, Gender, Goal } from './health';
import { deviceId, idToken } from './identity';
import { buildProfile, heartWarning, type Answers, type HealthScreening, type MeasurementRecord, type Profile } from './model';

/**
 * Saat development di perangkat fisik, Expo Go memuat bundle dari komputer ini, jadi
 * alamat Metro-nya sudah diketahui (mis. "192.168.1.10:8081"). metro.config.js meneruskan
 * `/ragaku-api/*` dari Metro ke backend di komputer yang sama, sehingga HP cukup menjangkau
 * port Metro (yang sudah terbuka) dan firewall tidak perlu diubah. Tidak dipakai kalau
 * alamatnya localhost/loopback (emulator) atau bukan IP LAN (mode tunnel).
 */
function devServerProxyUrl(): string | null {
  // Proxy ini hanya ada selama dev server (Metro) berjalan; build rilis tidak punya hostUri.
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];
  if (!hostUri || !host || !/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('127.')) {
    return null;
  }
  return `http://${hostUri}/ragaku-api`;
}

/**
 * Resolusi base URL backend.
 * Prioritas: EXPO_PUBLIC_API_URL (jika di-set) > proxy lewat Metro di komputer yang
 * menjalankan Expo (perangkat fisik, otomatis) > default per-platform.
 *
 * Default:
 * - Android emulator: 10.0.2.2 adalah alias ke localhost komputer host.
 * - Web / iOS simulator: localhost (mesin yang sama).
 *
 * Kalau backend berjalan di komputer lain, set EXPO_PUBLIC_API_URL,
 * mis. EXPO_PUBLIC_API_URL=http://192.168.1.10:8000
 */
function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv;
  if (Platform.OS !== 'web') {
    const viaMetro = devServerProxyUrl();
    if (viaMetro) return viaMetro;
  }
  if (Platform.OS === 'android') return 'http://10.0.2.2:8000';
  return 'http://localhost:8000';
}

export const API_BASE_URL = resolveBaseUrl();

// The server gives each Gemini model 20 seconds and tries two, so a real answer or a clean
// "busy" error arrives well within this. It only stops the UI from spinning forever.
const PHOTO_TIMEOUT_MS = 60_000;
// Rencana bisa memakai dua percobaan OpenRouter lalu Gemini di server.
const JSON_TIMEOUT_MS = 200_000;

/** Server memakai ini untuk batas harian tamu dan akun. */
async function identityHeaders(): Promise<Record<string, string>> {
  const [device, token] = await Promise.all([deviceId(), idToken()]);
  return { 'X-Device-Id': device, ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

// --- wire types (snake_case to match the FastAPI contract) ----------------
interface WireProfile {
  age: number;
  gender: Gender;
  height_cm: number;
  weight_kg: number;
  activity_level: ActivityLevel;
  goal: Goal;
  diet_notes?: string | null;
}

/** Clamp n to [min, max]; return fallback if n is not a finite number. */
function clampNum(n: number | undefined | null, min: number, max: number, fallback: number): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function toWireProfile(p: Profile): WireProfile {
  return {
    age: clampNum(p.age, 18, 80, 27),
    gender: p.gender,
    height_cm: clampNum(p.heightCm, 120, 220, 170),
    weight_kg: clampNum(p.weightKg, 30, 250, 70),
    activity_level: p.activityLevel,
    goal: p.goal,
    diet_notes: p.dietNotes ? p.dietNotes.slice(0, 200) : null,
  };
}

export interface PlanExercise {
  name: string;
  type: string;
  duration_min: number;
  intensity: 'ringan' | 'sedang' | 'tinggi';
  /** Hanya untuk gerakan kekuatan, mis. 3 x 12. */
  sets?: number | null;
  reps?: number | null;
}

export interface PlanMealItem {
  name: string;
  calories: number;
  protein_g: number;
  /** Perkiraan harga rata-rata nasional. Menu lama tidak punya. */
  price_idr?: number | null;
}

export interface PlanMealSlot {
  slot: string;
  items: PlanMealItem[];
}

export interface DailyPlan {
  summary: string;
  exercises: PlanExercise[];
  meals: PlanMealSlot[];
  tips: string[];
}

export interface ProgramWeek {
  week: number;
  focus: string;
  days: { day: number; focus: string; exercises: PlanExercise[] }[];
}

export interface ProposedProgram {
  summary: string;
  weeks: ProgramWeek[];
}

export interface PlanResponse {
  date: string;
  target_calories: number;
  protein_g: number;
  plan: DailyPlan;
  cached: boolean;
}

export interface WeekPlanDay {
  day: number;
  rest: boolean;
  focus: string;
  exercises: PlanExercise[];
  meals: PlanMealSlot[];
}

export interface WeekPlanResponse {
  target_calories: number;
  protein_g: number;
  plan: { summary: string; days: WeekPlanDay[] };
  cached: boolean;
}

export interface MeasurementResponse {
  waist_cm: number | null;
  hip_cm: number | null;
  arm_length_cm: number | null;
  shoulder_width_cm: number | null;
  chest_cm: number | null;
  confidence: 'low' | 'medium' | 'high';
  warnings: string[];
  note: string;
}

export interface BodyEstimateResponse {
  height_cm: number;
  weight_kg: number;
  confidence: 'low' | 'medium' | 'high';
  warnings: string[];
}

export interface ProgressEstimateResponse {
  body: BodyEstimateResponse;
  measurements: MeasurementResponse;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/**
 * A failed `fetch` covers several different problems (server unreachable, blocked
 * cleartext traffic, an unreadable photo file, ...). Keep the underlying reason
 * (e.g. "Network request failed") in the message so it can be diagnosed on a device.
 */
function connectionError(cause: unknown): ApiError {
  const reason = cause instanceof Error && cause.message ? ` Penyebab: ${cause.message}.` : '';
  return new ApiError(`Tidak dapat terhubung ke server (${API_BASE_URL}).${reason}`, 0);
}

/** FastAPI `detail` is a string for our own errors but a list of {msg} for 422 validation errors. */
function readDetail(data: unknown, fallback: string): string {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === 'string' && detail) return detail;
  if (Array.isArray(detail)) {
    const msgs = detail
      .map((item) => (item as { msg?: unknown } | null)?.msg)
      .filter((m): m is string => typeof m === 'string' && m.length > 0);
    if (msgs.length > 0) return msgs.join('; ');
  }
  return fallback;
}

/** Picks the MIME type from the photo's extension; the backend only accepts JPEG, PNG or WebP. */
function photoMime(uri: string): { type: string; ext: string } {
  const clean = uri.split('?')[0].toLowerCase();
  if (clean.endsWith('.png')) return { type: 'image/png', ext: '.png' };
  if (clean.endsWith('.webp')) return { type: 'image/webp', ext: '.webp' };
  return { type: 'image/jpeg', ext: '.jpg' };
}

/**
 * Attach the photo as the `photo` form field.
 *
 * Web: the browser only understands real Blobs, so a `{ uri, ... }` descriptor
 * would be sent as the text "[object Object]" and the server would reject it (422).
 *
 * Native: since SDK 52 the global `fetch` on Android/iOS is `expo/fetch`, which does
 * NOT support React Native's `{ uri, name, type }` file descriptor ("Unsupported
 * FormDataPart implementation"). It needs a Blob-like part that exposes `bytes()`;
 * expo-file-system's `File` provides that (see the Expo docs for `expo/fetch`).
 * The part is wrapped so that the filename and MIME type are always set explicitly.
 */
async function appendPhoto(form: FormData, photoUri: string): Promise<void> {
  if (Platform.OS === 'web') {
    let blob: Blob;
    try {
      blob = await (await fetch(photoUri)).blob();
    } catch {
      throw new ApiError('Foto tidak dapat dibaca. Coba ambil atau pilih foto lagi.', 400);
    }
    form.append('photo', blob, 'photo.jpg');
    return;
  }
  const { type, ext } = photoMime(photoUri);
  const file = new File(photoUri);
  form.append('photo', {
    name: `photo${ext}`,
    type,
    bytes: () => file.bytes(),
  } as unknown as Blob);
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let payload: string;
  try {
    payload = JSON.stringify(body);
  } catch (e) {
    // A circular structure here means a non-serializable value (e.g. a press
    // event) leaked into the request body — a bug, not a network failure.
    throw new ApiError(
      `Gagal menyiapkan permintaan: ${(e as Error).message}`,
      0,
      'serialize_failed',
    );
  }
  const headers = await identityHeaders();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), JSON_TIMEOUT_MS);
  let resp: Response;
  try {
    resp = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: payload,
      signal: controller.signal,
    });
  } catch (e) {
    if (controller.signal.aborted) throw new ApiError('Server terlalu lama menjawab.', 504);
    throw connectionError(e);
  } finally {
    clearTimeout(timer);
  }
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new ApiError(
      readDetail(data, 'Permintaan gagal.'),
      resp.status,
      (data as { error?: string }).error,
    );
  }
  return data as T;
}

/** POST a multipart form with a photo, giving up after `PHOTO_TIMEOUT_MS`. */
async function postPhoto<T>(path: string, form: FormData, failureMessage: string): Promise<T> {
  const headers = await identityHeaders();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PHOTO_TIMEOUT_MS);
  let resp: Response;
  try {
    resp = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: form,
      signal: controller.signal,
    });
  } catch (e) {
    // Browsers throw an AbortError, but `expo/fetch` on Android/iOS throws a plain
    // FetchError ("Fetch request has been canceled"). Our own timer is the only thing
    // that aborts this request, so the signal state is the reliable check.
    if (controller.signal.aborted) {
      // The server answers within ~40 s even when Gemini is busy (it replies 503), so 60 s of
      // silence almost always means the request never got through (wrong Wi-Fi, firewall).
      throw new ApiError(
        `Server tidak menjawab dalam ${PHOTO_TIMEOUT_MS / 1000} detik (${API_BASE_URL}). ` +
          'Pastikan HP dan PC di Wi-Fi yang sama dan firewall tidak memblokir port 8000, lalu coba lagi.',
        504,
      );
    }
    throw connectionError(e);
  } finally {
    clearTimeout(timer);
  }
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new ApiError(
      readDetail(data, failureMessage),
      resp.status,
      (data as { error?: string }).error,
    );
  }
  return data as T;
}

function wireScreening(s: HealthScreening | null) {
  return {
    is_pregnant: s?.isPregnant ?? false,
    has_chronic_illness: s?.hasChronicIllness ?? false,
    has_eating_disorder_history: s?.hasEatingDisorderHistory ?? false,
    has_heart_warning: heartWarning(s),
  };
}

function wireEquipment(a: Answers): string[] {
  if (a.place === 'gym') return ['gym lengkap'];
  if (a.place === 'rumah-dengan-alat') {
    return ['berat badan sendiri', ...(a.equipment.length ? a.equipment : ['alat rumahan sederhana'])];
  }
  return ['berat badan sendiri, tanpa alat'];
}

function wirePreferences(a: Answers) {
  return {
    target_weight_kg: a.targetWeightKg,
    fitness_goals: a.goal ? [a.goal] : [],
    injuries: a.injuries,
    equipment: wireEquipment(a),
    preferred_activities: a.sports,
    days_per_week: a.daysPerWeek,
    session_duration_min: a.minutes,
    gym_membership: a.place === 'gym',
  };
}

function wireMeasurements(m: MeasurementRecord | null, p: Profile) {
  if (!m) return null;
  const ratio = (top?: number | null, bottom?: number | null) =>
    top && bottom ? Math.round((top / bottom) * 1000) / 1000 : null;
  return {
    waist_cm: m.waistCm ?? null,
    hip_cm: m.hipCm ?? null,
    chest_cm: m.chestCm ?? null,
    shoulder_width_cm: m.shoulderWidthCm ?? null,
    arm_length_cm: m.armLengthCm ?? null,
    neck_cm: m.neckCm ?? null,
    whtr: ratio(m.waistCm, p.heightCm),
    whr: ratio(m.waistCm, m.hipCm),
    source: m.source ?? 'photo',
  };
}

export interface ChatResponse {
  reply: string;
  note?: string | null;
  /** Terisi hanya bila pengguna meminta perubahan. Belum berlaku sampai Terapkan. */
  proposed_plan?: DailyPlan | null;
  /** Program 1 minggu atau 1 bulan. Belum berlaku sampai Terapkan. */
  proposed_program?: ProposedProgram | null;
}

export const api = {
  async chat(payload: {
    message: string;
    history: { role: 'user' | 'assistant'; content: string }[];
    answers: Answers;
    plan: DailyPlan | null;
  }): Promise<ChatResponse> {
    const { answers } = payload;
    const profile = buildProfile(answers);
    return postJson<ChatResponse>('/api/v1/chat', {
      message: payload.message,
      history: payload.history,
      screening: wireScreening(answers.screening),
      profile: profile ? toWireProfile(profile) : null,
      fitness_preferences: wirePreferences(answers),
      current_note: answers.coachNote || null,
      current_plan: payload.plan,
    });
  },

  /** Rencana 7 hari mulai hari ini. Hari latihannya mengikuti `daysPerWeek`. */
  async weekPlan(
    answers: Answers,
    profile: Profile,
    options: { measurement: MeasurementRecord | null; minutes: number; preferences: string | null },
  ): Promise<WeekPlanResponse> {
    return postJson<WeekPlanResponse>('/api/v1/week-plan', {
      profile: toWireProfile(profile),
      screening: wireScreening(answers.screening),
      measurements: wireMeasurements(options.measurement, profile),
      fitness_preferences: { ...wirePreferences(answers), session_duration_min: options.minutes },
      chat_note: answers.coachNote || null,
      preferences: options.preferences,
    });
  },

  async measure(photoUri: string, heightCm: number, gender: Gender): Promise<MeasurementResponse> {
    const form = new FormData();
    form.append('height_cm', String(heightCm));
    form.append('gender', gender);
    await appendPhoto(form, photoUri);
    return postPhoto<MeasurementResponse>('/api/v1/measure', form, 'Pengukuran gagal.');
  },

  async estimateProgress(photoUri: string, gender: Gender): Promise<ProgressEstimateResponse> {
    const form = new FormData();
    form.append('gender', gender);
    await appendPhoto(form, photoUri);
    return postPhoto<ProgressEstimateResponse>('/api/v1/estimate-progress', form, 'Perkiraan progres dari foto gagal.');
  },
};
