import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { BodyFigure } from '@/components/ui/body-figure';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { ProgressBar } from '@/components/ui/progress-bar';
import { PillButton } from '@/components/ui/pill-button';
import { Screen, TextLink } from '@/components/ui/screen';
import { WeightChart } from '@/components/ui/weight-chart';
import { WeightSheet } from '@/components/weight-sheet';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addDays, formatDay, formatShort, weekStart } from '@/lib/dates';
import { buildIndicators, calculateBmi, idealWeightRange } from '@/lib/health';
import { formatNumber, screeningBlocked, workoutDaysInWeek, workoutMinutes, type AppData, type WorkoutRecord } from '@/lib/model';

const WEEKS_SHOWN = 8;
const HISTORY_WEEKS = 4;

type Range = '1' | '3' | 'all';
const RANGES: { value: Range; label: string; days: number | null }[] = [
  { value: '1', label: '1 bulan', days: 30 },
  { value: '3', label: '3 bulan', days: 90 },
  { value: 'all', label: 'Semua', days: null },
];

export default function ProgressScreen() {
  const { data, today } = useApp();
  const [weighing, setWeighing] = useState(false);

  const { answers, measurements } = data;
  const hideBody = !!answers.screening?.hasEatingDisorderHistory;
  const blocked = screeningBlocked(answers.screening);
  const waists = measurements.flatMap((m) => (m.waistCm ? [{ date: m.date, value: m.waistCm }] : []));
  const last = measurements[measurements.length - 1];
  const indicators =
    last?.waistCm && answers.heightCm && answers.sex
      ? buildIndicators({
          heightCm: answers.heightCm,
          gender: answers.sex,
          waistCm: last.waistCm,
          neckCm: last.neckCm ?? 0,
          hipCm: last.hipCm,
        })
      : null;

  const body = hideBody ? null : (
    <>
      <WeightCard onLog={() => setWeighing(true)} onMeasure={() => router.push('/measurement')} />
      {waists.length > 1 ? (
        <Card style={styles.card}>
          <ThemedText type="smallBold">Lingkar pinggang</ThemedText>
          <WeightChart points={waists.slice(-12)} unit="cm" />
        </Card>
      ) : null}
      {indicators ? (
        <Card>
          <ThemedText type="smallBold">Dari ukuran terakhir (perkiraan)</ThemedText>
          <ThemedText>
            Rasio pinggang dan tinggi: {indicators.whtr.toFixed(2).replace('.', ',')}, {indicators.whtrRisk.toLowerCase()}
          </ThemedText>
          {last?.neckCm && indicators.bodyFatPercent != null ? (
            <ThemedText>Lemak tubuh: sekitar {formatNumber(indicators.bodyFatPercent)}%</ThemedText>
          ) : null}
        </Card>
      ) : null}
    </>
  );

  return (
    <Screen tab title="Progres" aside={body ?? undefined}>
      {!blocked && !hideBody ? (
        <PillButton label="Cek TB, BB & lingkar dari kamera" onPress={() => router.push('/measurement')} />
      ) : null}
      {blocked ? null : <WeekBars data={data} today={today} />}
      {blocked ? null : <MonthCard data={data} today={today} showWeight={!hideBody} />}
      {!blocked || data.workouts.length ? <History workouts={data.workouts} /> : null}
      {blocked && !data.workouts.length && hideBody ? (
        <ThemedText themeColor="textSecondary">Di Mode Pantau, berat dan ukuran tubuh tidak ditampilkan.</ThemedText>
      ) : null}

      <WeightSheet visible={weighing} onClose={() => setWeighing(false)} />
    </Screen>
  );
}

/** Jumlah hari latihan per minggu untuk 8 minggu terakhir, dibanding target per minggu. */
function WeekBars({ data, today }: { data: AppData; today: string }) {
  const theme = useTheme();
  const goal = data.answers.daysPerWeek ?? 3;
  const thisWeek = weekStart(today);
  const weeks = Array.from({ length: WEEKS_SHOWN }, (_, i) => addDays(thisWeek, (i - WEEKS_SHOWN + 1) * 7));
  const counts = weeks.map((w) => workoutDaysInWeek(data, w));
  const top = Math.max(goal, ...counts);
  const done = counts[counts.length - 1];
  // Minggu sebelum pengguna mulai tidak dihitung dan tanpa batang.
  const first = weekStart(
    [data.setupDate, data.workouts[0]?.date, data.weights[0]?.date].filter((d): d is string => !!d).sort()[0] ?? today,
  );
  const active = weeks.map((w) => w >= first);
  const total = active.filter(Boolean).length;
  const reached = counts.filter((c, i) => active[i] && c >= goal).length;
  const BAR_H = 96;

  return (
    <Card style={styles.card}>
      <ThemedText type="smallBold">Latihan per minggu</ThemedText>
      <ThemedText style={styles.stat}>
        {done} dari {goal} hari
        <ThemedText type="small" themeColor="textSecondary">
          {'  '}minggu ini
        </ThemedText>
      </ThemedText>
      <View
        accessible
        accessibilityLabel={`${total} minggu terakhir: ${counts.filter((_, i) => active[i]).join(', ')} hari latihan. Target ${goal} hari tercapai di ${reached} minggu.`}>
        <View style={[styles.bars, { height: BAR_H }]}>
          <View style={[styles.goalLine, { bottom: (goal / top) * BAR_H, borderColor: theme.warning }]} />
          {counts.map((c, i) => (
            <View key={weeks[i]} style={styles.barCol}>
              {active[i] && c > 0 ? (
                <ThemedText style={[styles.barValue, { color: theme.textSecondary }]}>{c}</ThemedText>
              ) : null}
              {active[i] ? (
                <View
                  style={[
                    styles.bar,
                    {
                      height: c > 0 ? (c / top) * BAR_H - 14 : 4,
                      backgroundColor: c === 0 ? theme.border : c >= goal ? theme.primary : theme.backgroundSelected,
                      borderColor: c > 0 && c < goal ? theme.primary : 'transparent',
                    },
                  ]}
                />
              ) : null}
            </View>
          ))}
        </View>
        <View style={styles.barLabels}>
          {weeks.map((w, i) => (
            <ThemedText
              key={w}
              style={[styles.barLabel, { color: i === weeks.length - 1 ? theme.text : theme.textMuted }, !active[i] && styles.dim]}>
              {i === weeks.length - 1 ? 'Ini' : formatShort(w)}
            </ThemedText>
          ))}
        </View>
      </View>
      <View style={styles.legend}>
        <View style={[styles.legendLine, { borderColor: theme.warning }]} />
        <ThemedText type="small" themeColor="textSecondary">
          {total > 1 ? `Target ${goal} hari. Tercapai di ${reached} dari ${total} minggu.` : `Minggu pertamamu. Target ${goal} hari.`}
        </ThemedText>
      </View>
    </Card>
  );
}

/** Ringkasan bulan berjalan. */
function MonthCard({ data, today, showWeight }: { data: AppData; today: string; showWeight: boolean }) {
  const monthStart = `${today.slice(0, 8)}01`;
  const inMonth = data.workouts.filter((w) => w.date >= monthStart);
  const days = new Set(inMonth.map((w) => w.date)).size;
  const minutes = inMonth.reduce((sum, w) => sum + workoutMinutes(w), 0);
  const before = [...data.weights].reverse().find((w) => w.date < monthStart);
  const monthWeights = data.weights.filter((w) => w.date >= monthStart);
  const from = before ?? monthWeights[0];
  const to = monthWeights[monthWeights.length - 1];
  const change = from && to && from !== to ? to.weightKg - from.weightKg : null;

  return (
    <Card style={styles.card}>
      <ThemedText type="smallBold">Bulan ini</ThemedText>
      <View style={styles.stats}>
        <Stat value={String(days)} label="hari latihan" />
        <Stat value={String(minutes)} label="menit" />
        {showWeight ? (
          <Stat
            value={change == null ? '-' : `${change > 0 ? '+' : ''}${formatNumber(change)}`}
            label={change == null ? 'perubahan berat, butuh 2 catatan' : 'kg berat'}
          />
        ) : null}
      </View>
    </Card>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statBox}>
      <ThemedText style={styles.stat}>{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

/** Berat badan: jarak ke target, grafik dengan pilihan rentang waktu, dan tombol catat. */
function WeightCard({ onLog, onMeasure }: { onLog: () => void; onMeasure: () => void }) {
  const { data, today } = useApp();
  const theme = useTheme();
  const [range, setRange] = useState<Range>('3');
  const { answers, weights } = data;
  const target = screeningBlocked(answers.screening) ? null : answers.targetWeightKg;
  const days = RANGES.find((r) => r.value === range)?.days ?? null;
  const shown = (days ? weights.filter((w) => w.date >= addDays(today, -days)) : weights).map((w) => ({
    date: w.date,
    value: w.weightKg,
  }));
  const latest = weights[weights.length - 1];
  const start = weights[0];
  const band = answers.heightCm ? idealWeightRange(answers.heightCm, answers.bmiStandard) : null;
  const left = latest && target != null ? latest.weightKg - target : null;
  const total = start && target != null ? start.weightKg - target : null;
  const percent = left != null && total ? Math.round((1 - left / total) * 100) : null;

  return (
    <Card style={styles.card}>
      <View style={styles.headRow}>
        <ThemedText type="smallBold">Berat badan</ThemedText>
        <Pressable onPress={onLog} accessibilityRole="button" style={styles.logButton}>
          <Ionicons name="add-circle-outline" size={18} color={theme.primary} />
          <ThemedText type="smallBold" themeColor="primary">
            Catat berat
          </ThemedText>
        </Pressable>
      </View>

      {latest ? (
        <View style={styles.now}>
          {answers.heightCm ? (
            <BodyFigure bmi={calculateBmi(latest.weightKg, answers.heightCm)} color={theme.primary} height={72} />
          ) : null}
          <View style={styles.flex}>
            <ThemedText style={styles.stat}>{formatNumber(latest.weightKg)} kg</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {left == null
                ? `Dicatat ${formatDay(latest.date)}.`
                : Math.abs(left) < 0.25
                  ? 'Target tercapai.'
                  : `Tinggal ${formatNumber(Math.abs(left))} kg lagi ke target ${formatNumber(target as number)} kg.`}
            </ThemedText>
            {percent != null && Math.abs(left as number) >= 0.25 ? <ProgressBar percent={percent} /> : null}
          </View>
        </View>
      ) : (
        <ThemedText themeColor="textSecondary">
          Belum ada catatan. Catat beratmu sekali seminggu untuk melihat arahnya di grafik.
        </ThemedText>
      )}

      {weights.length > 1 ? (
        <>
          <View style={styles.ranges}>
            {RANGES.map((r) => (
              <Chip key={r.value} label={r.label} bold={false} selected={range === r.value} onPress={() => setRange(r.value)} />
            ))}
          </View>
          {shown.length > 1 ? (
            <WeightChart key={range} points={shown} unit="kg" target={target} band={band ? { min: band.minKg, max: band.maxKg } : null} />
          ) : (
            <ThemedText type="small" themeColor="textSecondary">
              Belum ada 2 catatan di rentang ini. Pilih rentang yang lebih panjang.
            </ThemedText>
          )}
        </>
      ) : latest ? (
        <ThemedText type="small" themeColor="textSecondary">
          Grafik muncul setelah catatan kedua.
        </ThemedText>
      ) : null}
      <View style={styles.measure}>
        <TextLink label="Catat ukuran tubuh" onPress={onMeasure} />
      </View>
    </Card>
  );
}

/** Riwayat latihan dikelompokkan per minggu; ketuk minggu untuk melihat rinciannya. */
function History({ workouts }: { workouts: WorkoutRecord[] }) {
  const theme = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const groups = new Map<string, WorkoutRecord[]>();
  for (const w of [...workouts].reverse()) {
    const key = weekStart(w.date);
    groups.set(key, [...(groups.get(key) ?? []), w]);
  }
  const weeks = [...groups.entries()];

  return (
    <Card style={styles.card}>
      <ThemedText type="smallBold">Riwayat latihan</ThemedText>
      {weeks.length === 0 ? (
        <ThemedText themeColor="textSecondary">Latihan yang kamu selesaikan dari Hari Ini muncul di sini, dikelompokkan per minggu.</ThemedText>
      ) : null}
      {weeks.slice(0, showAll ? undefined : HISTORY_WEEKS).map(([monday, list], i) => {
        const expanded = open === monday;
        const minutes = list.reduce((sum, w) => sum + workoutMinutes(w), 0);
        return (
          <View key={monday} style={[styles.week, i > 0 && { borderTopWidth: 1, borderTopColor: theme.border }]}>
            <Pressable
              onPress={() => setOpen(expanded ? null : monday)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              style={styles.weekHead}>
              <View style={styles.flex}>
                <ThemedText>
                  {formatShort(monday)} sampai {formatShort(addDays(monday, 6))}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {list.length} latihan, {minutes} menit
                </ThemedText>
              </View>
              <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={theme.textMuted} />
            </Pressable>
            {expanded
              ? list.map((w) => (
                  <View key={w.id} style={styles.day}>
                    <ThemedText type="small">{formatDay(w.date)}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {workoutMinutes(w)} menit, {w.exercises.filter((e) => !e.skipped).length} gerakan
                      {w.feedback ? `, terasa ${w.feedback}` : ''}
                    </ThemedText>
                  </View>
                ))
              : null}
          </View>
        );
      })}
      {weeks.length > HISTORY_WEEKS ? (
        <TextLink label={showAll ? 'Tampilkan sedikit' : `Lihat semua (${weeks.length} minggu)`} onPress={() => setShowAll(!showAll)} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: Spacing.two },
  stat: { fontFamily: FontFamily.headingBold, fontSize: 26, lineHeight: 30 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: { alignSelf: 'stretch', borderRadius: 6, borderWidth: 1 },
  barValue: { fontSize: 11, lineHeight: 14 },
  goalLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1.5, borderStyle: 'dashed' },
  barLabels: { flexDirection: 'row', gap: 6, marginTop: 4 },
  dim: { opacity: 0.35 },
  barLabel: { flex: 1, textAlign: 'center', fontSize: 10, lineHeight: 13 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  legendLine: { width: 16, borderTopWidth: 1.5, borderStyle: 'dashed' },
  stats: { flexDirection: 'row', gap: Spacing.two },
  statBox: { flex: 1 },
  measure: { alignSelf: 'flex-start' },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logButton: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, paddingLeft: Spacing.two },
  now: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  ranges: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  week: { paddingTop: Spacing.two },
  weekHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 44 },
  day: { paddingLeft: Spacing.three, paddingBottom: Spacing.two },
});
