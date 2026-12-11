import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AdjustSheet } from '@/components/adjust-sheet';
import { useApp } from '@/components/app-data';
import { BmiChip } from '@/components/bmi-view';
import { Disclaimer } from '@/components/disclaimer';
import { MealSheet } from '@/components/meal-sheet';
import { mealCalories, PlanJobStatus, PriceSummary } from '@/components/plan-view';
import { UnderweightNotice } from '@/components/setup-forms';
import { ThemedText } from '@/components/themed-text';
import { TodayCard } from '@/components/today-card';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { Screen, TextLink } from '@/components/ui/screen';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlanExercise } from '@/lib/api';
import { addDays, dayOfMonth, formatDay, formatRange, shortDay } from '@/lib/dates';
import { calculateBmi } from '@/lib/health';
import {
  currentWeek,
  dayPlan,
  dayProgress,
  dayState,
  patchDay,
  programWeekLabel,
  screeningBlocked,
  totalMinutes,
  unsafeWeightLoss,
  workoutMinutes,
  type StoredPlan,
  type WeekDay,
} from '@/lib/model';
import { startSession } from '@/lib/setup';

const TITLE = 'RENCANA MINGGU INI';

export default function HariIniScreen() {
  const { data, today, setAnswers, planJob, generatePlan } = useApp();
  const week = currentWeek(data, today);
  const [picked, setPicked] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [mealOpen, setMealOpen] = useState<{ date: string; index: number } | null>(null);

  if (dayState(data, today) === 'pantau') return <PantauToday />;

  const unsafe = unsafeWeightLoss(data.answers);
  const notice = unsafe ? <UnderweightNotice onPick={(goal) => setAnswers({ goal, targetWeightKg: null })} /> : null;

  if (!week) {
    const yesterday = data.workouts.find((w) => w.date === addDays(today, -1));
    return (
      <Screen tab title={TITLE} subtitle={formatDay(today)}>
        {notice}
        {unsafe ? null : planJob.status === 'idle' ? (
          <>
            {data.week ? (
              <ThemedText themeColor="textSecondary">Rencana minggu lalu sudah selesai. Buat rencana untuk 7 hari ke depan.</ThemedText>
            ) : null}
            <PillButton label="Buat rencana minggu ini" onPress={() => void generatePlan()} />
          </>
        ) : (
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
        <TodayCard />
      </Screen>
    );
  }

  const selected = week.days.some((d) => d.date === picked) ? (picked as string) : today;
  const todayPlan = dayPlan(data, today, today);
  const mealPlan = mealOpen ? dayPlan(data, today, mealOpen.date) : null;
  const programLabel = programWeekLabel(data, today);

  return (
    <Screen tab title={TITLE} subtitle={formatRange(week.start, week.days[week.days.length - 1].date)}>
      {notice}
      <TodayBmi />
      {programLabel ? <ProgramChip label={programLabel} /> : null}
      {/* Rencana sedang diperbarui dari Profil; yang lama tetap bisa dipakai. */}
      <PlanJobStatus />
      <WeekStrip days={week.days} selected={selected} onSelect={setPicked} />
      {week.days.map((day) => (
        <DayCard
          key={day.date}
          day={day}
          targetCalories={week.targetCalories}
          open={day.date === selected}
          onOpen={() => setPicked(day.date)}
          onAdjust={() => setAdjusting(true)}
          onMeal={(index) => setMealOpen({ date: day.date, index })}
        />
      ))}
      <TodayCard />
      <Disclaimer text="Rencana ini dibuat AI dan bersifat perkiraan, bukan saran medis." />
      {todayPlan && todayPlan.plan.exercises.length > 0 ? (
        <AdjustSheet visible={adjusting} plan={todayPlan} onClose={() => setAdjusting(false)} />
      ) : null}
      {mealOpen && mealPlan?.plan.meals[mealOpen.index] ? (
        <MealSheet
          key={`${mealOpen.date}-${mealOpen.index}`}
          plan={mealPlan}
          index={mealOpen.index}
          onClose={() => setMealOpen(null)}
        />
      ) : null}
    </Screen>
  );
}

/** BMI dari berat terbaru; tersembunyi di Mode Pantau, riwayat gangguan makan, atau data tubuh kosong. */
function TodayBmi() {
  const { data } = useApp();
  const { answers, weights } = data;
  const weightKg = weights[weights.length - 1]?.weightKg ?? answers.weightKg;
  if (answers.screening?.hasEatingDisorderHistory || screeningBlocked(answers.screening)) return null;
  if (!answers.heightCm || !weightKg) return null;
  return (
    <BmiChip
      bmi={calculateBmi(weightKg, answers.heightCm)}
      standard={answers.bmiStandard}
      onPress={() => router.navigate('/progress')}
    />
  );
}

function ProgramChip({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.badge, styles.programChip, { backgroundColor: theme.backgroundSelected }]}>
      <ThemedText type="small" style={{ color: theme.primary }}>
        {label}
      </ThemedText>
    </View>
  );
}

function complete(day: WeekDay): boolean {
  const { done, total } = dayProgress(day);
  return total > 0 && done === total;
}

function WeekStrip({ days, selected, onSelect }: { days: WeekDay[]; selected: string; onSelect: (date: string) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.strip}>
      {days.map((day) => {
        const on = day.date === selected;
        const rest = day.exercises.length === 0;
        const ink = on ? '#FFFFFF' : theme.text;
        return (
          <Pressable
            key={day.date}
            onPress={() => onSelect(day.date)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${formatDay(day.date)}, ${rest ? 'istirahat' : day.focus}${complete(day) ? ', selesai' : ''}`}
            style={[
              styles.chip,
              { borderColor: on ? theme.primary : theme.border, backgroundColor: on ? theme.primary : theme.backgroundElement },
            ]}>
            <ThemedText type="small" style={{ color: on ? '#FFFFFF' : theme.textSecondary }}>
              {shortDay(day.date)}
            </ThemedText>
            <ThemedText style={[styles.chipDate, { color: ink }]}>{dayOfMonth(day.date)}</ThemedText>
            {complete(day) ? (
              <Ionicons name="checkmark" size={12} color={on ? '#FFFFFF' : theme.primary} />
            ) : (
              <View style={[styles.dot, { backgroundColor: on ? '#FFFFFF' : rest ? theme.border : theme.primary }]} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

type DayCardProps = {
  day: WeekDay;
  targetCalories: number;
  open: boolean;
  onOpen: () => void;
  onAdjust: () => void;
  onMeal: (index: number) => void;
};

function DayCard({ day, targetCalories, open, onOpen, onAdjust, onMeal }: DayCardProps) {
  const { today, update } = useApp();
  const theme = useTheme();
  const rest = day.exercises.length === 0;
  const title = formatDay(day.date).toUpperCase();
  const mealsText = `Makan ${day.eaten.length} dari ${day.meals.length}`;
  const progress = rest ? mealsText : `Latihan ${day.done.length} dari ${day.exercises.length}\n${mealsText}`;
  const mealKcal = day.meals.reduce((sum, meal) => sum + mealCalories(meal), 0);
  // Hari yang belum tiba tidak bisa dicentang.
  const editable = day.date <= today;

  const toggle = (key: 'done' | 'eaten', i: number) =>
    update((d) =>
      patchDay(d, day.date, (p: StoredPlan) => ({
        ...p,
        [key]: p[key].includes(i) ? p[key].filter((x) => x !== i) : [...p[key], i],
      })),
    );

  const header = (
    <View style={styles.header}>
      {complete(day) ? <Ionicons name="checkmark-circle" size={22} color={theme.primary} /> : null}
      <View style={styles.flex}>
        <ThemedText style={styles.dayTitle}>{title}</ThemedText>
        {open ? null : (
          <ThemedText type="small" themeColor="textSecondary">
            {progress}
          </ThemedText>
        )}
      </View>
      <View style={[styles.badge, { backgroundColor: open && !rest ? theme.backgroundSelected : theme.background }]}>
        <ThemedText type="small" style={{ color: open && !rest ? theme.primary : theme.textSecondary }}>
          {rest ? 'Istirahat' : day.focus}
        </ThemedText>
      </View>
    </View>
  );

  if (!open) {
    return (
      <Pressable onPress={onOpen} accessibilityRole="button" accessibilityState={{ expanded: false }} accessibilityLabel={`${title}, ${progress.replace("\n", ", ")}`}>
        <Card>{header}</Card>
      </Pressable>
    );
  }

  const eatenCount = day.eaten.length;
  return (
    <Card style={[styles.open, { borderColor: theme.primary }]}>
      {header}
      {rest ? (
        <ThemedText themeColor="textSecondary">
          Hari istirahat. Ototmu pulih hari ini; peregangan ringan boleh kalau terasa enak.
        </ThemedText>
      ) : (
        <View style={styles.section}>
          <SectionHead label={`Latihan, ${totalMinutes(day.exercises)} menit`} count={`${day.done.length} dari ${day.exercises.length}`} />
          <View style={[styles.list, { borderColor: theme.border }]}>
            {day.exercises.map((e, i) => (
              <CheckRow
                key={`${i}-${e.name}`}
                label={e.name}
                detail={exerciseDetail(e)}
                checked={day.done.includes(i)}
                disabled={!editable}
                first={i === 0}
                onToggle={() => toggle('done', i)}
              />
            ))}
          </View>
        </View>
      )}
      <View style={styles.section}>
        <SectionHead
          label={`Makan, ${mealKcal.toLocaleString('id-ID')} dari ${targetCalories.toLocaleString('id-ID')} kkal`}
          count={`${eatenCount} dari ${day.meals.length}`}
        />
        <PriceSummary meals={day.meals} />
        <View style={[styles.list, { borderColor: theme.border }]}>
          {day.meals.map((meal, i) => (
            <CheckRow
              key={`${i}-${meal.slot}`}
              label={meal.slot}
              detail={`${mealCalories(meal)} kkal`}
              checked={day.eaten.includes(i)}
              disabled={!editable}
              first={i === 0}
              onToggle={() => toggle('eaten', i)}
              onDetail={() => onMeal(i)}
              detailLabel={`Detail ${meal.slot}`}
            />
          ))}
        </View>
      </View>
      {day.date === today && !rest ? <TodayActions onAdjust={onAdjust} /> : null}
    </Card>
  );
}

function exerciseDetail(e: PlanExercise): string {
  return e.sets && e.reps ? `${e.sets} x ${e.reps}` : `${e.duration_min} menit`;
}

function SectionHead({ label, count }: { label: string; count: string }) {
  return (
    <View style={styles.sectionHead}>
      <ThemedText type="smallBold" style={styles.flex}>
        {label}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {count}
      </ThemedText>
    </View>
  );
}

type CheckRowProps = {
  label: string;
  detail: string;
  checked: boolean;
  disabled: boolean;
  first: boolean;
  onToggle: () => void;
  onDetail?: () => void;
  detailLabel?: string;
};

function CheckRow({ label, detail, checked, disabled, first, onToggle, onDetail, detailLabel }: CheckRowProps) {
  const theme = useTheme();
  const detailText = (
    <ThemedText type="small" themeColor="textSecondary">
      {detail}
    </ThemedText>
  );
  return (
    <View style={[styles.row, !first && { borderTopWidth: 1, borderTopColor: theme.border }]}>
      <Pressable
        onPress={onToggle}
        disabled={disabled}
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled }}
        accessibilityLabel={`${label}, ${detail}`}
        style={styles.check}>
        <Ionicons
          name={checked ? 'checkmark-circle' : 'ellipse-outline'}
          size={24}
          color={checked ? theme.primary : disabled ? theme.border : theme.textMuted}
        />
        <ThemedText
          style={[styles.flex, checked && { textDecorationLine: 'line-through', color: theme.textSecondary }]}>
          {label}
        </ThemedText>
      </Pressable>
      {onDetail ? (
        <Pressable onPress={onDetail} accessibilityRole="button" accessibilityLabel={detailLabel} style={styles.detail}>
          {detailText}
          <Ionicons name="chevron-forward" size={14} color={theme.textMuted} />
        </Pressable>
      ) : (
        <View style={styles.detail}>{detailText}</View>
      )}
    </View>
  );
}

/** Tombol latihan untuk hari ini: mulai, lanjutkan, atau ringkasan bila sudah selesai. */
function TodayActions({ onAdjust }: { onAdjust: () => void }) {
  const { data, today, update } = useApp();
  const state = dayState(data, today);
  const workout = data.workouts.find((w) => w.date === today);
  const open = () => {
    update(startSession);
    router.push('/sesi');
  };

  if (state === 'done' && workout) {
    return (
      <Notice
        title={`Latihan hari ini selesai, ${workoutMinutes(workout)} menit`}
        message={`${workout.exercises.filter((e) => !e.skipped).length} dari ${workout.exercises.length} gerakan${workout.feedback ? `, terasa ${workout.feedback}` : ''}.`}>
        <TextLink label="Lihat progres" onPress={() => router.navigate('/progress')} />
      </Notice>
    );
  }
  if (state === 'paused') return <PillButton label="Lanjutkan latihan" onPress={open} />;
  return (
    <>
      <PillButton label="Mulai latihan" onPress={open} />
      <TextLink label="Sesuaikan latihan" onPress={onAdjust} />
    </>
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  strip: { flexDirection: 'row', gap: 6 },
  chip: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: Spacing.two, borderRadius: 12, borderWidth: 1, minHeight: 64 },
  chipDate: { fontFamily: FontFamily.headingBold, fontSize: 20, lineHeight: 24 },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 3 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  dayTitle: { fontFamily: FontFamily.headingBold, fontSize: 17, lineHeight: 21 },
  badge: { paddingHorizontal: Spacing.two, paddingVertical: 2, borderRadius: 8 },
  programChip: { alignSelf: 'flex-start' },
  open: { borderWidth: 1.5, gap: Spacing.three },
  section: { gap: Spacing.two },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  list: { borderWidth: 1, borderRadius: 12 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: Spacing.two },
  check: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 48 },
  detail: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44, justifyContent: 'flex-end', paddingLeft: Spacing.two },
});
