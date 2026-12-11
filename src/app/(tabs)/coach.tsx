import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { programWorkout, useApp } from '@/components/app-data';
import { MealItems } from '@/components/meal-sheet';
import { ExerciseCard, PriceNote } from '@/components/plan-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/screen';
import { Sheet } from '@/components/ui/sheet';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api, ApiError, type DailyPlan, type ProposedProgram } from '@/lib/api';
import { addDays, formatDay } from '@/lib/dates';
import { avoidAreas } from '@/lib/exercises';
import {
  currentWeek,
  formatRupiah,
  healthKey,
  patchDay,
  priceLine,
  priceTotal,
  screeningBlocked,
  todaysPlan,
  type AppData,
  type ChatMessage,
} from '@/lib/model';

const MAX_MESSAGES = 40;

function newId() {
  return String(Date.now());
}

/** Gerakan usulan AI selalu disaring ulang terhadap cedera dan sakit hari ini. */
function safePlan(d: AppData, plan: DailyPlan, today: string): DailyPlan {
  // Satu kali saring untuk cedera dan sakit hari ini, supaya pengganti aman untuk keduanya.
  const pain = todaysPlan(d, today)?.painAreas ?? [];
  return { ...plan, exercises: avoidAreas(plan.exercises, [...d.answers.injuries, ...pain], pain.length > 0) };
}

function isOpen(d: AppData, m: ChatMessage, today: string): boolean {
  const p = m.proposal;
  if (!p || p.status !== 'open' || p.date !== today || p.healthKey !== healthKey(d.answers)) return false;
  return !p.plan || !!todaysPlan(d, today);
}

export default function CoachScreen() {
  const { data, today, session, update } = useApp();
  const theme = useTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // Pesan terakhir tetap terlihat saat keyboard muncul.
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => scroll.current?.scrollToEnd({ animated: true }));
    return () => sub.remove();
  }, []);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<{ title: string; message: string; guestLimit: boolean } | null>(null);
  const [reviewId, setReviewId] = useState<string | null>(null);

  const blocked = screeningBlocked(data.answers.screening);
  const plan = todaysPlan(data, today);
  const suggestions = blocked
    ? ['Apa itu Mode Pantau?', 'Apa yang perlu kutanyakan ke dokter?']
    : ['Buatkan program latihan 1 bulan', 'Ganti menu yang lebih hemat', 'Menu bosan, ganti yang harganya mirip'];

  const ask = async (message: string, id: string, history: ChatMessage[]) => {
    setSending(true);
    setProblem(null);
    const key = healthKey(data.answers);
    try {
      const reply = await api.chat({
        message,
        history: history.slice(-10).map((m) => ({ role: m.role, content: m.text })),
        answers: data.answers,
        plan: plan?.plan ?? null,
      });
      update((d) => {
        // Data sudah diganti atau dihapus selagi menunggu.
        if (!d.chat.some((m) => m.id === id)) return d;
        const proposed = key === healthKey(d.answers) && !screeningBlocked(d.answers.screening);
        const program = reply.proposed_program?.weeks?.length ? reply.proposed_program : null;
        const proposal =
          proposed && (reply.proposed_plan || reply.note || program)
            ? { plan: reply.proposed_plan ?? null, note: reply.note ?? null, program, date: today, healthKey: key, status: 'open' as const }
            : undefined;
        const answer: ChatMessage = { id: `${id}-r`, role: 'assistant', text: reply.reply, proposal };
        return { ...d, chat: [...d.chat, answer].slice(-MAX_MESSAGES) };
      });
    } catch (e) {
      const error = e instanceof ApiError ? e : null;
      const limited = error?.code === 'guest_limit' || error?.code === 'daily_limit';
      setProblem({
        guestLimit: error?.code === 'guest_limit',
        title: error?.status === 0 ? 'Server RagaKu belum bisa dihubungi' : limited ? 'Batas hari ini tercapai' : 'Coach belum bisa menjawab',
        message:
          error?.status === 0
            ? 'Periksa internetmu, atau coba lagi sebentar.'
            : limited && error
              ? error.message
              : 'Layanan sedang sibuk. Coba lagi sebentar.',
      });
    } finally {
      setSending(false);
    }
  };

  const send = (raw: string) => {
    const message = raw.trim();
    if (!message || sending) return;
    const id = newId();
    setText('');
    update((d) => ({ ...d, chat: [...d.chat, { id, role: 'user' as const, text: message }].slice(-MAX_MESSAGES) }));
    void ask(message, id, data.chat);
  };

  const lastMessage = data.chat[data.chat.length - 1];
  const retry = () => {
    if (lastMessage?.role === 'user') void ask(lastMessage.text, lastMessage.id, data.chat.slice(0, -1));
  };

  const review = data.chat.find((m) => m.id === reviewId);

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Judul tetap di atas saat percakapan digulir. */}
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <ThemedText type="screenTitle" accessibilityRole="header">
              Coach
            </ThemedText>
          </View>
          <ScrollView
            ref={scroll}
            onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}>
            <ThemedText type="small" themeColor="textSecondary">
              {blocked
                ? 'Di Mode Pantau, Coach tidak memberi rencana latihan atau saran kalori. Untuk pertanyaan medis, hubungi tenaga kesehatan.'
                : 'Tanya apa saja, atau minta program latihan dan ganti menu. Rencanamu baru berubah setelah kamu menekan Terapkan. Coach adalah AI, bukan tenaga medis.'}
            </ThemedText>
            {data.chat.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.bubble,
                  m.role === 'user'
                    ? [styles.mine, { backgroundColor: theme.backgroundSelected }]
                    : { backgroundColor: theme.backgroundElement },
                ]}>
                <ThemedText>{m.text}</ThemedText>
                {m.proposal ? (
                  isOpen(data, m, today) ? (
                    <PillButton label="Lihat perubahan" variant="outline" onPress={() => setReviewId(m.id)} />
                  ) : (
                    <ThemedText type="small" themeColor="textSecondary">
                      {m.proposal.status === 'applied' ? 'Sudah diterapkan' : 'Usulan ini sudah tidak berlaku'}
                    </ThemedText>
                  )
                ) : null}
              </View>
            ))}
            {sending ? <ActivityIndicator color={theme.primary} accessibilityLabel="Coach sedang menjawab" /> : null}
            {problem ? (
              <Notice tone="warning" title={problem.title} message={problem.message}>
                {problem.guestLimit && !session ? (
                  <PillButton label="Daftar" onPress={() => router.push('/registrasi')} />
                ) : (
                  <TextLink label="Coba lagi" onPress={retry} />
                )}
              </Notice>
            ) : null}
          </ScrollView>

          {/* Tab bawaan sudah memberi jarak setinggi tab bar; di Android layar mengecil sendiri saat keyboard muncul. */}
          <View style={styles.bottom}>
            {sending ? null : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.chips}>
                {suggestions.map((s) => (
                  <Chip key={s} label={s} bold={false} onPress={() => send(s)} />
                ))}
              </ScrollView>
            )}
            <View style={styles.inputRow}>
              <TextInput
                value={text}
                onChangeText={setText}
                onSubmitEditing={() => send(text)}
                placeholder="Tulis pesan"
                accessibilityLabel="Pesan untuk Coach"
                placeholderTextColor={theme.textMuted}
                maxLength={500}
                returnKeyType="send"
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
              />
              <Pressable
                onPress={() => send(text)}
                disabled={!text.trim() || sending}
                accessibilityRole="button"
                accessibilityLabel="Kirim"
                style={[styles.send, { backgroundColor: theme.primary }, (!text.trim() || sending) && styles.dim]}>
                <Ionicons name="send" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {review ? <ReviewSheet message={review} onClose={() => setReviewId(null)} /> : null}
    </ThemedView>
  );
}

/** Simpan program, lalu ganti latihan hari ini dan sesudahnya di minggu berjalan. Menu tidak berubah. */
function withProgram(d: AppData, week: NonNullable<AppData['week']>, program: ProposedProgram, today: string): AppData {
  const next: AppData = {
    ...d,
    program: { start: today, healthKey: healthKey(d.answers), summary: program.summary, weeks: program.weeks },
  };
  const days = week.days.map((day) => {
    const workout = day.date >= today ? programWorkout(next, day.date, day.painAreas) : null;
    return workout ? { ...day, ...workout, done: [] } : day;
  });
  return { ...next, week: { ...week, days } };
}

/** Minggu 1 lengkap per hari, minggu berikutnya cukup fokus dan jumlah hari. */
function ProgramReview({ program, today }: { program: ProposedProgram; today: string }) {
  return (
    <>
      <ThemedText>{program.summary}</ThemedText>
      {program.weeks.map((w, i) => {
        const days = w.days.filter((x) => x.exercises.length > 0);
        return i === 0 ? (
          <Card key={w.week} style={styles.meal}>
            <ThemedText type="smallBold">{`Minggu ${w.week}, ${w.focus}`}</ThemedText>
            {days.map((x) => (
              <View key={x.day}>
                <ThemedText>{`${formatDay(addDays(today, x.day))}, ${x.focus}`}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {x.exercises.map((e) => e.name).join(', ')}
                </ThemedText>
              </View>
            ))}
          </Card>
        ) : (
          <View key={w.week}>
            <ThemedText type="smallBold">{`Minggu ${w.week}, ${w.focus}`}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {days.length} hari latihan
            </ThemedText>
          </View>
        );
      })}
    </>
  );
}

/** Sebelum dan sesudah. Rencana baru berubah saat Terapkan ditekan. */
function ReviewSheet({ message, onClose }: { message: ChatMessage; onClose: () => void }) {
  const { data, today, update } = useApp();
  const proposal = message.proposal;
  const current = todaysPlan(data, today)?.plan;
  const next = proposal?.plan ? safePlan(data, proposal.plan, today) : null;
  const movesChanged = !!next && JSON.stringify(next.exercises) !== JSON.stringify(current?.exercises);
  const meals = next?.meals.filter((m, i) => JSON.stringify(m) !== JSON.stringify(current?.meals[i])) ?? [];
  const program = proposal?.program ?? null;
  const noWeek = !!program && !currentWeek(data, today);
  const inWorkout = (movesChanged || !!program) && data.session?.date === today;
  const beforeOf = (meal: { slot: string }) => current?.meals.find((m) => m.slot.toLowerCase() === meal.slot.toLowerCase());
  const showPriceNote = meals.some((m) => priceLine([m]) || (beforeOf(m) && priceLine([beforeOf(m)!])));

  const apply = () => {
    update((start) => {
      if (!proposal || !isOpen(start, message, today)) return start;
      const week = program ? currentWeek(start, today) : null;
      if (program && !week) return start;
      const d = program && week ? withProgram(start, week, program, today) : start;
      const old = todaysPlan(d, today);
      const plan = proposal.plan && old ? safePlan(d, proposal.plan, today) : null;
      const withPlan =
        plan && old
          ? patchDay(d, today, (p) => ({
              ...p,
              plan,
              done: JSON.stringify(plan.exercises) === JSON.stringify(p.plan.exercises) ? p.done : [],
              eaten: p.eaten.filter((i) => JSON.stringify(plan.meals[i]) === JSON.stringify(p.plan.meals[i])),
            }))
          : d;
      return {
        ...withPlan,
        answers: proposal.note ? { ...d.answers, coachNote: proposal.note } : d.answers,
        chat: d.chat.map((m) => (m.id === message.id ? { ...m, proposal: { ...proposal, status: 'applied' as const } } : m)),
      };
    });
    onClose();
  };

  return (
    <Sheet visible title="Tinjau perubahan" closeLabel="Batal" onClose={onClose}>
      {program ? <ProgramReview program={program} today={today} /> : null}
      {movesChanged && current && next ? (
        <>
          <ExerciseCard title="Latihan sekarang" exercises={current.exercises} />
          <ExerciseCard title="Latihan baru" exercises={next.exercises} />
        </>
      ) : null}
      {meals.map((meal) => {
        const before = beforeOf(meal);
        const was = before ? priceTotal([before]) : null;
        const now = priceTotal([meal]);
        const change =
          was && was.items > 0 && was.priced === was.items && now.priced === now.items && was.total > 0
            ? Math.round(((now.total - was.total) / was.total) * 100)
            : null;
        return (
          <View key={meal.slot} style={styles.meal}>
            {before ? (
              <>
                <ThemedText type="smallBold">{meal.slot} sekarang</ThemedText>
                <MealItems meal={before} />
              </>
            ) : null}
            <ThemedText type="smallBold">{meal.slot} baru</ThemedText>
            <MealItems meal={meal} />
            {was && change !== null ? (
              <ThemedText type="small">
                Harga ± {formatRupiah(was.total)} jadi ± {formatRupiah(now.total)} (
                {change === 0 ? 'sama' : `${change > 0 ? 'naik' : 'turun'} ${Math.abs(change)}%`})
              </ThemedText>
            ) : null}
          </View>
        );
      })}
      {showPriceNote ? <PriceNote /> : null}
      {proposal?.note ? (
        <View>
          <ThemedText type="smallBold">Coach akan mengingat untuk rencana berikutnya</ThemedText>
          <ThemedText>{proposal.note}</ThemedText>
        </View>
      ) : null}
      {noWeek ? <Notice title="Buat rencana minggu ini dulu di Hari Ini" /> : null}
      {inWorkout ? <Notice title="Selesaikan latihan yang sedang berjalan dulu" /> : null}
      <PillButton label="Terapkan" disabled={inWorkout || noWeek} onPress={apply} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: Spacing.four, gap: Spacing.three },
  bubble: { alignSelf: 'flex-start', maxWidth: '88%', padding: Spacing.three, borderRadius: 16, gap: Spacing.two },
  mine: { alignSelf: 'flex-end' },
  bottom: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  chips: { gap: Spacing.two },
  inputRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'center' },
  input: { flex: 1, minHeight: 48, borderWidth: 1, borderRadius: 24, paddingHorizontal: Spacing.three, fontSize: 16, fontFamily: FontFamily.bodyRegular },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: 0.5 },
  meal: { gap: Spacing.two },
});
