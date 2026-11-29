import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type OnboardingHeaderProps = {
  step: number;
  totalSteps: number;
  title: string;
  description?: string;
  onBack?: () => void;
};

export function OnboardingHeader({
  step,
  totalSteps,
  title,
  description,
  onBack,
}: OnboardingHeaderProps) {
  const theme = useTheme();
  const percent = Math.round((step / totalSteps) * 100);

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack ?? (() => router.back())}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={[styles.iconButton, { borderColor: theme.border }]}>
          <Ionicons name="chevron-back" size={18} color={theme.text} />
        </Pressable>

        <View style={styles.progressRow}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {step} dari {totalSteps}
          </ThemedText>
          <ThemedText type="smallBold" themeColor="primary">
            {percent}% Selesai
          </ThemedText>
        </View>
      </View>

      <View style={[styles.track, { backgroundColor: theme.border }]}>
        <View
          style={[styles.fill, { backgroundColor: theme.primary, width: `${percent}%` }]}
        />
      </View>

      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      {description ? (
        <ThemedText type="default" themeColor="textSecondary" style={styles.description}>
          {description}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.two,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  title: {
    marginTop: Spacing.three,
    fontSize: 36,
    lineHeight: 40,
  },
  description: {
    marginTop: 4,
  },
});
