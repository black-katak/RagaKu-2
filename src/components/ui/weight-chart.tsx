import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { daysBetween, formatShort } from '@/lib/dates';
import { formatNumber } from '@/lib/model';

type Point = { date: string; value: number };

type WeightChartProps = {
  points: Point[];
  unit: string;
  target?: number | null;
  /** Rentang sehat, digambar sebagai pita di latar. */
  band?: { min: number; max: number } | null;
  height?: number;
};

const AXIS = 34;
const PAD_TOP = 12;
const PAD_BOTTOM = 8;
const DOT = 6;

/** Grafik garis bertanggal: sumbu nilai, tanggal, pita sehat, garis target, dan titik yang bisa diketuk. */
export function WeightChart({ points, unit, target, band, height = 170 }: WeightChartProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(300);
  const [picked, setPicked] = useState<number | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    if (e.nativeEvent.layout.width > 0) setWidth(e.nativeEvent.layout.width);
  };

  const values = points.map((p) => p.value);
  const lo = Math.floor(Math.min(...values, target ?? Infinity) - 1);
  const hi = Math.ceil(Math.max(...values, target ?? -Infinity) + 1);
  const span = hi - lo || 1;
  const plotW = width - AXIS;
  const first = points[0].date;
  const days = Math.max(1, daysBetween(first, points[points.length - 1].date));

  // Sumbu X mengikuti tanggal, jadi jarak antar catatan terlihat apa adanya.
  const x = (date: string) =>
    AXIS + DOT + (points.length > 1 ? (daysBetween(first, date) / days) * (plotW - DOT * 2) : (plotW - DOT * 2) / 2);
  const y = (v: number) => PAD_TOP + (1 - (v - lo) / span) * (height - PAD_TOP - PAD_BOTTOM);
  const xy = points.map((p) => ({ x: x(p.date), y: y(p.value) }));
  const path = xy.map((p, i) => `${i ? 'L' : 'M'} ${p.x},${p.y}`).join(' ');
  const ticks = [hi, (hi + lo) / 2, lo];

  const shown = picked != null && points[picked] ? points[picked] : points[points.length - 1];
  const bandTop = band ? y(Math.min(hi, band.max)) : 0;
  const bandBottom = band ? y(Math.max(lo, band.min)) : 0;

  const pick = (locationX: number) => {
    let best = 0;
    xy.forEach((p, i) => {
      if (Math.abs(p.x - locationX) < Math.abs(xy[best].x - locationX)) best = i;
    });
    setPicked(best);
  };

  return (
    <View style={styles.wrap}>
      <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
        {formatShort(shown.date)}: <ThemedText type="smallBold">{formatNumber(shown.value)} {unit}</ThemedText>
        {picked == null ? ' (terakhir). Ketuk titik untuk melihat catatan lain.' : ''}
      </ThemedText>
      <View onLayout={onLayout}>
        <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
          {band && bandBottom > bandTop ? (
            <Rect x={AXIS} y={bandTop} width={plotW} height={bandBottom - bandTop} fill={theme.backgroundSelected} />
          ) : null}
          {ticks.map((t) => (
            <Line key={t} x1={AXIS} x2={width} y1={y(t)} y2={y(t)} stroke={theme.border} strokeWidth={1} />
          ))}
          {target != null ? (
            <Line x1={AXIS} x2={width} y1={y(target)} y2={y(target)} stroke={theme.warning} strokeWidth={1.5} strokeDasharray="6,5" />
          ) : null}
          <Path d={path} stroke={theme.primary} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {xy.map((p, i) => (
            <Circle
              key={points[i].date}
              cx={p.x}
              cy={p.y}
              r={i === picked ? 6 : 4.5}
              fill={i === picked ? theme.primary : theme.backgroundElement}
              stroke={theme.primary}
              strokeWidth={2.5}
            />
          ))}
        </Svg>
        {/* Label sumbu sebagai teks biasa supaya ikut font aplikasi. */}
        {ticks.map((t) => (
          <ThemedText key={t} style={[styles.tick, { top: y(t) - 8, color: theme.textMuted }]}>
            {formatNumber(t)}
          </ThemedText>
        ))}
        {target != null ? (
          <ThemedText style={[styles.targetLabel, { top: y(target) - 18, color: theme.warning }]}>
            Target {formatNumber(target)}
          </ThemedText>
        ) : null}
        <Pressable
          style={[styles.hit, { left: AXIS }]}
          onPress={(e) => pick(e.nativeEvent.locationX + AXIS)}
          accessibilityRole="adjustable"
          accessibilityLabel="Grafik berat badan"
          accessibilityValue={{ text: `${formatShort(shown.date)}, ${formatNumber(shown.value)} ${unit}` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => {
            const i = picked ?? points.length - 1;
            const next = e.nativeEvent.actionName === 'increment' ? i + 1 : i - 1;
            setPicked(Math.max(0, Math.min(points.length - 1, next)));
          }}
        />
      </View>
      <View style={[styles.dates, { marginLeft: AXIS }]}>
        <ThemedText style={[styles.date, { color: theme.textMuted }]}>{formatShort(first)}</ThemedText>
        {points.length > 2 ? (
          <ThemedText style={[styles.date, { color: theme.textMuted }]}>
            {formatShort(points[Math.floor(points.length / 2)].date)}
          </ThemedText>
        ) : null}
        <ThemedText style={[styles.date, { color: theme.textMuted }]}>{formatShort(points[points.length - 1].date)}</ThemedText>
      </View>
      {band ? (
        <View style={styles.legend}>
          <View style={[styles.swatch, { backgroundColor: theme.backgroundSelected, borderColor: theme.border }]} />
          <ThemedText style={[styles.date, { color: theme.textSecondary }]}>
            Rentang sehat {formatNumber(band.min)} sampai {formatNumber(band.max)} {unit}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  tick: { position: 'absolute', left: 0, width: AXIS - 6, textAlign: 'right', fontSize: 11, lineHeight: 16 },
  targetLabel: { position: 'absolute', right: 0, fontSize: 11, lineHeight: 16 },
  hit: { position: 'absolute', top: 0, right: 0, bottom: 0 },
  dates: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontSize: 11, lineHeight: 15 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3, borderWidth: 1 },
});
