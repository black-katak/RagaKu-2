import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, useColorScheme, useWindowDimensions, View, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

// Below this width, 4 icon+label tabs + logo overflow the viewport (fits
// comfortably down to ~640px). Stack a small label under the icon so the bar
// never clips -- this is a browser-width breakpoint for the website, unrelated
// to the native app's own bottom tab bar (see app-tabs.tsx).
const NAV_COMPACT_BREAKPOINT = 640;

// Web nav = top bar (logo left, links right), per Figma "RagaKu v2 — Web" frames.
// Native app keeps the bottom NativeTabs bar (see app-tabs.tsx) — this file is .web-only.
export default function AppTabs() {
  return (
    <Tabs>
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="hari-ini" href="/hari-ini" asChild>
            <TabButton icon="run">Hari Ini</TabButton>
          </TabTrigger>
          <TabTrigger name="progress" href="/progress" asChild>
            <TabButton icon="chart-line">Progres</TabButton>
          </TabTrigger>
          <TabTrigger name="coach" href="/coach" asChild>
            <TabButton icon="chat-outline">Coach</TabButton>
          </TabTrigger>
          <TabTrigger name="profil" href="/profil" asChild>
            <TabButton icon="account-circle-outline">Profil</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
      <TabSlot style={{ flex: 1 }} />
    </Tabs>
  );
}

type IconKey = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export function TabButton({
  children,
  isFocused,
  icon,
  ref,
  ...props
}: TabTriggerSlotProps & { icon: IconKey }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme ?? 'light'];
  const { width } = useWindowDimensions();
  const compact = width < NAV_COMPACT_BREAKPOINT;

  return (
    <Pressable
      {...props}
      // expo-router/ui types this slot's ref as RefAttributes<View>; Pressable's
      // RN 0.88 ref type is structurally compatible at runtime (it forwards to
      // the underlying View) but TS can't prove it across the two ref brands.
      ref={ref as React.Ref<React.ComponentRef<typeof Pressable>>}
      accessibilityLabel={children as string}
      style={({ pressed }) => [styles.tabItem, compact && styles.tabItemCompact, pressed && styles.pressed]}>
      <MaterialCommunityIcons
        name={icon}
        size={compact ? 22 : 18}
        color={isFocused ? colors.primary : colors.textSecondary}
      />
      <ThemedText
        type={isFocused ? 'smallBold' : 'small'}
        themeColor={isFocused ? 'primary' : 'textSecondary'}
        style={compact && styles.labelCompact}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

// Top bar per web spec: logo left, nav links right, thin bottom border, full width.
// Below NAV_COMPACT_BREAKPOINT the wordmark hides and tab labels sit under the
// icons (see TabButton) so the bar fits phone-width browsers without clipping.
export function CustomTabList(props: TabListProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme ?? 'light'];
  const { width } = useWindowDimensions();
  const compact = width < NAV_COMPACT_BREAKPOINT;

  return (
    <ThemedView type="backgroundElement" style={[styles.bar, { borderBottomColor: colors.border }]}>
      <View style={styles.inner}>
        <View style={styles.logoRow}>
          <View style={[styles.logoMark, { backgroundColor: colors.primary }]}>
            <MaterialCommunityIcons name="pulse" size={16} color="#FFFFFF" />
          </View>
          {compact ? null : (
            <>
              <ThemedText type="smallBold" style={styles.logoWord}>
                RAGAKU
              </ThemedText>
              <ThemedText type="small" themeColor="primary" style={styles.logoSuper}>
                AI
              </ThemedText>
            </>
          )}
        </View>

        <View {...props} style={[styles.links, compact && styles.linksCompact]}>
          {props.children}
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: '100%',
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth + Spacing.four * 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoMark: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWord: {
    fontSize: 15,
    letterSpacing: 0.3,
  },
  logoSuper: {
    fontSize: 10,
    fontWeight: '700',
    marginLeft: -2,
    marginTop: -6,
  },
  links: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.five,
  },
  linksCompact: {
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 44,
    minHeight: 44,
  },
  tabItemCompact: {
    flexDirection: 'column',
    gap: 0,
  },
  labelCompact: {
    fontSize: 11,
    lineHeight: 14,
  },
});
