import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, FontFamily, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'default'
    | 'title'
    | 'small'
    | 'smallBold'
    | 'subtitle'
    | 'link'
    | 'linkPrimary'
    | 'code'
    | 'screenTitle';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={[
        { color: theme[themeColor ?? (type === 'link' || type === 'linkPrimary' ? 'link' : 'text')] },
        type === 'default' && styles.default,
        type === 'title' && styles.title,
        type === 'small' && styles.small,
        type === 'smallBold' && styles.smallBold,
        type === 'subtitle' && styles.subtitle,
        type === 'link' && styles.link,
        type === 'linkPrimary' && styles.linkPrimary,
        type === 'code' && styles.code,
        type === 'screenTitle' && styles.screenTitle,
        style,
      ]}
      {...rest}
    />
  );
}

// Android menambah padding atas/bawah berdasar metrik font (includeFontPadding),
// dan Barlow Condensed ExtraBold punya kotak baris tinggi -- gabung lineHeight ketat,
// hasilnya huruf kepotong + posisi vertikal geser dibanding iOS. Matikan di Android
// untuk tipe display/judul, dan beri lineHeight lebih longgar (rasio ~1.15-1.2).
const displayText = Platform.select({ android: { includeFontPadding: false as const } }) ?? {};

const styles = StyleSheet.create({
  small: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
  },
  smallBold: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 14,
    lineHeight: 20,
  },
  default: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 16,
    lineHeight: 24,
  },
  title: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 48,
    lineHeight: 56,
    ...displayText,
  },
  subtitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 32,
    lineHeight: 38,
    ...displayText,
  },
  link: {
    fontFamily: FontFamily.bodyBold,
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    fontFamily: FontFamily.bodyBold,
    lineHeight: 30,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
  screenTitle: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 36,
    lineHeight: 42,
    textTransform: 'uppercase',
    ...displayText,
  },
});
