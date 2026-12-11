import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlanExercise, PlanMealSlot } from '@/lib/api';
import { currentWeek, priceLine, reusableWeek, totalMinutes } from '@/lib/model';

export function mealCalories(meal: PlanMealSlot) {
  return Math.round(meal.items.reduce((sum, item) => sum + item.calories, 0));
}

/** Catatan harga, tampilkan sekali per daftar menu. */
export function PriceNote() {
  return (
    <ThemedText type="small" themeColor="textSecondary">
      Perkiraan dari harga rata-rata nasional. Bisa beda di daerahmu.
    </ThemedText>
  );
}

/** Total harga satu hari beserta catatannya. Kosong bila tidak ada menu berharga. */
export function PriceSummary({ meals }: { meals: PlanMealSlot[] }) {
  const line = priceLine(meals);
  if (!line) return null;
  return (
    <View style={styles.price}>
      <ThemedText type="small">Harga menu {line}</ThemedText>
      <PriceNote />
    </View>
  );
}

export function ExerciseCard({ exercises, title = 'Latihan' }: { exercises: PlanExercise[]; title?: string }) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <ThemedText type="smallBold">{title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {totalMinutes(exercises)} menit
        </ThemedText>
      </View>
      {exercises.map((e, i) => (
        <View key={`${i}-${e.name}`} style={styles.row}>
          <View style={styles.flex}>
            <ThemedText>{e.name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Intensitas {e.intensity}
            </ThemedText>
          </View>
          <ThemedText type="small">{e.sets && e.reps ? `${e.sets} x ${e.reps}` : `${e.duration_min} menit`}</ThemedText>
        </View>
      ))}
    </Card>
  );
}

type MealCardProps = {
  meals: PlanMealSlot[];
  targetCalories: number;
  eaten?: number[];
  /** Tanpa ini daftar hanya bisa dibaca. */
  onToggle?: (index: number) => void;
  onDetail?: (index: number) => void;
};

export function MealCard({ meals, targetCalories, eaten = [], onToggle, onDetail }: MealCardProps) {
  const theme = useTheme();
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <ThemedText type="smallBold">Makan</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Target {targetCalories} kkal
        </ThemedText>
      </View>
      {meals.map((meal, i) => {
        const done = eaten.includes(i);
        return (
          <View key={`${i}-${meal.slot}`} style={styles.row}>
            <Pressable
              onPress={() => onToggle?.(i)}
              disabled={!onToggle}
              accessibilityRole={onToggle ? 'checkbox' : undefined}
              accessibilityState={onToggle ? { checked: done } : undefined}
              accessibilityLabel={onToggle ? `${meal.slot}, sudah dimakan` : undefined}
              style={styles.meal}>
              {onToggle ? (
                <Ionicons
                  name={done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={done ? theme.primary : theme.textMuted}
                />
              ) : null}
              <View style={styles.flex}>
                <ThemedText style={styles.slot}>{meal.slot}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {meal.items.map((item) => item.name).join(', ')} ({mealCalories(meal)} kkal{priceLine([meal]) ? `, ${priceLine([meal])}` : ''})
                </ThemedText>
              </View>
            </Pressable>
            {onDetail ? (
              <Pressable
                onPress={() => onDetail(i)}
                accessibilityRole="button"
                accessibilityLabel={`Detail ${meal.slot}`}
                style={styles.detail}>
                <ThemedText type="smallBold" themeColor="link">
                  Detail
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
        );
      })}
      <PriceSummary meals={meals} />
    </Card>
  );
}

/** Keadaan pembuatan rencana: sedang dibuat, atau gagal beserta jalan keluarnya. */
export function PlanJobStatus() {
  const { data, today, session, planJob, generatePlan, reusePlan } = useApp();
  if (planJob.status === 'loading') {
    return (
      <Notice
        title="Menyusun rencana minggu ini"
        message="Coach menyusun latihan dan menu 7 hari sesuai targetmu. Ini bisa memakan waktu sekitar dua menit. Kamu boleh pindah layar, prosesnya tetap jalan.">
        <PillButton label="Menyusun" loading />
      </Notice>
    );
  }
  if (planJob.status === 'error') {
    return (
      <Notice tone="warning" title={planJob.title} message={planJob.message}>
        {planJob.guestLimit && !session ? (
          <PillButton label="Daftar" onPress={() => router.push('/registrasi')} />
        ) : (
          <PillButton label="Coba lagi" onPress={() => void generatePlan()} />
        )}
        {reusableWeek(data, today) ? <TextLink label="Pakai rencana terakhir" onPress={reusePlan} /> : null}
        {currentWeek(data, today) ? <TextLink label="Tetap pakai rencana sekarang" onPress={reusePlan} /> : null}
      </Notice>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.three },
  flex: { flex: 1 },
  price: { gap: 2 },
  meal: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 44 },
  slot: { textTransform: 'capitalize' },
  detail: { minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' },
});
