import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ComponentType, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { useApp } from '@/components/app-data';
import { bmiBand, BmiChip } from '@/components/bmi-view';
import { ProfileRail, RailButton, WIDE, type RailGroup, type RailItem } from '@/components/profile-rail';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BodyFigure } from '@/components/ui/body-figure';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { ProgressBar } from '@/components/ui/progress-bar';
import { WeightSheet } from '@/components/weight-sheet';
import { BottomTabInset, CardRadius, FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { calculateBmi } from '@/lib/health';
import { currentWeek, formatNumber, screeningBlocked, type AppData } from '@/lib/model';
import { remindersSupported } from '@/lib/reminders';
import { AkunPanel } from '@/app/pengaturan/akun';
import { DataTubuhPanel } from '@/app/pengaturan/data-tubuh';
import { KesehatanPanel } from '@/app/pengaturan/kesehatan';
import { LatihanPanel } from '@/app/pengaturan/latihan';
import { PengingatPanel } from '@/app/pengaturan/pengingat';

const PANELS: Record<string, ComponentType<{ embedded?: boolean }>> = {
  'data-tubuh': DataTubuhPanel,
  kesehatan: KesehatanPanel,
  latihan: LatihanPanel,
  pengingat: PengingatPanel,
  akun: AkunPanel,
};

type SettingsRow = RailItem & { href: '/pengaturan/data-tubuh' | '/pengaturan/kesehatan' | '/pengaturan/latihan' | '/pengaturan/pengingat' | '/pengaturan/akun' };

export default function ProfilScreen() {
  const { data, session, today } = useApp();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const { answers } = data;
  const [weighing, setWeighing] = useState(false);
  const blocked = screeningBlocked(answers.screening);
  const showBody = !answers.screening?.hasEatingDisorderHistory;
  const [selected, setSelected] = useState('ringkasan');

  // Satu sumber untuk menu pengaturan: rail di layar lebar, daftar baris di ponsel.
  const rows: SettingsRow[] = [
    ...(showBody
      ? [{ key: 'data-tubuh', label: 'Tujuan dan data tubuh', icon: 'body-outline', href: '/pengaturan/data-tubuh' } as const]
      : []),
    { key: 'kesehatan', label: 'Kesehatan', icon: 'heart-outline', href: '/pengaturan/kesehatan' },
    ...(blocked ? [] : [{ key: 'latihan', label: 'Preferensi latihan', icon: 'barbell-outline', href: '/pengaturan/latihan' } as const]),
    ...(blocked || !remindersSupported
      ? []
      : [{ key: 'pengingat', label: 'Pengingat', icon: 'notifications-outline', href: '/pengaturan/pengingat' } as const]),
    { key: 'akun', label: 'Akun dan data', icon: 'settings-outline', href: '/pengaturan/akun' },
  ];
  const pick = (...keys: string[]) => rows.filter((r) => keys.includes(r.key));

  const heading = (
    <View style={styles.heading}>
      <ThemedText type="screenTitle" accessibilityRole="header">
        Profil
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {session ? session.name || session.email : 'Tanpa akun'}
      </ThemedText>
    </View>
  );

  if (!wide) {
    const progress = blocked ? null : weekProgress(data, today);
    return (
      <ThemedView style={styles.flex}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <SafeAreaView style={styles.flex} edges={['top']}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}>
              {heading}
              <Summary wide={false} onOpenBody={() => router.push('/pengaturan/data-tubuh')} />
              {progress ? <WeekSummary done={progress.done} planned={progress.planned} /> : null}
              {showBody ? <WeighButton onPress={() => setWeighing(true)} /> : null}
              <SettingsList rows={rows} />
            </ScrollView>
            <WeightSheet visible={weighing} onClose={() => setWeighing(false)} />
          </SafeAreaView>
        </KeyboardAvoidingView>
      </ThemedView>
    );
  }

  const groups: RailGroup[] = [
    { title: 'Tubuhmu', items: [{ key: 'ringkasan', label: 'Ringkasan', icon: 'person-circle-outline' }, ...pick('data-tubuh', 'kesehatan')] },
    { title: 'Rencana', items: pick('latihan', 'pengingat') },
    // Hanya dipakai untuk menentukan menu yang sah; tampilannya diganti AccountFooter.
    { bottom: true, items: pick('akun') },
  ];
  // Menu yang hilang setelah menyimpan (mis. Mode Pantau mematikan Latihan) kembali ke Ringkasan.
  const active = selected === 'ringkasan' || rows.some((r) => r.key === selected) ? selected : 'ringkasan';
  const Panel = PANELS[active];

  return (
    <ThemedView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <ProfileRail
            groups={groups}
            active={active}
            onSelect={setSelected}
            extra={(expanded) => (
              <>
                <WeekCard expanded={expanded} />
                {showBody ? (
                  <RailButton icon="scale-outline" label="Catat berat" expanded={expanded} onPress={() => setWeighing(true)} />
                ) : null}
              </>
            )}
            footer={(expanded) => (
              <AccountFooter expanded={expanded} selected={active === 'akun'} onPress={() => setSelected('akun')} />
            )}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}>
              {heading}
              {Panel ? (
                <Panel key={active} embedded />
              ) : (
                <Summary wide onOpenBody={() => setSelected('data-tubuh')} />
              )}
            </ScrollView>
          </ProfileRail>
          <WeightSheet visible={weighing} onClose={() => setWeighing(false)} />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const RING = 40;
const RING_STROKE = 4;
const RING_R = (RING - RING_STROKE) / 2;
const RING_LENGTH = 2 * Math.PI * RING_R;
// Isi rail terbuka (232 - border - padding) dikurangi padding kartu; tetap supaya teks tidak terlipat saat lebar beranimasi.
const CARD_CONTENT = 190;

/** Hari latihan terencana di minggu berjalan dan berapa yang sudah dilatih, sama dasar dengan WeekBars di Progres. */
function weekProgress(data: AppData, today: string): { done: number; planned: number } | null {
  const week = currentWeek(data, today);
  if (!week) return null;
  const planned = week.days.filter((d) => d.exercises.length > 0);
  if (!planned.length) return null;
  const done = planned.filter((d) => data.workouts.some((w) => w.date === d.date)).length;
  return { done, planned: planned.length };
}

function WeekCard({ expanded }: { expanded: boolean }) {
  const { data, today } = useApp();
  const theme = useTheme();
  const { answers } = data;
  const progress = weekProgress(data, today);
  const hideWeight = !!answers.screening?.hasEatingDisorderHistory;
  const weight = hideWeight ? null : (data.weights[data.weights.length - 1]?.weightKg ?? answers.weightKg);
  const target = weight && !screeningBlocked(answers.screening) ? answers.targetWeightKg : null;
  if (!progress && !weight) return null;

  const workoutText = progress ? `Latihan ${progress.done} dari ${progress.planned} hari` : null;
  const weightText = weight
    ? `Berat ${formatNumber(weight)} kg${target ? `, target ${formatNumber(target)} kg` : ''}`
    : null;
  const label = `Minggu ini: ${[workoutText?.toLowerCase(), weightText?.toLowerCase()].filter(Boolean).join(', ')}. Buka Progres`;
  const fraction = progress ? progress.done / progress.planned : 0;

  return (
    <Pressable
      onPress={() => router.navigate('/progress')}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.weekCard, expanded ? styles.weekCardOpen : styles.weekCardClosed, pressed && styles.pressed]}>
      {expanded ? (
        <View style={styles.weekContent}>
          <ThemedText type="small" themeColor="textMuted">
            Minggu ini
          </ThemedText>
          {progress ? (
            <View style={styles.weekRow}>
              <ThemedText type="smallBold">{workoutText}</ThemedText>
              <View style={[styles.track, { backgroundColor: theme.border }]}>
                <View style={[styles.fill, { width: `${fraction * 100}%`, backgroundColor: theme.primary }]} />
              </View>
            </View>
          ) : null}
          {weightText ? <ThemedText type="small" themeColor="textSecondary">{weightText}</ThemedText> : null}
        </View>
      ) : progress ? (
        <View style={styles.ring}>
          {/* Diputar lewat style, bukan prop rotation/origin, supaya web tidak memberi atribut DOM yang salah. */}
          <Svg width={RING} height={RING} style={[StyleSheet.absoluteFill, styles.ringStart]}>
            <Circle cx={RING / 2} cy={RING / 2} r={RING_R} stroke={theme.border} strokeWidth={RING_STROKE} fill="none" />
            {fraction > 0 ? (
              <Circle
                cx={RING / 2}
                cy={RING / 2}
                r={RING_R}
                stroke={theme.primary}
                strokeWidth={RING_STROKE}
                fill="none"
                strokeDasharray={`${RING_LENGTH * fraction} ${RING_LENGTH}`}
                strokeLinecap="round"
              />
            ) : null}
          </Svg>
          <ThemedText type="smallBold" style={styles.ringText}>
            {progress.done}/{progress.planned}
          </ThemedText>
        </View>
      ) : (
        <Ionicons name="stats-chart-outline" size={22} color={theme.textSecondary} />
      )}
    </Pressable>
  );
}

function AccountFooter({ expanded, selected, onPress }: { expanded: boolean; selected: boolean; onPress: () => void }) {
  const { session } = useApp();
  const theme = useTheme();
  const name = session ? session.name || session.email : '';
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <RailButton
      label={name || 'Tanpa akun'}
      sublabel="Akun dan data"
      accessibilityLabel="Akun dan data"
      expanded={expanded}
      selected={selected}
      onPress={onPress}
      leading={
        <View style={[styles.avatar, { backgroundColor: theme.backgroundSelected }]}>
          {initial ? (
            <ThemedText type="smallBold" style={{ color: theme.primary }}>
              {initial}
            </ThemedText>
          ) : (
            <Ionicons name="person-outline" size={20} color={theme.primary} />
          )}
        </View>
      }
    />
  );
}

/** Kartu "Minggu ini" untuk ponsel; sama dasar dengan WeekCard di rail. */
function WeekSummary({ done, planned }: { done: number; planned: number }) {
  const theme = useTheme();
  const text = `Latihan ${done} dari ${planned} hari`;

  return (
    <Pressable
      onPress={() => router.navigate('/progress')}
      accessibilityRole="button"
      accessibilityLabel={`Minggu ini: ${text.toLowerCase()}. Buka Progres`}
      style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.weekSummary}>
        <ThemedText type="small" themeColor="textMuted">
          Minggu ini
        </ThemedText>
        <ThemedText type="smallBold">{text}</ThemedText>
        <View style={[styles.track, { backgroundColor: theme.border }]}>
          <View style={[styles.fill, { width: `${(done / planned) * 100}%`, backgroundColor: theme.primary }]} />
        </View>
      </Card>
    </Pressable>
  );
}

function WeighButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.weighButton, { borderColor: theme.primary }, pressed && styles.pressed]}>
      <Ionicons name="scale-outline" size={22} color={theme.primary} />
      <ThemedText type="smallBold" style={{ color: theme.primary }}>
        Catat berat
      </ThemedText>
    </Pressable>
  );
}

function SettingsList({ rows }: { rows: SettingsRow[] }) {
  const theme = useTheme();

  return (
    <View style={styles.settings}>
      <ThemedText type="small" themeColor="textMuted">
        Pengaturan
      </ThemedText>
      <Card padded={false}>
        {rows.map((row, i) => (
          <Pressable
            key={row.key}
            onPress={() => router.push(row.href)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.settingsRow,
              i > 0 && { borderTopWidth: 1, borderTopColor: theme.border },
              pressed && styles.pressed,
            ]}>
            <Ionicons name={row.icon} size={22} color={theme.textSecondary} />
            <ThemedText type="smallBold" style={styles.flex}>
              {row.label}
            </ThemedText>
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </Pressable>
        ))}
      </Card>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statColumn}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText style={styles.goalValue}>{value}</ThemedText>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}

function Summary({ wide, onOpenBody }: { wide: boolean; onOpenBody: () => void }) {
  const { data, unsynced } = useApp();
  const theme = useTheme();
  const { answers } = data;
  const blocked = screeningBlocked(answers.screening);
  const showBody = !answers.screening?.hasEatingDisorderHistory;
  const current = data.weights[data.weights.length - 1]?.weightKg ?? answers.weightKg;
  const start = data.weights[0]?.weightKg ?? answers.weightKg;
  const target = answers.targetWeightKg;
  const height = answers.heightCm;
  const bmi = height && current ? calculateBmi(current, height) : 0;
  // Di Mode Pantau BMI tidak ditampilkan (sama seperti layar hasil).
  const band = blocked || !bmi ? null : bmiBand(bmi, answers.bmiStandard);
  const hasBody = showBody && !!height && !!current;
  const hasGoal = showBody && !blocked && !!target && !!current && !!start;

  let goal: ReactNode = null;
  if (hasGoal) {
    const hasBar = start !== target;
    const fraction = hasBar ? Math.min(1, Math.max(0, (start - current) / (start - target))) : 0;
    const reached = hasBar ? fraction >= 1 : current === target;
    const status = reached ? 'Target tercapai' : `Sisa ${formatNumber(Math.abs(current - target))} kg`;
    goal = (
      <Pressable
        onPress={onOpenBody}
        accessibilityRole="button"
        accessibilityLabel={`Tujuan berat: awal ${formatNumber(start)} kg, sekarang ${formatNumber(current)} kg, target ${formatNumber(target)} kg. ${status}`}
        style={({ pressed }) => pressed && styles.pressed}>
        <Card style={styles.bodyCard}>
          <ThemedText type="smallBold">Tujuan berat</ThemedText>
          <View style={styles.goalRow}>
            <Stat label="Awal" value={`${formatNumber(start)} kg`} />
            <Stat label="Sekarang" value={`${formatNumber(current)} kg`} />
            <Stat label="Target" value={`${formatNumber(target)} kg`} />
          </View>
          {hasBar ? <ProgressBar percent={fraction * 100} /> : null}
          <ThemedText type="small" themeColor="textSecondary">
            {status}
          </ThemedText>
        </Card>
      </Pressable>
    );
  }

  const sexLabel = answers.sex === 'male' ? 'Laki-laki' : answers.sex === 'female' ? 'Perempuan' : null;

  return (
    <>
      {unsynced ? (
        <ThemedText type="small" themeColor="warning">
          Belum tersinkron
        </ThemedText>
      ) : null}
      {goal}
      {hasBody ? (
        <Pressable
          onPress={onOpenBody}
          accessibilityRole="button"
          accessibilityLabel={`Data tubuh: tinggi ${formatNumber(height)} cm, berat ${formatNumber(current)} kg${answers.age ? `, umur ${answers.age} tahun` : ''}${sexLabel ? `, ${sexLabel}` : ''}${band ? `, ${band.label}` : ''}`}
          style={({ pressed }) => pressed && styles.pressed}>
          <Card style={styles.bodyCard}>
            <View style={styles.body}>
              <BodyFigure bmi={bmi} color={theme.primary} height={96} />
              <View style={styles.bodyInfo}>
                <Fact label="Tinggi" value={`${formatNumber(height)} cm`} />
                <Fact label="Berat" value={`${formatNumber(current)} kg`} />
                {answers.age ? <Fact label="Umur" value={`${answers.age} tahun`} /> : null}
                {sexLabel ? <Fact label="Jenis kelamin" value={sexLabel} /> : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </View>
            {/* Baris sendiri supaya chip tidak terlipat di layar sempit. */}
            {band ? <BmiChip bmi={bmi} standard={answers.bmiStandard} /> : null}
          </Card>
        </Pressable>
      ) : hasGoal ? null : (
        <Notice
          title={wide ? 'Pilih menu di samping' : 'Atur profilmu'}
          message={
            wide
              ? 'Atur kesehatan, latihan, pengingat, dan akunmu dari menu.'
              : 'Atur kesehatan, latihan, pengingat, dan akunmu dari menu Pengaturan.'
          }
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { gap: Spacing.one },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    padding: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.three,
  },
  bodyCard: { gap: Spacing.two },
  body: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 44 },
  bodyInfo: { flex: 1, gap: Spacing.one },
  fact: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: Spacing.two },
  goalRow: { flexDirection: 'row', gap: Spacing.two },
  statColumn: { flex: 1, minWidth: 0 },
  goalValue: { fontFamily: FontFamily.headingBold, fontSize: 20, lineHeight: 24 },
  weekSummary: { gap: Spacing.one },
  weighButton: {
    minHeight: 44,
    borderRadius: CardRadius,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  settings: { gap: Spacing.one },
  settingsRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  pressed: { opacity: 0.6 },
  weekCard: { minHeight: 44, borderRadius: 8, justifyContent: 'center' },
  weekCardOpen: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.two },
  weekCardClosed: { alignItems: 'center' },
  weekContent: { width: CARD_CONTENT, gap: Spacing.one },
  weekRow: { gap: Spacing.one },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  ring: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  // Busur mulai dari arah jam 12.
  ringStart: { transform: [{ rotate: '-90deg' }] },
  ringText: { fontSize: 12, lineHeight: 16 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
