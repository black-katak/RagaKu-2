import { Ionicons } from '@expo/vector-icons';
import { Fragment, useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

export type RailItem = { key: string; label: string; icon: ComponentProps<typeof Ionicons>['name'] };
export type RailGroup = { title?: string; items: RailItem[]; bottom?: boolean };

/** Isi kustom rail; tahu status buka/tutup. */
export type RailSlot = (expanded: boolean) => ReactNode;

type ProfileRailProps = {
  groups: RailGroup[];
  /** Dirender setelah grup biasa, sebelum footer. */
  extra?: RailSlot;
  /** Menggantikan grup `bottom`. */
  footer?: RailSlot;
  active: string;
  onSelect: (key: string) => void;
  children: ReactNode;
};

/** Lebar minimum layar yang memakai rail; di bawahnya Profil tampil sebagai halaman biasa. */
export const WIDE = 768;
const CLOSED_WIDTH = 64;
const OPEN_WIDTH = 232;
const ICON_PAD = 12;
const LABEL_WIDTH = OPEN_WIDTH - 1 - Spacing.two * 2 - ICON_PAD * 2 - 22 - ICON_PAD;

/** Sidebar kiri untuk layar lebar: rail ikon yang bisa dibuka jadi menu berlabel, dengan panel isi di kanan. */
export function ProfileRail({ groups, extra, footer, active, onSelect, children }: ProfileRailProps) {
  const [open, setOpen] = useState(true);

  return (
    <View style={styles.root}>
      <View style={styles.rail}>
        <Menu
          groups={groups}
          extra={extra}
          footer={footer}
          active={active}
          expanded={open}
          onToggle={() => setOpen((o) => !o)}
          onPick={onSelect}
        />
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

type MenuProps = {
  groups: RailGroup[];
  extra?: RailSlot;
  footer?: RailSlot;
  active: string;
  expanded: boolean;
  onToggle: () => void;
  onPick: (key: string) => void;
};

function Menu({ groups, extra, footer, active, expanded, onToggle, onPick }: MenuProps) {
  const theme = useTheme();
  const target = expanded ? OPEN_WIDTH : CLOSED_WIDTH;
  const [width] = useState(() => new Animated.Value(target));

  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        width.setValue(target);
        return;
      }
      Animated.timing(width, {
        toValue: target,
        duration: 200,
        easing: Easing.out(Easing.cubic),
        // Lebar tidak didukung native driver.
        useNativeDriver: false,
      }).start();
    });
    return () => {
      cancelled = true;
    };
  }, [target, width]);

  const visible = groups.filter((g) => g.items.length > 0);
  const main = visible.filter((g) => !g.bottom);
  const bottom = visible.filter((g) => g.bottom);

  const renderGroup = (group: RailGroup, divide: boolean) => (
    <Fragment key={group.title ?? group.items[0].key}>
      {divide ? (
        <View style={[styles.divider, !expanded && styles.dividerShort, { backgroundColor: theme.border }]} />
      ) : null}
      {expanded && group.title ? (
        <ThemedText type="small" themeColor="textMuted" numberOfLines={1} style={styles.groupTitle}>
          {group.title}
        </ThemedText>
      ) : null}
      {group.items.map((item) => (
        <RailButton
          key={item.key}
          icon={item.icon}
          label={item.label}
          expanded={expanded}
          selected={item.key === active}
          onPress={() => onPick(item.key)}
        />
      ))}
    </Fragment>
  );

  return (
    <Animated.View
      style={[styles.menu, { width, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Tutup menu' : 'Buka menu'}
        accessibilityState={{ expanded }}
        style={({ pressed }) => [styles.toggle, expanded && styles.toggleOpen, pressed && styles.pressed]}>
        <Ionicons name={expanded ? 'chevron-back' : 'chevron-forward'} size={20} color={theme.text} />
      </Pressable>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.groups}
        keyboardShouldPersistTaps="handled">
        <View style={styles.stack}>
          {main.map((g, i) => renderGroup(g, i > 0 && !expanded))}
          {extra ? (
            <>
              <View style={[styles.divider, !expanded && styles.dividerShort, { backgroundColor: theme.border }]} />
              {extra(expanded)}
            </>
          ) : null}
        </View>
        <View style={styles.stack}>
          {footer ? (
            <>
              <View style={[styles.divider, !expanded && styles.dividerShort, { backgroundColor: theme.border }]} />
              {footer(expanded)}
            </>
          ) : (
            bottom.map((g) => renderGroup(g, true))
          )}
        </View>
      </ScrollView>
    </Animated.View>
  );
}

type RailButtonProps = {
  label: string;
  expanded: boolean;
  selected?: boolean;
  onPress: () => void;
  icon?: RailItem['icon'];
  /** Menggantikan ikon (lingkaran 36px), mis. inisial akun. */
  leading?: ReactNode;
  sublabel?: string;
  accessibilityLabel?: string;
};

/** Item menu rail. Dipakai grup biasa dan slot `extra`/`footer`. */
export function RailButton({
  label,
  expanded,
  selected = false,
  onPress,
  icon,
  leading,
  sublabel,
  accessibilityLabel,
}: RailButtonProps) {
  const theme = useTheme();
  const scheme = useColorScheme();
  // Putih di atas primary gelap hanya 3.7:1, jadi tema gelap memakai warna latar (5.0:1).
  const activeInk = scheme === 'dark' ? theme.background : '#FFFFFF';
  const ink = selected ? activeInk : theme.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.item,
        leading ? styles.itemLeading : null,
        selected && { backgroundColor: theme.primary },
        pressed && styles.pressed,
      ]}>
      {leading ?? (icon ? <Ionicons name={icon} size={22} color={selected ? activeInk : theme.textSecondary} /> : null)}
      {expanded ? (
        sublabel ? (
          <View style={styles.label}>
            <ThemedText type="smallBold" numberOfLines={1} style={{ color: ink }}>
              {label}
            </ThemedText>
            <ThemedText type="small" numberOfLines={1} style={{ color: selected ? activeInk : theme.textSecondary }}>
              {sublabel}
            </ThemedText>
          </View>
        ) : (
          <ThemedText type="smallBold" numberOfLines={1} style={[styles.label, { color: ink }]}>
            {label}
          </ThemedText>
        )
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  // Menempel ke header, tepi kiri, dan tab bar. Tab bar Android tidak menimpa isi, jadi tanpa jarak.
  rail: { marginBottom: Platform.OS === 'android' ? 0 : BottomTabInset },
  body: { flex: 1, minWidth: 0 },
  menu: {
    flex: 1,
    overflow: 'hidden',
    padding: Spacing.two,
    borderRightWidth: 1,
  },
  toggle: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  toggleOpen: { alignSelf: 'flex-end' },
  groups: { flexGrow: 1, justifyContent: 'space-between', paddingTop: Spacing.two },
  stack: { gap: Spacing.one },
  divider: { height: 1, marginVertical: Spacing.one },
  dividerShort: { width: 24, alignSelf: 'center' },
  groupTitle: { paddingHorizontal: ICON_PAD, paddingTop: Spacing.two, paddingBottom: Spacing.one },
  item: {
    minHeight: 44,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ICON_PAD,
    paddingHorizontal: ICON_PAD,
    overflow: 'hidden',
  },
  // Lingkaran 36px di rail tertutup (46px isi): sisa 10px dibagi dua, label tetap selebar LABEL_WIDTH.
  itemLeading: { paddingHorizontal: 5, paddingVertical: 4 },
  // Lebar tetap supaya label dipotong oleh panel selama lebar beranimasi, bukan terlipat.
  label: { width: LABEL_WIDTH, flexShrink: 0 },
  pressed: { opacity: 0.6 },
});
