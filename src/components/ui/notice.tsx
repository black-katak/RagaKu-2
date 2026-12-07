import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type NoticeProps = { title: string; message?: string; tone?: 'info' | 'warning'; children?: ReactNode };

/** Pesan di dalam layar: apa yang terjadi, dan (lewat children) apa langkah berikutnya. */
export function Notice({ title, message, tone = 'info', children }: NoticeProps) {
  const theme = useTheme();
  const warning = tone === 'warning';
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.box, { backgroundColor: warning ? theme.warningSurface : theme.backgroundSelected }]}>
      <ThemedText type="smallBold" themeColor={warning ? 'warning' : 'text'}>
        {title}
      </ThemedText>
      {message ? (
        <ThemedText type="small" themeColor="textSecondary">
          {message}
        </ThemedText>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: Spacing.two, padding: Spacing.three, borderRadius: 12 },
});
