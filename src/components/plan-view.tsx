import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlanResponse } from '@/lib/api';

const INTENSITY_COLOR: Record<string, 'primary' | 'accent' | 'warning'> = {
  ringan: 'accent',
  sedang: 'primary',
  tinggi: 'warning',
};

/** Rencana harian (target kalori, olahraga, menu makan, tips) — dipakai di chat Rencana dan halaman Rencana Hari Ini. */
export function PlanView({ plan }: { plan: PlanResponse }) {
  const theme = useTheme();
  return (
    <>
      <Card style={styles.section}>
        <View style={styles.rowBetween}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
            TARGET HARI INI
          </ThemedText>
          {plan.cached ? (
            <View style={[styles.cachedBadge, { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="small" themeColor="primary">
                dari cache
              </ThemedText>
            </View>
          ) : null}
        </View>
        <View style={styles.targetRow}>
          <ThemedText type="smallBold" style={styles.targetValue}>
            {plan.target_calories} <ThemedText type="small" themeColor="textSecondary">kkal</ThemedText>
          </ThemedText>
          <ThemedText type="smallBold" style={styles.targetValue}>
            {plan.protein_g} <ThemedText type="small" themeColor="textSecondary">g protein</ThemedText>
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {plan.plan.summary}
        </ThemedText>
      </Card>

      {/* Exercises */}
      <Card style={styles.section}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
          OLAHRAGA
        </ThemedText>
        {plan.plan.exercises.map((ex, i) => (
          <View key={`${ex.name}-${i}`} style={[styles.exerciseRow, { borderColor: theme.border }]}>
            <View style={[styles.exIndex, { backgroundColor: theme.background }]}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                {String(i + 1).padStart(2, '0')}
              </ThemedText>
            </View>
            <View style={styles.exText}>
              <ThemedText type="smallBold">{ex.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {ex.type} · {ex.duration_min} menit
              </ThemedText>
            </View>
            <View style={[styles.intensityBadge, { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="small" themeColor={INTENSITY_COLOR[ex.intensity] ?? 'primary'}>
                {ex.intensity}
              </ThemedText>
            </View>
          </View>
        ))}
      </Card>

      {/* Meals */}
      <Card style={styles.section}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
          MENU MAKAN
        </ThemedText>
        {plan.plan.meals.map((slot, si) => (
          <View key={`${slot.slot}-${si}`} style={styles.mealSlot}>
            <ThemedText type="smallBold" themeColor="primary">
              {slot.slot}
            </ThemedText>
            {slot.items.map((item, ii) => (
              <View key={`${item.name}-${ii}`} style={styles.mealItemRow}>
                <ThemedText type="small" style={styles.mealName}>
                  {item.name}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.calories} kkal · {item.protein_g} g
                </ThemedText>
              </View>
            ))}
          </View>
        ))}
      </Card>

      {plan.plan.tips.length > 0 ? (
        <Card style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
            TIPS
          </ThemedText>
          {plan.plan.tips.map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Ionicons name="bulb-outline" size={16} color={theme.primary} />
              <ThemedText type="small" themeColor="textSecondary" style={styles.tipText}>
                {tip}
              </ThemedText>
            </View>
          ))}
        </Card>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.three },
  sectionLabel: { letterSpacing: 0.4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cachedBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  targetRow: { flexDirection: 'row', gap: Spacing.four },
  targetValue: { fontFamily: FontFamily.headingBold, fontSize: 24 },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, borderTopWidth: 1, paddingTop: Spacing.two },
  exIndex: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  exText: { flex: 1, gap: 2 },
  intensityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  mealSlot: { gap: 4 },
  mealItemRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  mealName: { flex: 1 },
  tipRow: { flexDirection: 'row', gap: 8 },
  tipText: { flex: 1 },
});
