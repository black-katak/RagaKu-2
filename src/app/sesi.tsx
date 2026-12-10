import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { AreaChips } from '@/components/health-form';
import { ThemedText } from '@/components/themed-text';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen, TextLink } from '@/components/ui/screen';
import { Sheet } from '@/components/ui/sheet';
import { FontFamily, Spacing } from '@/constants/theme';
import { avoidAreas } from '@/lib/exercises';
import { patchDay, type ActiveSession, type AppData, type BodyArea, type Feedback } from '@/lib/model';

const FEEDBACK: { value: Feedback; label: string }[] = [
  { value: 'ringan', label: 'Ringan' },
  { value: 'pas', label: 'Pas' },
  { value: 'berat', label: 'Berat' },
];

/** Catat gerakan sekarang lalu maju ke gerakan berikutnya. */
function advance(session: ActiveSession, seconds: number, skipped: boolean): ActiveSession {
  const { name } = session.exercises[session.index];
  return {
    ...session,
    index: session.index + 1,
    elapsed: 0,
    results: [...session.results, { name, seconds: Math.round(seconds), skipped }],
  };
}

export default function SesiScreen() {
  const { data } = useApp();
  const { session } = data;

  // Sesi selesai, atau dibatalkan karena jawaban kesehatan berubah.
  const closed = !session;
  useEffect(() => {
    if (closed) router.dismissTo('/hari-ini');
  }, [closed]);

  if (!session) return null;
  if (session.index >= session.exercises.length) return <FeedbackView session={session} />;
  const { name } = session.exercises[session.index];
  return <ExerciseView key={`${session.index}-${name}`} session={session} />;
}

function ExerciseView({ session }: { session: ActiveSession }) {
  // Di web, kunci layar bisa belum aktif saat layar ditutup; itu bukan galat.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const { data, update } = useApp();
  const { index } = session;
  const exercise = session.exercises[index];
  const total = exercise.duration_min * 60;

  // Waktu dihitung dari timestamp, bukan dari jumlah tick: interval melambat saat layar mati.
  const [base, setBase] = useState(session.elapsed);
  const [startedAt, setStartedAt] = useState<number | null>(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [leaving, setLeaving] = useState(false);
  const [pain, setPain] = useState(false);
  const [areas, setAreas] = useState<BodyArea[]>([]);

  const elapsed = Math.min(total, base + (startedAt ? Math.max(0, now - startedAt) / 1000 : 0));
  const left = Math.ceil(total - elapsed);
  const running = startedAt != null && left > 0;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [running]);

  const clock = useRef({ base, startedAt });
  useEffect(() => {
    clock.current = { base, startedAt };
  }, [base, startedAt]);

  const read = useCallback(() => {
    const { base: b, startedAt: s } = clock.current;
    return Math.min(total, b + (s ? (Date.now() - s) / 1000 : 0));
  }, [total]);

  // Simpan waktu berjalan saat aplikasi ditinggal atau layar ditutup.
  useEffect(() => {
    const save = () => {
      const seconds = read();
      update((d) =>
        d.session?.index === index && d.session.exercises[index]?.name === exercise.name
          ? { ...d, session: { ...d.session, elapsed: seconds } }
          : d,
      );
    };
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') save();
    });
    return () => {
      sub.remove();
      save();
    };
  }, [read, update, index, exercise.name]);

  const pause = useCallback(() => {
    setBase(read());
    setStartedAt(null);
  }, [read]);

  const resume = () => {
    const t = Date.now();
    setNow(t);
    setStartedAt(t);
  };

  const askLeave = useCallback(() => {
    pause();
    setLeaving(true);
  }, [pause]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      askLeave();
      return true;
    });
    return () => sub.remove();
  }, [askLeave]);

  const next = (skipped: boolean) => {
    const seconds = read();
    update((d) => (d.session ? { ...d, session: advance(d.session, seconds, skipped) } : d));
  };

  const addPain = (d: AppData): AppData =>
    areas.length
      ? patchDay(d, session.date, (p) => ({ ...p, painAreas: [...new Set([...p.painAreas, ...areas])] }))
      : d;

  const stopWorkout = () => {
    const seconds = read();
    update((d) => {
      if (!d.session) return d;
      let s = advance(d.session, seconds, seconds < 30);
      while (s.index < s.exercises.length) s = advance(s, 0, true);
      return { ...addPain(d), session: s };
    });
  };

  const replaceMoves = () => {
    setPain(false);
    setAreas([]);
    update((d) => {
      if (!d.session) return d;
      const pain = d.week?.days.find((x) => x.date === session.date)?.painAreas ?? [];
      const avoid = [...new Set([...d.answers.injuries, ...pain, ...areas])];
      const rest = avoidAreas(d.session.exercises.slice(index), avoid, true);
      const changed = rest[0]?.name !== exercise.name;
      return {
        ...addPain(d),
        session: {
          ...d.session,
          elapsed: changed ? 0 : d.session.elapsed,
          exercises: [...d.session.exercises.slice(0, index), ...rest],
        },
      };
    });
  };

  return (
    <Screen>
      <View style={styles.top}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Gerakan {index + 1} dari {session.exercises.length}
        </ThemedText>
        <TextLink label="Keluar" onPress={askLeave} />
      </View>
      <ProgressBar percent={((index + elapsed / total) / session.exercises.length) * 100} />

      <View style={styles.main}>
        <ThemedText type="subtitle" style={styles.center} accessibilityRole="header">
          {exercise.name}
        </ThemedText>
        <ThemedText themeColor="textSecondary">Intensitas {exercise.intensity}</ThemedText>
        <ThemedText style={styles.timer} accessibilityLabel={`Sisa ${left} detik`}>
          {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
        </ThemedText>
        {left === 0 ? <ThemedText>Waktunya habis. Ketuk Selesai untuk lanjut.</ThemedText> : null}
      </View>

      <PillButton label="Selesai" onPress={() => next(false)} />
      <View style={styles.row}>
        <PillButton
          label={startedAt ? 'Jeda' : 'Lanjut'}
          variant="outline"
          disabled={left === 0}
          style={styles.flex}
          onPress={startedAt ? pause : resume}
        />
        <PillButton label="Lewati" variant="outline" style={styles.flex} onPress={() => next(true)} />
      </View>
      <TextLink
        label="Ada yang sakit"
        onPress={() => {
          pause();
          setPain(true);
        }}
      />

      <Sheet visible={pain} title="Ada yang sakit" closeLabel="Kembali" onClose={() => setPain(false)}>
        <Notice
          tone="warning"
          title="Berhenti dan cari bantuan medis"
          message="kalau sakitnya parah, atau ada nyeri dada, pusing, atau sesak napas."
        />
        <PillButton label="Berhenti latihan" onPress={stopWorkout} />
        <PillButton label="Lewati gerakan ini" variant="outline" onPress={() => next(true)} />
        <ThemedText type="smallBold">Atau pilih bagian yang sakit untuk mengganti gerakannya</ThemedText>
        <AreaChips value={areas} onChange={setAreas} />
        <PillButton label="Ganti gerakan" variant="outline" disabled={areas.length === 0} onPress={replaceMoves} />
        {data.answers.injuries.length ? (
          <ThemedText type="small" themeColor="textSecondary">
            Cedera di profilmu tetap ikut dihindari.
          </ThemedText>
        ) : null}
      </Sheet>

      <ConfirmDialog
        visible={leaving}
        title="Keluar dari latihan?"
        message="Progresmu disimpan. Kamu bisa melanjutkan hari ini dari Hari Ini."
        confirmLabel="Keluar"
        cancelLabel="Tetap di sini"
        onCancel={() => setLeaving(false)}
        onConfirm={() => {
          setLeaving(false);
          router.dismissTo('/hari-ini');
        }}
      />
    </Screen>
  );
}

function FeedbackView({ session }: { session: ActiveSession }) {
  const { update } = useApp();
  const done = session.results.filter((r) => !r.skipped).length;

  // Gerakan yang selesai ikut tercentang di rencana minggu ini.
  const finished = new Set(session.results.filter((r) => !r.skipped).map((r) => r.name));
  const finish = (feedback: Feedback | null) =>
    update((d) => ({
      ...patchDay(d, session.date, (p) => ({
        ...p,
        done: [...new Set([...p.done, ...p.plan.exercises.flatMap((e, i) => (finished.has(e.name) ? [i] : []))])],
      })),
      session: null,
      workouts:
        done > 0
          ? [...d.workouts, { id: String(Date.now()), date: session.date, exercises: session.results, feedback }]
          : d.workouts,
    }));

  if (done === 0) {
    return (
      <Screen title="Tidak ada gerakan yang selesai" subtitle="Tidak apa-apa. Latihan ini tidak dicatat, dan kamu bisa mulai lagi kapan saja.">
        <PillButton label="Kembali ke Hari Ini" onPress={() => finish(null)} />
      </Screen>
    );
  }

  return (
    <Screen
      title="Ringan, pas, atau berat?"
      subtitle={`Kamu menyelesaikan ${done} dari ${session.results.length} gerakan. Jawabanmu menyesuaikan rencana berikutnya.`}>
      {FEEDBACK.map((f) => (
        <PillButton key={f.value} label={f.label} variant="outline" onPress={() => finish(f.value)} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  main: { flexGrow: 1, minHeight: 260, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  center: { textAlign: 'center' },
  timer: { fontFamily: FontFamily.headingExtraBold, fontSize: 88, lineHeight: 104, fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
});
