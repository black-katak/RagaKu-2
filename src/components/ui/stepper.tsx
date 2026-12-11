import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type StepStatus = 'done' | 'active' | 'todo';

export type StepItem = {
  label: string;
  status: StepStatus;
  /** Langkah yang tidak ditanyakan: tidak bisa diketuk dan dibacakan sebagai dilewati. */
  skipped?: boolean;
};

const STATUS_TEXT: Record<StepStatus, string> = { done: 'selesai', active: 'sedang diisi', todo: 'belum' };

/** Langkah selesai bisa diketuk untuk kembali; langkah aktif dan belum dicapai tidak. */
export function Stepper({ steps, onSelect }: { steps: StepItem[]; onSelect: (index: number) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {steps.map((step, i) => {
        const { status } = step;
        const tappable = status === 'done';
        const leftOn = steps[i - 1]?.status === 'done';
        const rightOn = status === 'done';
        const filled = status !== 'todo';
        const text = step.skipped ? 'tidak ditanyakan' : STATUS_TEXT[status];
        return (
          <Pressable
            key={step.label}
            disabled={!tappable}
            onPress={() => onSelect(i)}
            accessibilityRole={tappable ? 'button' : undefined}
            accessibilityState={{ selected: status === 'active', disabled: !tappable }}
            accessibilityLabel={`Langkah ${i + 1} dari ${steps.length}, ${step.label}, ${text}`}
            style={({ pressed }) => [styles.cell, pressed && styles.pressed]}>
            <View style={styles.track}>
              <View style={[styles.line, { backgroundColor: i > 0 ? (leftOn ? theme.primary : theme.border) : 'transparent' }]} />
              <View
                style={[
                  styles.circle,
                  filled
                    ? { backgroundColor: theme.primary, borderColor: theme.primary }
                    : { backgroundColor: 'transparent', borderColor: theme.border },
                ]}>
                {status === 'done' ? (
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                ) : (
                  <ThemedText type="smallBold" style={{ color: filled ? '#FFFFFF' : theme.textSecondary }}>
                    {i + 1}
                  </ThemedText>
                )}
              </View>
              <View
                style={[
                  styles.line,
                  { backgroundColor: i < steps.length - 1 ? (rightOn ? theme.primary : theme.border) : 'transparent' },
                ]}
              />
            </View>
            <ThemedText
              type="small"
              themeColor={status === 'todo' ? 'textSecondary' : 'text'}
              style={[styles.label, status === 'active' && styles.labelActive]}>
              {step.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, minHeight: 44, alignItems: 'center', gap: Spacing.one },
  track: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  line: { flex: 1, height: 2 },
  circle: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, lineHeight: 16, textAlign: 'center', paddingHorizontal: 2 },
  labelActive: { fontWeight: '700' },
  pressed: { opacity: 0.6 },
});
