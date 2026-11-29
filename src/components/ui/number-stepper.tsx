import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontFamily, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type NumberStepperProps = {
  label: string;
  value: number;
  unit: string;
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function NumberStepper({
  label,
  value,
  unit,
  step = 1,
  min = 0,
  max = 999,
  onChange,
}: NumberStepperProps) {
  const theme = useTheme();
  // Draft stays a string while editing so the user can clear digits before
  // typing a new value; it only commits (clamped) on blur/submit.
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (text: string) => {
    const parsed = Number(text.replace(',', '.'));
    if (text.trim() !== '' && Number.isFinite(parsed)) {
      onChange(+clamp(parsed, min, max).toFixed(1));
    }
    setDraft(null);
  };

  const decrement = () => onChange(+clamp(value - step, min, max).toFixed(1));
  const increment = () => onChange(+clamp(value + step, min, max).toFixed(1));

  return (
    <View style={styles.row}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.label}>
        {label}
      </ThemedText>

      <View style={styles.controlRow}>
        <Pressable
          onPress={decrement}
          accessibilityRole="button"
          accessibilityLabel={`Kurangi ${label}`}
          style={({ pressed }) => [
            styles.circleButton,
            { backgroundColor: theme.background, borderColor: theme.border },
            pressed && styles.circlePressed,
          ]}>
          <Ionicons name="remove" size={20} color={theme.text} />
        </Pressable>

        <View style={styles.valueBlock}>
          <TextInput
            value={draft ?? String(value)}
            onChangeText={setDraft}
            onFocus={() => setDraft(String(value))}
            onBlur={() => draft !== null && commit(draft)}
            onSubmitEditing={(e) => commit(e.nativeEvent.text)}
            keyboardType="decimal-pad"
            selectTextOnFocus
            textAlign="center"
            accessibilityLabel={label}
            style={[styles.value, { color: theme.text }]}
          />
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.unit}>
            {unit}
          </ThemedText>
        </View>

        <Pressable
          onPress={increment}
          accessibilityRole="button"
          accessibilityLabel={`Tambah ${label}`}
          style={({ pressed }) => [
            styles.circleButton,
            { backgroundColor: theme.background, borderColor: theme.border },
            pressed && styles.circlePressed,
          ]}>
          <Ionicons name="add" size={20} color={theme.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Spacing.two,
  },
  label: {
    letterSpacing: 0.6,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  circleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  circlePressed: {
    opacity: 0.6,
  },
  valueBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 4,
    flexShrink: 1,
    minWidth: 0,
  },
  value: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 40,
    lineHeight: 44,
    width: 72,
    padding: 0,
  },
  unit: {
    fontSize: 16,
  },
});
