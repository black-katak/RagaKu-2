/**
 * AppDataProvider: satu sumber data untuk seluruh aplikasi.
 *
 * - Data selalu ditulis ke perangkat dulu, jadi aplikasi tetap jalan offline dan tanpa akun.
 * - Bila pengguna masuk akun, salinannya dikirim ke Firestore di belakang layar. Kegagalan
 *   sinkron hanya memunculkan label "Belum tersinkron" dan dicoba lagi otomatis.
 * - `meta.ownerUid` mencatat akun pemilik data di perangkat ini, supaya data satu akun tidak
 *   pernah terkirim ke akun lain.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile as updateFirebaseProfile,
  type User,
} from 'firebase/auth';
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { AppContext } from '@/components/app-context';
import { ApiError, api, type PlanExercise } from '@/lib/api';
import { deleteCloud, loadCloud, saveCloud, type CloudCopy } from '@/lib/cloud';
import { addDays, daysBetween, localDate } from '@/lib/dates';
import { avoidAreas, shorten } from '@/lib/exercises';
import { DEVICE_KEY, firebaseAuth } from '@/lib/identity';
import {
  buildProfile,
  EMPTY_ANSWERS,
  EMPTY_DATA,
  healthKey,
  programDay,
  restartWeek,
  reusableWeek,
  screeningBlocked,
  unsafeWeightLoss,
  type Answers,
  type AppData,
  type BodyArea,
  type MeasurementRecord,
  type WeekDay,
} from '@/lib/model';
import { cancelReminders } from '@/lib/reminders';

const DATA_KEY = 'ragaku.app';
const META_KEY = 'ragaku.meta';
const SYNC_DELAY_MS = 2_000;
const SYNC_RETRY_MS = 60_000;

/** Kunci dari versi lama. Akun lokal lama (hash lemah) dibuang, catatan tubuh dibawa. */
const LEGACY_KEYS = [
  'ragaku.auth.accounts',
  'ragaku.auth.session',
  'ragaku.profile',
  'ragaku.screening',
  'ragaku.measurements',
  'ragaku.progress',
  'ragaku.chat_history',
  'ragaku.chat_note',
  'ragaku.latest_plan',
];

export interface Session {
  userId: string;
  name: string;
  email: string;
}

interface Meta {
  ownerUid: string | null;
  dirty: boolean;
  syncedAt: string;
}

const EMPTY_META: Meta = { ownerUid: null, dirty: false, syncedAt: '' };

export type PlanJob =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; title: string; message: string; guestLimit: boolean };

/** Error dengan pesan yang aman ditampilkan ke pengguna. */
export class UserError extends Error {}

function authMessage(error: unknown): string {
  switch ((error as { code?: string } | null)?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi salah.';
    case 'auth/email-already-in-use':
      return 'Email sudah terdaftar. Silakan masuk.';
    case 'auth/invalid-email':
      return 'Masukkan email yang valid.';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Kata sandi terlalu lemah.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa menit.';
    case 'auth/network-request-failed':
      return 'Server RagaKu belum bisa dihubungi. Periksa internetmu, atau coba lagi sebentar.';
    default:
      return 'Belum berhasil. Coba lagi sebentar.';
  }
}

/** Latihan program Coach untuk satu tanggal, disaring cedera dan sakit. null bila di luar program. */
export function programWorkout(
  d: AppData,
  date: string,
  pain: BodyArea[],
): { focus: string; exercises: PlanExercise[] } | null {
  const day = programDay(d, date);
  if (!day) return null;
  if (day === 'rest') return { focus: 'Istirahat', exercises: [] };
  const exercises = avoidAreas(day.exercises, [...d.answers.injuries, ...pain], pain.length > 0);
  return { focus: exercises.length ? day.focus : 'Istirahat', exercises };
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Lengkapi field yang belum ada pada data tersimpan. */
function normalize(data: Partial<AppData>): AppData {
  // Data versi lama: rencana harian (`plan`) tidak dibawa, rencana mingguan dibuat ulang.
  const clean: Record<string, unknown> = { ...data };
  delete clean.plan;
  delete clean.restOverride;
  return { ...EMPTY_DATA, ...(clean as Partial<AppData>), answers: { ...EMPTY_ANSWERS, ...data.answers } };
}

async function loadLocal(): Promise<AppData> {
  const saved = await readJson<AppData>(DATA_KEY);
  if (saved) return normalize(saved);
  const [progress, measurements] = await Promise.all([
    readJson<{ date: string; weightKg: number }[]>('ragaku.progress'),
    readJson<MeasurementRecord[]>('ragaku.measurements'),
  ]);
  const data = normalize({
    weights: (progress ?? []).map(({ date, weightKg }) => ({ date, weightKg })),
    measurements: measurements ?? [],
  });
  await AsyncStorage.setItem(DATA_KEY, JSON.stringify(data));
  await AsyncStorage.multiRemove(LEGACY_KEYS);
  return data;
}

/** Catat hari dibuka dan tandai bila pengguna kembali setelah 3 hari atau lebih. */
function markOpened(d: AppData, today: string): AppData {
  if (d.lastOpen === today) return d;
  const away = d.lastOpen ? daysBetween(d.lastOpen, today) : 0;
  return { ...d, lastOpen: today, comebackDate: away >= 3 && d.workouts.length > 0 ? today : d.comebackDate };
}

export interface AppContextValue {
  data: AppData;
  ready: boolean;
  today: string;
  update: (change: (d: AppData) => AppData) => void;
  setAnswers: (patch: Partial<Answers>) => void;
  /** Simpan jawaban kesehatan dan langsung menyesuaikan rencana yang sudah ada. */
  setHealth: (patch: Pick<Answers, 'screening' | 'injuries'>) => void;

  planJob: PlanJob;
  generatePlan: () => Promise<void>;
  reusePlan: () => void;

  session: Session | null;
  unsynced: boolean;
  signUp: (input: { name: string; email: string; password: string }) => Promise<void>;
  /** 'choose': akun dan ponsel sama-sama punya data; lanjutkan dengan `resolveChoice`. */
  signIn: (email: string, password: string) => Promise<'ok' | 'choose'>;
  resolveChoice: (keep: 'account' | 'phone') => Promise<void>;
  cancelChoice: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  /** 'unsynced': ada data yang belum masuk akun; panggil dengan `force` untuk tetap keluar. */
  signOut: (force?: boolean) => Promise<'ok' | 'unsynced'>;
  deleteEverything: (password: string) => Promise<void>;
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(() => localDate());
  const [session, setSession] = useState<Session | null>(null);
  const [unsynced, setUnsynced] = useState(false);
  const [planJob, setPlanJob] = useState<PlanJob>({ status: 'idle' });

  const dataRef = useRef(EMPTY_DATA);
  const metaRef = useRef<Meta>(EMPTY_META);
  const sessionRef = useRef<Session | null>(null);
  const writes = useRef<Promise<unknown>>(Promise.resolve());
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncing = useRef<Promise<void> | null>(null);
  /** true selama masuk/keluar/hapus akun: sinkron otomatis dan listener auth berhenti dulu. */
  const authBusy = useRef(false);
  const choice = useRef<{ user: User; cloud: CloudCopy } | null>(null);
  /** Naik setiap data diganti total, supaya hasil AI untuk pengguna lama dibuang. */
  const epoch = useRef(0);
  const generating = useRef(false);

  const write = useCallback((key: string, value: unknown) => {
    const payload = JSON.stringify(value);
    writes.current = writes.current
      .then(() => AsyncStorage.setItem(key, payload))
      .catch((error) => console.warn('Gagal menyimpan di perangkat:', error));
  }, []);

  const setMeta = useCallback(
    (patch: Partial<Meta>) => {
      metaRef.current = { ...metaRef.current, ...patch };
      write(META_KEY, metaRef.current);
      setUnsynced(!!metaRef.current.ownerUid && metaRef.current.dirty);
    },
    [write],
  );

  const putData = useCallback(
    (next: AppData) => {
      dataRef.current = next;
      setData(next);
      write(DATA_KEY, next);
    },
    [write],
  );

  const sync = useCallback(async (): Promise<void> => {
    if (syncing.current) await syncing.current;
    const user = sessionRef.current;
    if (!user || !metaRef.current.dirty) return;
    const sent = dataRef.current;
    const job = (async () => {
      try {
        const savedAt = await saveCloud(user, sent);
        if (sessionRef.current?.userId !== user.userId) return;
        setMeta({ syncedAt: savedAt, dirty: dataRef.current !== sent });
      } catch (error) {
        console.warn('Belum tersinkron:', error);
      }
    })();
    syncing.current = job;
    await job;
    syncing.current = null;
  }, [setMeta]);

  const queueSync = useCallback(() => {
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      if (!authBusy.current) void sync();
    }, SYNC_DELAY_MS);
  }, [sync]);

  const update = useCallback(
    (change: (d: AppData) => AppData) => {
      const next = change(dataRef.current);
      if (next === dataRef.current) return;
      putData(next);
      if (metaRef.current.ownerUid) {
        if (!metaRef.current.dirty) setMeta({ dirty: true });
        queueSync();
      }
    },
    [putData, setMeta, queueSync],
  );

  /** Ganti seluruh data dengan salinan akun. Pengingat tetap milik perangkat ini. */
  const applyCloud = useCallback(
    (cloud: CloudCopy, uid: string) => {
      epoch.current += 1;
      const { reminder, reminderOffered } = dataRef.current;
      putData(markOpened({ ...normalize(cloud.data), reminder, reminderOffered }, localDate()));
      setMeta({ ownerUid: uid, dirty: false, syncedAt: cloud.savedAt });
    },
    [putData, setMeta],
  );

  const openSession = useCallback((user: User, name?: string) => {
    const next = { userId: user.uid, name: name ?? user.displayName ?? '', email: user.email ?? '' };
    sessionRef.current = next;
    setSession(next);
  }, []);

  // Muat data perangkat lebih dulu. Status akun menyusul, tidak pernah menahan aplikasi.
  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    (async () => {
      const [local, meta] = await Promise.all([loadLocal(), readJson<Meta>(META_KEY)]);
      if (!active) return;
      metaRef.current = meta ?? EMPTY_META;
      setUnsynced(!!metaRef.current.ownerUid && metaRef.current.dirty);
      putData(markOpened(local, localDate()));
      setReady(true);

      unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
        if (authBusy.current) return;
        if (!user) {
          sessionRef.current = null;
          setSession(null);
          return;
        }
        // Login terputus di tengah jalan (mis. aplikasi ditutup saat memilih data).
        if (metaRef.current.ownerUid !== user.uid) {
          await firebaseSignOut(firebaseAuth).catch(() => {});
          return;
        }
        openSession(user);
        if (metaRef.current.dirty) {
          void sync();
          return;
        }
        // Ambil perubahan dari perangkat lain.
        try {
          const cloud = await loadCloud(user.uid);
          const stillClean = !metaRef.current.dirty && metaRef.current.ownerUid === user.uid;
          if (cloud && stillClean && cloud.savedAt > metaRef.current.syncedAt) applyCloud(cloud, user.uid);
        } catch {
          // Offline: data perangkat tetap dipakai.
        }
      });
    })();
    return () => {
      active = false;
      unsubscribe();
    };
  }, [putData, openSession, sync, applyCloud]);

  // Pergantian hari dan percobaan sinkron ulang.
  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      const now = localDate();
      setToday(now);
      if (dataRef.current.lastOpen !== now) update((d) => markOpened(d, now));
      if (metaRef.current.dirty && !authBusy.current) void sync();
    };
    const timer = setInterval(tick, SYNC_RETRY_MS);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [ready, sync, update]);

  const setAnswers = useCallback(
    (patch: Partial<Answers>) => update((d) => ({ ...d, answers: { ...d.answers, ...patch } })),
    [update],
  );

  const setHealth = useCallback(
    (patch: Pick<Answers, 'screening' | 'injuries'>) => {
      update((d) => {
        const answers = { ...d.answers, ...patch };
        if (healthKey(answers) === healthKey(d.answers)) return { ...d, answers };
        if (screeningBlocked(answers.screening)) {
          return { ...d, answers, week: null, session: null, reminder: null };
        }
        // Cedera berubah: rencana yang ada langsung dibersihkan dari gerakan berisiko.
        const w = d.week;
        const week = w
          ? {
              ...w,
              healthKey: healthKey(answers),
              days: w.days.map((day) => {
                const exercises = avoidAreas(day.exercises, [...answers.injuries, ...day.painAreas], true);
                if (exercises.length === day.exercises.length) return day;
                return { ...day, exercises, done: [], focus: exercises.length ? day.focus : 'Istirahat' };
              }),
            }
          : null;
        return { ...d, answers, week, session: null };
      });
      if (screeningBlocked(patch.screening)) void cancelReminders();
    },
    [update],
  );

  const generatePlan = useCallback(async () => {
    const d = dataRef.current;
    const profile = buildProfile(d.answers);
    if (generating.current || !profile) return;
    if (screeningBlocked(d.answers.screening) || unsafeWeightLoss(d.answers)) return;
    generating.current = true;
    setPlanJob({ status: 'loading' });
    const startedAt = epoch.current;
    const key = healthKey(d.answers);
    const date = localDate();

    const comeback = d.comebackDate === date;
    const wanted = d.answers.minutes ?? 30;
    const minutes = comeback ? Math.max(10, Math.round(wanted / 2)) : wanted;
    const last = d.workouts[d.workouts.length - 1];
    const hints = [
      comeback ? 'Pengguna kembali setelah beberapa hari libur: buat sesi singkat dan ringan.' : '',
      last?.feedback === 'berat' ? 'Latihan terakhir terasa berat: turunkan intensitas.' : '',
      last?.feedback === 'ringan' ? 'Latihan terakhir terasa ringan: naikkan sedikit tantangannya.' : '',
      last ? `Latihan terakhir: ${last.exercises.map((e) => e.name).join(', ')}. Beri variasi.` : '',
    ];

    try {
      const result = await api.weekPlan(d.answers, profile, {
        measurement: d.measurements[d.measurements.length - 1] ?? null,
        minutes: wanted,
        preferences: hints.filter(Boolean).join(' ').slice(0, 500) || null,
      });
      // Jawaban kesehatan atau pengguna berganti selagi menunggu: hasil ini tidak berlaku lagi.
      if (startedAt !== epoch.current || key !== healthKey(dataRef.current.answers)) {
        setPlanJob({ status: 'idle' });
        return;
      }
      // Rencana diperbarui di hari yang sama: yang sakit hari ini tetap dihindari.
      const painAreas = dataRef.current.week?.days.find((x) => x.date === date)?.painAreas ?? [];
      const days: WeekDay[] = result.plan.days.map((day, i) => {
        const pain = i === 0 ? painAreas : [];
        const safe = avoidAreas(day.exercises, [...d.answers.injuries, ...pain], pain.length > 0);
        const fromProgram = programWorkout(dataRef.current, addDays(date, i), pain);
        const exercises = fromProgram?.exercises ?? shorten(safe, i === 0 && comeback ? minutes : Math.round(wanted * 1.2));
        return {
          date: addDays(date, i),
          focus: fromProgram?.focus ?? (exercises.length ? day.focus : 'Istirahat'),
          exercises,
          meals: day.meals,
          done: [],
          eaten: [],
          painAreas: pain,
        };
      });
      if (days.every((day) => day.exercises.length === 0)) throw new ApiError('Tidak ada gerakan yang aman.', 502);
      update((current) => ({
        ...current,
        week: {
          start: date,
          healthKey: key,
          targetCalories: result.target_calories,
          proteinG: result.protein_g,
          summary: result.plan.summary,
          days,
        },
      }));
      setPlanJob({ status: 'idle' });
    } catch (error) {
      const offline = error instanceof ApiError && error.status === 0;
      const guestLimit = error instanceof ApiError && error.code === 'guest_limit';
      const limit = guestLimit || (error instanceof ApiError && error.code === 'daily_limit');
      setPlanJob({
        status: 'error',
        guestLimit,
        title: offline ? 'Server RagaKu belum bisa dihubungi' : limit ? 'Batas hari ini tercapai' : 'Rencana belum bisa dibuat',
        message: offline
          ? 'Periksa internetmu, atau coba lagi sebentar.'
          : limit
            ? (error as ApiError).message
            : 'Layanan sedang sibuk. Coba lagi sebentar.',
      });
    } finally {
      generating.current = false;
    }
  }, [update]);

  const reusePlan = useCallback(() => {
    update((d) => {
      const date = localDate();
      const old = reusableWeek(d, date);
      if (!old) return d;
      const week = restartWeek(old, date);
      week.days = week.days.map((day) => ({ ...day, ...programWorkout(d, day.date, []) }));
      if (d.comebackDate === date) {
        const half = Math.max(10, Math.round((d.answers.minutes ?? 30) / 2));
        week.days[0] = { ...week.days[0], exercises: shorten(week.days[0].exercises, half) };
      }
      return { ...d, week };
    });
    setPlanJob({ status: 'idle' });
  }, [update]);

  const wipeLocal = useCallback(async () => {
    epoch.current += 1;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    if (dataRef.current.reminder) await cancelReminders();
    sessionRef.current = null;
    putData({ ...EMPTY_DATA, lastOpen: localDate() });
    setMeta(EMPTY_META);
    setPlanJob({ status: 'idle' });
    setSession(null);
  }, [putData, setMeta]);

  const signUp = useCallback<AppContextValue['signUp']>(
    async ({ name, email, password }) => {
      authBusy.current = true;
      try {
        const { user } = await createUserWithEmailAndPassword(firebaseAuth, email, password);
        await updateFirebaseProfile(user, { displayName: name }).catch(() => {});
        // Data tamu otomatis menjadi milik akun baru.
        setMeta({ ownerUid: user.uid, dirty: true, syncedAt: '' });
        openSession(user, name);
      } catch (error) {
        throw new UserError(authMessage(error));
      } finally {
        authBusy.current = false;
      }
      void sync();
    },
    [openSession, setMeta, sync],
  );

  const signIn = useCallback<AppContextValue['signIn']>(
    async (email, password) => {
      authBusy.current = true;
      let user: User;
      try {
        user = (await signInWithEmailAndPassword(firebaseAuth, email, password)).user;
      } catch (error) {
        authBusy.current = false;
        throw new UserError(authMessage(error));
      }
      let cloud: CloudCopy | null;
      try {
        cloud = await loadCloud(user.uid);
      } catch {
        // Jangan anggap akun kosong: datanya bisa tertimpa.
        await firebaseSignOut(firebaseAuth).catch(() => {});
        authBusy.current = false;
        throw new UserError('Data akunmu belum bisa dimuat. Coba lagi sebentar.');
      }

      const meta = metaRef.current;
      const sameOwner = meta.ownerUid === user.uid;
      if (cloud && !sameOwner && dataRef.current.stage !== 'new') {
        choice.current = { user, cloud };
        return 'choose';
      }
      if (cloud && !(sameOwner && meta.dirty)) applyCloud(cloud, user.uid);
      else setMeta({ ownerUid: user.uid, dirty: true });
      openSession(user);
      authBusy.current = false;
      void sync();
      return 'ok';
    },
    [applyCloud, openSession, setMeta, sync],
  );

  const resolveChoice = useCallback<AppContextValue['resolveChoice']>(
    async (keep) => {
      const pending = choice.current;
      if (!pending) return;
      choice.current = null;
      if (keep === 'account') applyCloud(pending.cloud, pending.user.uid);
      else setMeta({ ownerUid: pending.user.uid, dirty: true, syncedAt: '' });
      openSession(pending.user);
      authBusy.current = false;
      await sync();
    },
    [applyCloud, openSession, setMeta, sync],
  );

  const cancelChoice = useCallback(async () => {
    if (!choice.current) return;
    choice.current = null;
    await firebaseSignOut(firebaseAuth).catch(() => {});
    authBusy.current = false;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(firebaseAuth, email);
    } catch (error) {
      // Jangan beri tahu apakah sebuah email terdaftar.
      if ((error as { code?: string }).code === 'auth/user-not-found') return;
      throw new UserError(authMessage(error));
    }
  }, []);

  const signOut = useCallback<AppContextValue['signOut']>(
    async (force = false) => {
      if (!force) {
        await sync();
        if (metaRef.current.dirty) return 'unsynced';
      }
      authBusy.current = true;
      try {
        await firebaseSignOut(firebaseAuth);
        await wipeLocal();
      } finally {
        authBusy.current = false;
      }
      return 'ok';
    },
    [sync, wipeLocal],
  );

  const deleteEverything = useCallback(
    async (password: string) => {
      authBusy.current = true;
      try {
        const user = firebaseAuth.currentUser;
        if (sessionRef.current && user?.email) {
          if (syncing.current) await syncing.current;
          try {
            await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
          } catch (error) {
            throw new UserError(authMessage(error));
          }
          try {
            await deleteCloud(user.uid);
            await deleteUser(user);
          } catch {
            throw new UserError('Data di server belum terhapus. Periksa koneksi lalu coba lagi.');
          }
        }
        await wipeLocal();
        await AsyncStorage.removeItem(DEVICE_KEY);
      } finally {
        authBusy.current = false;
      }
    },
    [wipeLocal],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      ready,
      today,
      update,
      setAnswers,
      setHealth,
      planJob,
      generatePlan,
      reusePlan,
      session,
      unsynced,
      signUp,
      signIn,
      resolveChoice,
      cancelChoice,
      resetPassword,
      signOut,
      deleteEverything,
    }),
    [
      data, ready, today, update, setAnswers, setHealth, planJob, generatePlan, reusePlan, session,
      unsynced, signUp, signIn, resolveChoice, cancelChoice, resetPassword, signOut, deleteEverything,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppDataProvider');
  return ctx;
}
