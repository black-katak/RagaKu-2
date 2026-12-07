import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { mealCalories } from '@/components/plan-view';
import { ThemedText } from '@/components/themed-text';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { Sheet } from '@/components/ui/sheet';
import { Spacing } from '@/constants/theme';
import { api, ApiError, type PlanMealSlot } from '@/lib/api';
import type { StoredPlan } from '@/lib/model';

/** Detail satu menu, dan pengganti dengan kalori serupa. */
export function MealSheet({ plan, index, onClose }: { plan: StoredPlan; index: number; onClose: () => void }) {
  const { data, update } = useApp();
  const [option, setOption] = useState<PlanMealSlot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const meal = plan.plan.meals[index];

  const findOption = async () => {
    setLoading(true);
    setError(null);
    try {
      const calories = mealCalories(meal);
      const { proposed_plan } = await api.chat({
        message: `Ganti menu ${meal.slot} saja dengan makanan lain, sekitar ${calories} kkal. Jangan ubah bagian lain.`,
        history: [],
        answers: data.answers,
        plan: plan.plan,
      });
      const next = proposed_plan?.meals.find((m) => m.slot.toLowerCase() === meal.slot.toLowerCase());
      const similar = next && Math.abs(mealCalories(next) - calories) <= calories * 0.2;
      const different = next && next.items.some((item) => !meal.items.some((old) => old.name === item.name));
      if (similar && different) setOption({ ...next, slot: meal.slot });
      else setError('Belum ketemu menu dengan kalori serupa. Coba lagi.');
    } catch (e) {
      const limited = e instanceof ApiError && (e.code === 'guest_limit' || e.code === 'daily_limit');
      const offline = e instanceof ApiError && e.status === 0;
      setError(
        limited
          ? e.message
          : offline
            ? 'Kamu sedang offline. Menu yang sekarang tetap bisa dipakai.'
            : 'Layanan sedang sibuk. Coba lagi sebentar.',
      );
    } finally {
      setLoading(false);
    }
  };

  const apply = () => {
    if (!option) return;
    update((d) =>
      d.plan?.date === plan.date
        ? {
            ...d,
            plan: {
              ...d.plan,
              eaten: d.plan.eaten.filter((i) => i !== index),
              plan: { ...d.plan.plan, meals: d.plan.plan.meals.map((m, i) => (i === index ? option : m)) },
            },
          }
        : d,
    );
    onClose();
  };

  return (
    <Sheet visible title={meal.slot} onClose={onClose}>
      {option ? <ThemedText type="smallBold">Sekarang</ThemedText> : null}
      <MealItems meal={meal} />
      {option ? (
        <>
          <ThemedText type="smallBold">Pengganti</ThemedText>
          <MealItems meal={option} />
          <PillButton label="Terapkan" onPress={apply} />
        </>
      ) : null}
      {error ? <Notice tone="warning" title="Menu belum diganti" message={error} /> : null}
      <PillButton
        label={option ? 'Cari lagi' : error ? 'Coba lagi' : 'Ganti menu'}
        variant="outline"
        loading={loading}
        onPress={findOption}
      />
    </Sheet>
  );
}

export function MealItems({ meal }: { meal: PlanMealSlot }) {
  return (
    <View style={styles.list}>
      {meal.items.map((item, i) => (
        <View key={`${i}-${item.name}`} style={styles.row}>
          <ThemedText style={styles.name}>{item.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {Math.round(item.calories)} kkal, {Math.round(item.protein_g)} g protein
          </ThemedText>
        </View>
      ))}
      <ThemedText type="small">Total {mealCalories(meal)} kkal</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.two },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: Spacing.three },
  name: { flexShrink: 1 },
});
