import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type SliderProps = {
  value: number;
  min: number;
  max: number;
  step: number;
  /** Dibacakan pembaca layar, mis. "Target berat". */
  label: string;
  /** Nilai dalam kata, mis. "66 kg". */
  valueText: string;
  onChange: (value: number) => void;
};

const THUMB = 22;

/** Penggeser satu nilai. Bisa diseret, diketuk, atau diubah lewat pembaca layar. */
export function Slider({ value, min, max, step, label, valueText, onChange }: SliderProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const span = max - min || 1;
  const fraction = Math.min(1, Math.max(0, (value - min) / span));
  const usable = Math.max(0, width - THUMB);

  const set = (next: number) => {
    const snapped = Math.round(next / step) * step;
    const clamped = Math.min(max, Math.max(min, Math.round(snapped * 10) / 10));
    if (clamped !== value) onChange(clamped);
  };
  // Anak-anaknya pointerEvents="none", jadi locationX selalu relatif ke wadah ini.
  const fromX = (x: number) => set(min + (usable ? (x - THUMB / 2) / usable : 0) * span);

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value, text: valueText }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => set(value + (e.nativeEvent.actionName === 'increment' ? step : -step))}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      // Jangan sampai ScrollView mengambil alih saat sedang menggeser.
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => fromX(e.nativeEvent.locationX)}
      onResponderMove={(e) => fromX(e.nativeEvent.locationX)}
      style={styles.wrap}>
      <View pointerEvents="none" style={[styles.track, { backgroundColor: theme.border }]}>
        <View style={[styles.fill, { width: THUMB / 2 + fraction * usable, backgroundColor: theme.primary }]} />
      </View>
      <View
        pointerEvents="none"
        style={[
          styles.thumb,
          { left: fraction * usable, backgroundColor: theme.primary, borderColor: theme.backgroundElement },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 44, justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6 },
  thumb: { position: 'absolute', top: (44 - THUMB) / 2, width: THUMB, height: THUMB, borderRadius: THUMB / 2, borderWidth: 3 },
});
