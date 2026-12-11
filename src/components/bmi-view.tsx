import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BodyFigure } from '@/components/ui/body-figure';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { FontFamily, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { calculateBmi, idealWeightRange, type BmiStandard } from '@/lib/health';
import { formatNumber } from '@/lib/model';

type Band = { label: string; below: number; tone: ThemeColor };

/** Kategori BMI berurutan; `below` adalah batas atas (tidak termasuk). */
const BANDS: Record<BmiStandard, Band[]> = {
  asia_pacific: [
    { label: 'Kurus', below: 18.5, tone: 'warning' },
    { label: 'Normal', below: 23, tone: 'primary' },
    { label: 'Berisiko', below: 25, tone: 'warning' },
    { label: 'Obesitas I', below: 30, tone: 'danger' },
    { label: 'Obesitas II', below: Infinity, tone: 'danger' },
  ],
  who: [
    { label: 'Kurus', below: 18.5, tone: 'warning' },
    { label: 'Normal', below: 25, tone: 'primary' },
    { label: 'Berlebih', below: 30, tone: 'warning' },
    { label: 'Obesitas', below: Infinity, tone: 'danger' },
  ],
};

export function bmiBand(bmi: number, standard: BmiStandard): Band {
  const bands = BANDS[standard];
  return bands.find((b) => bmi < b.below) ?? bands[bands.length - 1];
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Chip "BMI 31,1, Obesitas II". Warna tema gelap terlalu terang untuk teks putih, jadi teks mengikuti kontras. */
export function BmiChip({ bmi, standard, onPress }: { bmi: number; standard: BmiStandard; onPress?: () => void }) {
  const theme = useTheme();
  const band = bmiBand(bmi, standard);
  const bg = theme[band.tone];
  const ink = 1.05 / (luminance(bg) + 0.05) >= 4.5 ? '#FFFFFF' : theme.background;
  const text = `BMI ${formatNumber(bmi)}, ${band.label}`;
  const chip = (
    <View style={[styles.badge, styles.chip, { backgroundColor: bg }]}>
      <ThemedText type="smallBold" style={{ color: ink }}>
        {text}
      </ThemedText>
    </View>
  );
  if (!onPress) return <View accessible accessibilityLabel={`BMI ${formatNumber(bmi)}, kategori ${band.label}`} style={styles.chip}>{chip}</View>;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={Spacing.two}
      accessibilityRole="button"
      accessibilityLabel={`BMI ${formatNumber(bmi)}, kategori ${band.label}. Buka Progres`}
      style={styles.chip}>
      {chip}
    </Pressable>
  );
}

/** Posisi 0 sampai 1 di skala berwarna. Tiap kategori mendapat lebar yang sama. */
function scalePosition(bmi: number, standard: BmiStandard): number {
  const bands = BANDS[standard];
  const i = Math.max(0, bands.findIndex((b) => bmi < b.below));
  const low = i === 0 ? 15 : bands[i - 1].below;
  const high = bands[i].below === Infinity ? 40 : bands[i].below;
  return (i + Math.min(1, Math.max(0, (bmi - low) / (high - low)))) / bands.length;
}

/** Kartu BMI: angka, label kategori, dan skala berwarna. `target` menambah penanda kedua. */
export function BmiCard({ bmi, target, standard }: { bmi: number; target?: number | null; standard: BmiStandard }) {
  const theme = useTheme();
  const bands = BANDS[standard];
  const band = bmiBand(bmi, standard);
  return (
    <Card>
      <ThemedText type="smallBold" style={styles.label}>
        INDEKS MASSA TUBUH
      </ThemedText>
      <View style={styles.bmiRow}>
        <ThemedText style={styles.big}>{formatNumber(bmi)}</ThemedText>
        <View style={[styles.badge, { backgroundColor: theme[band.tone] }]}>
          <ThemedText type="smallBold" style={styles.badgeText}>
            {band.label}
          </ThemedText>
        </View>
      </View>
      <View
        accessible
        accessibilityLabel={`Kategori BMI: ${band.label}${target != null ? `. Target BMI ${formatNumber(target)}, ${bmiBand(target, standard).label}` : ''}`}>
        <View style={styles.markerRow}>
          {target != null ? (
            <View
              style={[styles.ring, { left: `${scalePosition(target, standard) * 100}%`, borderColor: theme.primary, backgroundColor: theme.backgroundElement }]}
            />
          ) : null}
          <View style={[styles.marker, { left: `${scalePosition(bmi, standard) * 100}%`, backgroundColor: theme.text }]} />
        </View>
        <View style={styles.scale}>
          {bands.map((b) => (
            <View key={b.label} style={styles.segment}>
              <View style={[styles.bar, { backgroundColor: theme[b.tone] }]} />
              <ThemedText numberOfLines={1} style={[styles.scaleLabel, { color: theme[b.tone] }]}>
                {b.label}
              </ThemedText>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.legend}>
        <ThemedText type="small" themeColor="textSecondary">
          Standar {standard === 'who' ? 'WHO' : 'Asia Pasifik'}
        </ThemedText>
        {target != null ? (
          <View style={styles.legendItems}>
            <View style={[styles.legendDot, { backgroundColor: theme.text }]} />
            <ThemedText type="small" themeColor="textSecondary">
              Sekarang
            </ThemedText>
            <View style={[styles.legendRing, { borderColor: theme.primary }]} />
            <ThemedText type="small" themeColor="textSecondary">
              Target
            </ThemedText>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

type TargetWeightCardProps = {
  weightKg: number;
  heightCm: number;
  standard: BmiStandard;
  target: number;
  range: { min: number; max: number };
  onChange: (kg: number) => void;
};

/** Target berat: figur sekarang dan target, penggeser, serta BMI target. */
export function TargetWeightCard({ weightKg, heightCm, standard, target, range, onChange }: TargetWeightCardProps) {
  const theme = useTheme();
  const nowBmi = calculateBmi(weightKg, heightCm);
  const targetBmi = calculateBmi(target, heightCm);
  const targetBand = bmiBand(targetBmi, standard);
  const ideal = idealWeightRange(heightCm, standard);
  return (
    <Card style={styles.card}>
      <ThemedText type="smallBold" style={styles.label}>
        TARGET BERATMU
      </ThemedText>
      <View style={styles.figures}>
        <View style={styles.figure}>
          <BodyFigure bmi={nowBmi} color={theme.textMuted} height={96} />
          <ThemedText type="small" themeColor="textSecondary">
            Sekarang
          </ThemedText>
          <ThemedText type="smallBold">{formatNumber(weightKg)} kg</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            BMI {formatNumber(nowBmi)}
          </ThemedText>
        </View>
        <Ionicons name="arrow-forward" size={24} color={theme.primary} />
        <View style={styles.figure}>
          {/* Saat pertama tampil, figur target berubah dari badan sekarang ke badan target. */}
          <BodyFigure bmi={targetBmi} from={nowBmi} color={theme.primary} height={96} duration={900} />
          <ThemedText type="small" themeColor="textSecondary">
            Target
          </ThemedText>
          <ThemedText type="smallBold" themeColor="primary">
            {formatNumber(target)} kg
          </ThemedText>
          <ThemedText type="small" style={{ color: theme[targetBand.tone] }}>
            BMI {formatNumber(targetBmi)}, {targetBand.label}
          </ThemedText>
        </View>
      </View>
      <View style={styles.sliderHead}>
        <ThemedText type="small" themeColor="textSecondary">
          Geser untuk sesuaikan target
        </ThemedText>
        <ThemedText type="smallBold" themeColor="primary">
          {formatNumber(target)} kg
        </ThemedText>
      </View>
      <Slider
        value={target}
        min={range.min}
        max={range.max}
        step={0.5}
        label="Target berat"
        valueText={`${formatNumber(target)} kg, BMI ${formatNumber(targetBmi)}`}
        onChange={onChange}
      />
      <View style={styles.ends}>
        <ThemedText type="small" themeColor="textSecondary">
          {formatNumber(range.min)} kg
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {formatNumber(range.max)} kg
        </ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Rentang sehat untuk tinggi {formatNumber(heightCm)} cm: {formatNumber(ideal.minKg)} sampai{' '}
        {formatNumber(ideal.maxKg)} kg.
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.three },
  label: { letterSpacing: 0.5 },
  bmiRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  big: { fontFamily: FontFamily.headingExtraBold, fontSize: 48, lineHeight: 54 },
  badge: { paddingHorizontal: Spacing.two, paddingVertical: 2, borderRadius: 999 },
  badgeText: { color: '#FFFFFF' },
  chip: { alignSelf: 'flex-start' },
  markerRow: { height: 14 },
  marker: { position: 'absolute', width: 8, height: 8, borderRadius: 4, marginLeft: -4, top: 3 },
  ring: { position: 'absolute', width: 14, height: 14, borderRadius: 7, marginLeft: -7, top: 0, borderWidth: 3 },
  scale: { flexDirection: 'row', gap: 2 },
  segment: { flex: 1, gap: Spacing.one, alignItems: 'center' },
  bar: { alignSelf: 'stretch', height: 6, borderRadius: 3 },
  scaleLabel: { fontSize: 10, lineHeight: 13, fontFamily: FontFamily.bodySemiBold, textAlign: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.two },
  legendItems: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendRing: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, marginLeft: Spacing.two },
  figures: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  figure: { alignItems: 'center', gap: 2 },
  sliderHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -Spacing.two },
});
