/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0F172A',
    background: '#F8F9FF',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E6F5F3',
    textSecondary: '#475569',
    textMuted: '#64748B',
    border: '#E2E8F0',
    primary: '#0F766E',
    primaryDark: '#027A74',
    accent: '#06B6D4',
    warning: '#B45309',
    warningSurface: '#FFF7ED',
    danger: '#B91C1C',
    info: '#134E4A',
    link: '#0F766E',
  },
  dark: {
    text: '#F8FAFC',
    background: '#0B1120',
    backgroundElement: '#161D2E',
    backgroundSelected: '#1B2A2B',
    textSecondary: '#94A3B8',
    textMuted: '#8291A8',
    border: '#243044',
    primary: '#0D9488',
    primaryDark: '#0D9488',
    accent: '#22D3EE',
    warning: '#FB923C',
    warningSurface: '#2A1C0F',
    danger: '#F87171',
    info: '#5EEAD4',
    link: '#5EEAD4',
  },
} as const;

/** Figma spec fonts: Barlow Condensed for headings/numbers, Plus Jakarta Sans for body/labels. */
export const FontFamily = {
  headingBold: 'BarlowCondensed_700Bold',
  headingExtraBold: 'BarlowCondensed_800ExtraBold',
  headingSemiBold: 'BarlowCondensed_600SemiBold',
  bodyRegular: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

// Web nav moved to a top bar (see app-tabs.web.tsx) -- there's no bottom tab
// bar to clear on web, so web gets 0. iOS/Android keep their native bottom
// tab bar inset.
export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 0 }) ?? 0;
// Lebar maksimum kolom konten (dipakai di scrollContent setiap layar, bersama
// width: '100%' + alignSelf: 'center').
//
// PENTING: pembungkus ScrollView-nya HARUS punya lebar yang pasti. Kalau induk
// ScrollView memakai alignItems: 'center' (tanpa width eksplisit), lebar
// ScrollView jadi shrink-to-fit alias tak tentu, sehingga width: '100%' di
// scrollContent tidak bisa di-resolve. Yoga lalu mengukur kontennya tanpa batas
// lebar, dan hasilnya dijepit ke angka di bawah ini -- layar jadi di-layout
// selebar 800dp di HP ~360-411dp, jadi terpotong di kanan. Di web tidak kelihatan
// karena shrink-to-fit CSS selalu dibatasi lebar yang tersedia.
export const MaxContentWidth = 800;

export const CardRadius = 16;
export const PillRadius = 24;

/** Fixed dark surface for photo/video-style overlay cards, independent of light/dark theme. */
export const OverlaySurface = '#0F172A';

export const CardShadow = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  android: {
    elevation: 2,
  },
  default: {},
});
