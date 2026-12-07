import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type LineChartProps = {
  data: number[];
  labels?: string[];
  targetValue?: number;
  height?: number;
};

// Jari-jari titik termasuk garis tepinya, supaya titik pertama dan terakhir tidak terpotong.
const DOT = 6;

export function LineChart({ data, labels, targetValue, height = 140 }: LineChartProps) {
  const theme = useTheme();
  // viewBox pakai lebar layout NYATA (bukan konstanta virtual) supaya skala X dan Y
  // tetap 1:1 -- viewBox virtual + preserveAspectRatio="none" bikin garis/titik
  // melebar/menyusut beda rasio per sumbu (titik lingkaran jadi oval) di device
  // dengan lebar berbeda-beda.
  const [width, setWidth] = useState(300);
  const onLayout = (event: LayoutChangeEvent) => {
    const measured = event.nativeEvent.layout.width;
    if (measured > 0) setWidth(measured);
  };

  const values = targetValue != null ? [...data, targetValue] : data;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const paddingY = height * 0.15;
  const usableHeight = height - paddingY * 2;

  const toXY = (index: number, value: number) => {
    const x = data.length > 1 ? DOT + (index / (data.length - 1)) * (width - DOT * 2) : width / 2;
    const y = height - paddingY - ((value - min) / range) * usableHeight;
    return { x, y };
  };

  const points = data.map((value, index) => toXY(index, value));
  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x},${point.y}`)
    .join(' ');

  const targetY =
    targetValue != null ? height - paddingY - ((targetValue - min) / range) * usableHeight : null;

  return (
    <View onLayout={onLayout}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {targetY != null ? (
          <Line
            x1={0}
            y1={targetY}
            x2={width}
            y2={targetY}
            stroke={theme.warning}
            strokeWidth={1.5}
            strokeDasharray="6,6"
          />
        ) : null}

        <Path d={linePath} stroke={theme.primary} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((point, index) => (
          <Circle
            key={index}
            cx={point.x}
            cy={point.y}
            r={4.5}
            fill="#FFFFFF"
            stroke={theme.primary}
            strokeWidth={2.5}
          />
        ))}
      </Svg>

      {labels && labels.length > 0 ? (
        <View style={styles.labelRow}>
          {labels.map((label) => (
            <ThemedText key={label} type="small" themeColor="textSecondary">
              {label}
            </ThemedText>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
});
