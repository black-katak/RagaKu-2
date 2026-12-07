import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { LineChart } from '@/components/ui/line-chart';
import { OptionRow } from '@/components/ui/option-row';
import { PillButton } from '@/components/ui/pill-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen, TextLink } from '@/components/ui/screen';
import { Sheet } from '@/components/ui/sheet';
import { WeightSheet } from '@/components/weight-sheet';
import { Spacing } from '@/constants/theme';
import { formatDay, weekStart } from '@/lib/dates';
import { buildIndicators } from '@/lib/health';
import { formatNumber, screeningBlocked, workoutDaysInWeek, workoutMinutes } from '@/lib/model';

const HISTORY_PREVIEW = 5;

export default function ProgressScreen() {
  const { data, today } = useApp();
  const [choosing, setChoosing] = useState(false);
  const [weighing, setWeighing] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const { answers, workouts, weights, measurements } = data;
  const hideBody = !!answers.screening?.hasEatingDisorderHistory;
  const blocked = screeningBlocked(answers.screening);
  const goal = answers.daysPerWeek ?? 3;
  const done = workoutDaysInWeek(data, weekStart(today));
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
  const history = [...workouts].reverse();

  const body = hideBody ? null : (
    <>
      <TrendCard
        title="Berat badan"
        unit="kg"
        points={weights.map((w) => ({ date: w.date, value: w.weightKg }))}
        target={blocked ? null : answers.targetWeightKg}
        empty="Belum ada catatan. Contoh: 65 kg minggu ini, lalu catat lagi minggu depan untuk melihat arahnya."
      />
      {waists.length ? <TrendCard title="Lingkar pinggang" unit="cm" points={waists} target={null} empty="" /> : null}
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
      {blocked ? null : (
        <Card style={styles.card}>
          <ThemedText type="smallBold">Latihan minggu ini</ThemedText>
          <ThemedText type="subtitle">
            {done} dari {goal} hari
          </ThemedText>
          <ProgressBar percent={(done / goal) * 100} />
        </Card>
      )}
      {hideBody ? null : <PillButton label="Catat" onPress={() => setChoosing(true)} />}

      {!blocked || history.length ? (
        <Card style={styles.card}>
          <ThemedText type="smallBold">Riwayat latihan</ThemedText>
          {history.length === 0 ? (
            <ThemedText themeColor="textSecondary">Latihan yang kamu selesaikan dari Hari Ini muncul di sini.</ThemedText>
          ) : null}
          {history.slice(0, showAll ? undefined : HISTORY_PREVIEW).map((w) => (
            <View key={w.id}>
              <ThemedText>{formatDay(w.date)}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {workoutMinutes(w)} menit, {w.exercises.filter((e) => !e.skipped).length} gerakan
                {w.feedback ? `, terasa ${w.feedback}` : ''}
              </ThemedText>
            </View>
          ))}
          {history.length > HISTORY_PREVIEW ? (
            <TextLink label={showAll ? 'Tampilkan sedikit' : `Lihat semua (${history.length})`} onPress={() => setShowAll(!showAll)} />
          ) : null}
        </Card>
      ) : null}
      {blocked && !history.length && hideBody ? (
        <ThemedText themeColor="textSecondary">
          Di Mode Pantau, berat dan ukuran tubuh tidak ditampilkan.
        </ThemedText>
      ) : null}

      <Sheet visible={choosing} title="Catat" onClose={() => setChoosing(false)}>
        <OptionRow
          label="Berat badan"
          detail="Ketik angkanya"
          onPress={() => {
            setChoosing(false);
            // iOS menolak membuka Modal baru selagi yang lama masih menutup.
            setTimeout(() => setWeighing(true), Platform.OS === 'ios' ? 500 : 0);
          }}
        />
        <OptionRow
          label="Ukuran tubuh"
          detail="Isi manual atau pakai foto"
          onPress={() => {
            setChoosing(false);
            router.push('/measurement');
          }}
        />
      </Sheet>
      <WeightSheet visible={weighing} onClose={() => setWeighing(false)} />
    </Screen>
  );
}

type TrendCardProps = {
  title: string;
  unit: string;
  points: { date: string; value: number }[];
  target: number | null;
  empty: string;
};

function TrendCard({ title, unit, points, target, empty }: TrendCardProps) {
  const recent = points.slice(-12);
  const first = recent[0];
  const last = recent[recent.length - 1];
  const change = last ? last.value - first.value : 0;
  return (
    <Card style={styles.card}>
      <ThemedText type="smallBold">{title}</ThemedText>
      {last ? (
        <>
          <ThemedText type="subtitle">
            {formatNumber(last.value)} {unit}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {recent.length > 1
              ? `${Math.abs(change) < 0.05 ? 'Tetap' : `${change < 0 ? 'Turun' : 'Naik'} ${formatNumber(Math.abs(change))} ${unit}`} sejak ${formatDay(first.date)}.`
              : `Dicatat ${formatDay(last.date)}. Grafik muncul setelah catatan kedua.`}
            {target ? ` Target ${formatNumber(target)} ${unit}.` : ''}
          </ThemedText>
          {recent.length > 1 ? (
            <LineChart data={recent.map((p) => p.value)} targetValue={target ?? undefined} />
          ) : null}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">{empty}</ThemedText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: Spacing.two } });
