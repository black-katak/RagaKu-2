import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { OptionRow } from '@/components/ui/option-row';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AREA_OPTIONS, type BodyArea, type HealthScreening } from '@/lib/model';

/** Ukuran gambar tubuh terhadap viewBox, dan luas area ketuk tiap titik. */
const SCALE = 1.1;
const HIT = 22;

type Conditions = Pick<HealthScreening, 'isPregnant' | 'hasChronicIllness' | 'hasEatingDisorderHistory'>;
type HeartKey = 'chestPain' | 'nearFainting' | 'heartProblem' | 'heartMedication';

/** Jawaban yang sedang diisi. `null` = belum dijawab. */
export type HealthDraft = { conditions: Conditions | null; heart: Record<HeartKey, boolean | null> };

const NONE: Conditions = { isPregnant: false, hasChronicIllness: false, hasEatingDisorderHistory: false };

const CONDITIONS: { key: keyof Conditions; label: string }[] = [
  { key: 'isPregnant', label: 'Sedang hamil' },
  { key: 'hasChronicIllness', label: 'Penyakit kronis' },
  { key: 'hasEatingDisorderHistory', label: 'Riwayat gangguan makan' },
];

const HEART: { key: HeartKey; label: string }[] = [
  { key: 'chestPain', label: 'Nyeri dada saat beraktivitas?' },
  { key: 'nearFainting', label: 'Pernah pusing sampai hampir pingsan?' },
  { key: 'heartProblem', label: 'Pernah diberi tahu dokter punya masalah jantung?' },
  { key: 'heartMedication', label: 'Sedang minum obat tekanan darah atau jantung?' },
];

export function draftFromScreening(s: HealthScreening | null): HealthDraft {
  return {
    conditions: s
      ? { isPregnant: s.isPregnant, hasChronicIllness: s.hasChronicIllness, hasEatingDisorderHistory: s.hasEatingDisorderHistory }
      : null,
    heart: {
      chestPain: s?.chestPain ?? null,
      nearFainting: s?.nearFainting ?? null,
      heartProblem: s?.heartProblem ?? null,
      heartMedication: s?.heartMedication ?? null,
    },
  };
}

/** Jawaban lengkap, atau `null` bila masih ada yang kosong. */
export function screeningFromDraft(d: HealthDraft): HealthScreening | null {
  const { chestPain, nearFainting, heartProblem, heartMedication } = d.heart;
  if (!d.conditions || chestPain == null || nearFainting == null || heartProblem == null || heartMedication == null) {
    return null;
  }
  return { ...d.conditions, chestPain, nearFainting, heartProblem, heartMedication };
}

/** Pertanyaan kesehatan, dipakai di setup dan Profil. */
export function HealthForm({
  draft,
  injuries,
  onDraft,
  onInjuries,
}: {
  draft: HealthDraft;
  injuries: BodyArea[];
  onDraft: (value: HealthDraft) => void;
  onInjuries: (value: BodyArea[]) => void;
}) {
  const theme = useTheme();
  const { conditions } = draft;
  const none = !!conditions && !Object.values(conditions).some(Boolean);

  return (
    <>
      <View style={styles.list}>
        {CONDITIONS.map(({ key, label }) => (
          <OptionRow
            key={key}
            label={label}
            detail={key === 'hasChronicIllness' ? 'Misalnya diabetes, darah tinggi, atau asma' : undefined}
            multiple
            selected={!!conditions?.[key]}
            onPress={() => {
              const next = { ...(conditions ?? NONE), [key]: !conditions?.[key] };
              // Membatalkan pilihan terakhir bukan berarti "Tidak ada".
              onDraft({ ...draft, conditions: Object.values(next).some(Boolean) ? next : null });
            }}
          />
        ))}
        <OptionRow
          label="Tidak ada"
          multiple
          selected={none}
          onPress={() => onDraft({ ...draft, conditions: none ? null : NONE })}
        />
      </View>

      <View style={styles.list}>
        {HEART.map(({ key, label }) => (
          <View key={key} style={styles.question} accessibilityRole="radiogroup" accessibilityLabel={label}>
            <ThemedText type="small" style={styles.questionText}>
              {label}
            </ThemedText>
            <YesNo value={draft.heart[key]} onChange={(v) => onDraft({ ...draft, heart: { ...draft.heart, [key]: v } })} />
          </View>
        ))}
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={styles.injuries}>
        <ThemedText type="small" themeColor="textSecondary">
          Ketuk area yang sedang cedera (opsional)
        </ThemedText>
        <BodyMap value={injuries} onChange={onInjuries} />
        <AreaChips value={injuries} onChange={onInjuries} />
      </View>
    </>
  );
}

function YesNo({ value, onChange }: { value: boolean | null; onChange: (value: boolean) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.yesNo}>
      {([true, false] as const).map((option) => {
        const selected = value === option;
        return (
          <Pressable
            key={String(option)}
            onPress={() => onChange(option)}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={({ pressed }) => [
              styles.yesNoButton,
              {
                borderColor: selected ? theme.primary : theme.border,
                backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement,
              },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="smallBold" style={{ color: selected ? theme.primary : theme.text }}>
              {option ? 'Ya' : 'Tidak'}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Titik-titik di gambar tubuh tampak depan, dalam koordinat viewBox 100 x 170. */
const POINTS: Record<BodyArea, [number, number][]> = {
  leher: [[50, 29]],
  bahu: [[36, 35], [64, 35]],
  punggung: [[50, 56]],
  'pergelangan-tangan': [[28, 82], [72, 82]],
  pinggul: [[42, 86], [58, 86]],
  lutut: [[42.5, 119], [57.5, 119]],
  'pergelangan-kaki': [[42.5, 151], [57.5, 151]],
};

/** Gambar tubuh yang bisa diketuk. Pilihan yang sama juga ada di chip di bawahnya. */
function BodyMap({ value, onChange }: { value: BodyArea[]; onChange: (value: BodyArea[]) => void }) {
  const theme = useTheme();
  const body = theme.textMuted;
  const toggle = (area: BodyArea) =>
    onChange(value.includes(area) ? value.filter((v) => v !== area) : [...value, area]);

  return (
    // Pembaca layar memakai chip di bawahnya.
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.map}>
      <Svg width={100 * SCALE} height={170 * SCALE} viewBox="0 0 100 170">
        <Circle cx={50} cy={16} r={11} fill={body} opacity={0.35} />
        <Rect x={35} y={30} width={30} height={54} rx={9} fill={body} opacity={0.35} />
        <Rect x={23} y={32} width={10} height={52} rx={5} fill={body} opacity={0.35} />
        <Rect x={67} y={32} width={10} height={52} rx={5} fill={body} opacity={0.35} />
        <Rect x={37} y={84} width={11} height={72} rx={5} fill={body} opacity={0.35} />
        <Rect x={52} y={84} width={11} height={72} rx={5} fill={body} opacity={0.35} />
      </Svg>
      {/* Titik di atas gambar: Pressable biasa, karena onPress di SVG bermasalah di web. */}
      {(Object.keys(POINTS) as BodyArea[]).flatMap((area) =>
        POINTS[area].map(([cx, cy], i) => {
          const selected = value.includes(area);
          return (
            <Pressable
              key={`${area}-${i}`}
              onPress={() => toggle(area)}
              style={[styles.dotHit, { left: cx * SCALE - HIT / 2, top: cy * SCALE - HIT / 2 }]}>
              <View
                style={[
                  styles.dot,
                  { borderColor: theme.primary, backgroundColor: selected ? theme.primary : theme.backgroundElement },
                ]}
              />
            </Pressable>
          );
        }),
      )}
    </View>
  );
}

export function AreaChips({ value, onChange }: { value: BodyArea[]; onChange: (value: BodyArea[]) => void }) {
  return (
    <View style={styles.chips}>
      {AREA_OPTIONS.map((area) => {
        const selected = value.includes(area.value);
        return (
          <Chip
            key={area.value}
            label={area.label}
            selected={selected}
            onPress={() => onChange(selected ? value.filter((v) => v !== area.value) : [...value, area.value])}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.two },
  question: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  questionText: { flex: 1 },
  yesNo: { flexDirection: 'row', gap: Spacing.one },
  yesNoButton: {
    minWidth: 52,
    minHeight: 36,
    paddingHorizontal: Spacing.two,
    borderWidth: 1,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  divider: { height: 1 },
  injuries: { gap: Spacing.two, alignItems: 'center' },
  map: { width: 100 * SCALE, height: 170 * SCALE, marginVertical: Spacing.two },
  dotHit: { position: 'absolute', width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.two },
});
