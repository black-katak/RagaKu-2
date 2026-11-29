import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Rect } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export type BodyZone = 'bahu-kanan' | 'bahu-kiri' | 'lutut-kanan' | 'lutut-kiri' | 'punggung';
export type BodyView = 'depan' | 'belakang';

type BodyDiagramProps = {
  view: BodyView;
  activeZones: BodyZone[];
  onToggleZone: (zone: BodyZone) => void;
};

const VIEW_WIDTH = 160;
const VIEW_HEIGHT = 320;

export function BodyDiagram({ view, activeZones, onToggleZone }: BodyDiagramProps) {
  const theme = useTheme();

  // Anatomical right/left mirrors on screen: facing the viewer (depan) puts the
  // body's right side on screen-left; viewed from behind (belakang) it does not
  // mirror, so the body's right side stays on screen-right.
  const leftShoulder: BodyZone = view === 'depan' ? 'bahu-kanan' : 'bahu-kiri';
  const rightShoulder: BodyZone = view === 'depan' ? 'bahu-kiri' : 'bahu-kanan';
  const leftKnee: BodyZone = view === 'depan' ? 'lutut-kanan' : 'lutut-kiri';
  const rightKnee: BodyZone = view === 'depan' ? 'lutut-kiri' : 'lutut-kanan';

  const isActive = (zone: BodyZone) => activeZones.includes(zone);
  const zoneColor = (zone: BodyZone) => (isActive(zone) ? theme.warning : theme.textSecondary);

  const zoneLabel: Record<BodyZone, string> = {
    'bahu-kanan': 'Bahu kanan',
    'bahu-kiri': 'Bahu kiri',
    'lutut-kanan': 'Lutut kanan',
    'lutut-kiri': 'Lutut kiri',
    punggung: 'Punggung',
  };

  return (
    <View style={styles.wrapper}>
      <Svg width={VIEW_WIDTH} height={VIEW_HEIGHT} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}>
        {/* head */}
        <Circle cx={80} cy={28} r={20} fill={theme.border} />
        {/* torso */}
        <Rect x={52} y={50} width={56} height={90} rx={20} fill={theme.border} />
        {/* shoulder markers */}
        <Circle cx={52} cy={62} r={12} fill="none" stroke={zoneColor(leftShoulder)} strokeWidth={3} />
        <Circle cx={108} cy={62} r={12} fill="none" stroke={zoneColor(rightShoulder)} strokeWidth={3} />
        {/* lower back marker, visible only from behind */}
        {view === 'belakang' ? (
          <Ellipse cx={80} cy={132} rx={22} ry={14} fill="none" stroke={zoneColor('punggung')} strokeWidth={3} />
        ) : null}
        {/* arms */}
        <Rect x={30} y={55} width={18} height={80} rx={9} fill={theme.border} />
        <Rect x={112} y={55} width={18} height={80} rx={9} fill={theme.border} />
        {/* legs */}
        <Rect x={56} y={140} width={20} height={110} rx={10} fill={theme.border} />
        <Rect x={84} y={140} width={20} height={110} rx={10} fill={theme.border} />
        {/* knee markers */}
        <Circle cx={66} cy={220} r={14} fill="none" stroke={zoneColor(leftKnee)} strokeWidth={3} />
        <Circle cx={94} cy={220} r={14} fill="none" stroke={zoneColor(rightKnee)} strokeWidth={3} />
      </Svg>

      <Pressable
        onPress={() => onToggleZone(leftShoulder)}
        accessibilityRole="button"
        accessibilityLabel={zoneLabel[leftShoulder]}
        accessibilityState={{ selected: isActive(leftShoulder) }}
        style={[styles.hotspot, { top: 44, left: 22 }]}
        hitSlop={12}>
        <ThemedText type="smallBold" style={{ color: zoneColor(leftShoulder) }}>
          {zoneLabel[leftShoulder]}
        </ThemedText>
      </Pressable>

      <Pressable
        onPress={() => onToggleZone(rightShoulder)}
        accessibilityRole="button"
        accessibilityLabel={zoneLabel[rightShoulder]}
        accessibilityState={{ selected: isActive(rightShoulder) }}
        style={[styles.hotspot, { top: 44, right: 2 }]}
        hitSlop={12}>
        <ThemedText type="smallBold" style={{ color: zoneColor(rightShoulder) }}>
          {zoneLabel[rightShoulder]}
        </ThemedText>
      </Pressable>

      {view === 'belakang' ? (
        <Pressable
          onPress={() => onToggleZone('punggung')}
          accessibilityRole="button"
          accessibilityLabel={zoneLabel.punggung}
          accessibilityState={{ selected: isActive('punggung') }}
          style={[styles.hotspot, { top: 118, left: 108 }]}
          hitSlop={12}>
          <ThemedText type="smallBold" style={{ color: zoneColor('punggung') }}>
            {zoneLabel.punggung}
          </ThemedText>
        </Pressable>
      ) : null}

      <Pressable
        onPress={() => onToggleZone(leftKnee)}
        accessibilityRole="button"
        accessibilityLabel={zoneLabel[leftKnee]}
        accessibilityState={{ selected: isActive(leftKnee) }}
        style={[styles.hotspot, { top: 208, left: 4 }]}
        hitSlop={12}>
        <ThemedText type="smallBold" style={{ color: zoneColor(leftKnee) }}>
          {zoneLabel[leftKnee]}
        </ThemedText>
      </Pressable>

      <Pressable
        onPress={() => onToggleZone(rightKnee)}
        accessibilityRole="button"
        accessibilityLabel={zoneLabel[rightKnee]}
        accessibilityState={{ selected: isActive(rightKnee) }}
        style={[styles.hotspot, { top: 208, right: 2 }]}
        hitSlop={12}>
        <ThemedText type="smallBold" style={{ color: zoneColor(rightKnee) }}>
          {zoneLabel[rightKnee]}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
  },
  hotspot: {
    position: 'absolute',
  },
});
