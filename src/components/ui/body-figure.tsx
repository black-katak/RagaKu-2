import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

type BodyFigureProps = {
  /** BMI yang digambar. Badan melebar dari sekitar BMI 17 sampai 36. */
  bmi: number;
  /** BMI awal animasi saat pertama tampil, mis. untuk efek "dari gemuk ke kurus". */
  from?: number;
  color: string;
  height?: number;
  /** Lama animasi tiap perubahan, dalam milidetik. */
  duration?: number;
};

/** 0 untuk badan kurus (BMI 17), 1 untuk badan besar (BMI 36 ke atas). */
function girth(bmi: number) {
  return Math.min(1, Math.max(0, (bmi - 17) / 19));
}

/**
 * Figur badan sederhana yang melebar atau menyempit mengikuti BMI (BMI 17 sampai 36).
 * Perubahan BMI dianimasikan; bila pengguna mematikan animasi di HP, langsung berubah.
 */
export function BodyFigure({ bmi, from, color, height = 120, duration = 600 }: BodyFigureProps) {
  const theme = useTheme();
  const [value] = useState(() => new Animated.Value(girth(from ?? bmi)));
  const [g, setG] = useState(girth(from ?? bmi));

  useEffect(() => {
    const id = value.addListener(({ value: v }) => setG(v));
    return () => value.removeListener(id);
  }, [value]);

  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        value.setValue(girth(bmi));
        return;
      }
      Animated.timing(value, {
        toValue: girth(bmi),
        duration,
        easing: Easing.inOut(Easing.cubic),
        // Nilai dipakai untuk menggambar ulang SVG di JS, jadi tidak bisa memakai native driver.
        useNativeDriver: false,
      }).start();
    });
    return () => {
      cancelled = true;
    };
  }, [bmi, duration, value]);

  const shoulder = 15 + 10 * g;
  const belly = 11 + 30 * g;
  const waist = 11 + 20 * g;
  const arm = 7 + 6 * g;
  const leg = 10 + 11 * g;
  const legGap = 5 + 8 * g;
  const torso =
    `M ${50 - shoulder} 42 ` +
    `Q 50 36 ${50 + shoulder} 42 ` +
    `Q ${50 + belly + 2} 70 ${50 + waist} 98 ` +
    `L ${50 - waist} 98 ` +
    `Q ${50 - belly - 2} 70 ${50 - shoulder} 42 Z`;
  const armPath = (side: 1 | -1) =>
    `M ${50 + side * (shoulder - 1)} 46 L ${50 + side * (shoulder + 5 + 7 * g)} 96`;
  const legPath = (side: 1 | -1) => `M ${50 + side * legGap} 96 L ${50 + side * (legGap + 2 + 3 * g)} 168`;

  return (
    <Svg width={(height * 100) / 180} height={height} viewBox="0 0 100 180">
      <Circle cx={50} cy={20} r={13} fill={color} />
      <Path d={armPath(-1)} stroke={color} strokeWidth={arm} strokeLinecap="round" />
      <Path d={armPath(1)} stroke={color} strokeWidth={arm} strokeLinecap="round" />
      <Path d={legPath(-1)} stroke={color} strokeWidth={leg} strokeLinecap="round" />
      <Path d={legPath(1)} stroke={color} strokeWidth={leg} strokeLinecap="round" />
      {/* Garis tepi sewarna latar memisahkan lengan dari badan, supaya lebar perut terlihat. */}
      <Path d={torso} fill={color} stroke={theme.backgroundElement} strokeWidth={3} />
    </Svg>
  );
}
