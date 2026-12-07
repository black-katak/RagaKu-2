import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type OptionRowProps = {
  label: string;
  detail?: string;
  /** Kosongkan untuk baris navigasi/aksi (tampil panah). */
  selected?: boolean;
  multiple?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/** Baris pilihan (satu atau banyak) atau baris yang membuka layar lain. */
export function OptionRow({ label, detail, selected, multiple, disabled, onPress }: OptionRowProps) {
  const theme = useTheme();
  const isChoice = selected !== undefined;
  const icon = !isChoice
    ? 'chevron-forward'
    : multiple
      ? selected ? 'checkbox' : 'square-outline'
      : selected ? 'radio-button-on' : 'radio-button-off';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={!isChoice ? 'button' : multiple ? 'checkbox' : 'radio'}
      accessibilityState={isChoice ? { checked: selected, disabled } : { disabled }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement,
          borderColor: selected ? theme.primary : theme.border,
        },
        (pressed || disabled) && styles.dim,
      ]}>
      <View style={styles.text}>
        <ThemedText type="smallBold">{label}</ThemedText>
        {detail ? (
          <ThemedText type="small" themeColor="textSecondary">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      <Ionicons name={icon} size={isChoice ? 22 : 18} color={selected ? theme.primary : theme.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
  },
  text: { flex: 1, gap: 2 },
  dim: { opacity: 0.6 },
});
