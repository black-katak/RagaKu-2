/** Bagian formulir yang dipakai di setup dan di Profil. */
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { Notice } from '@/components/ui/notice';
import { NumberField } from '@/components/ui/number-field';
import { OptionRow } from '@/components/ui/option-row';
import { PillButton } from '@/components/ui/pill-button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  GOAL_OPTIONS,
  HEIGHT_RANGE,
  MINUTE_OPTIONS,
  PLACE_OPTIONS,
  WEIGHT_RANGE,
  type Answers,
  type MainGoal,
} from '@/lib/model';

type FormProps = { answers: Answers; onChange: (patch: Partial<Answers>) => void };

export function GoalPicker({ answers, onChange }: FormProps) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {GOAL_OPTIONS.map((o) => (
        <OptionRow
          key={o.value}
          label={o.label}
          detail={o.detail}
          selected={answers.goal === o.value}
          // Target berat lama belum tentu cocok dengan tujuan baru.
          onPress={() => answers.goal !== o.value && onChange({ goal: o.value, targetWeightKg: null })}
        />
      ))}
    </View>
  );
}

/** Ukuran figur sebelum dan sesudah; satu angka berarti satu figur. */
const GOAL_ART: Record<MainGoal, number[]> = {
  'turun-berat': [46, 40],
  'bentuk-otot': [48],
  'naik-berat': [38, 46],
  'jaga-kebugaran': [48],
};

/** Pilihan tujuan dalam kisi 2 x 2, untuk setup. */
export function GoalCards({ answers, onChange }: FormProps) {
  const theme = useTheme();
  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {GOAL_OPTIONS.map((o) => {
        const selected = answers.goal === o.value;
        const art = GOAL_ART[o.value];
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${o.label}. ${o.detail}`}
            // Target berat lama belum tentu cocok dengan tujuan baru.
            onPress={() => !selected && onChange({ goal: o.value, targetWeightKg: null })}
            style={({ pressed }) => [
              styles.goal,
              {
                borderColor: selected ? theme.primary : theme.border,
                backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement,
              },
              pressed && styles.pressed,
            ]}>
            <Ionicons
              name={selected ? 'checkmark-circle' : 'ellipse-outline'}
              size={20}
              color={selected ? theme.primary : theme.textMuted}
              style={styles.goalMark}
            />
            <View style={styles.goalArt}>
              {art.length === 2 ? (
                <>
                  <Ionicons name="man" size={art[0]} color={theme.textMuted} style={styles.before} />
                  <Ionicons name="arrow-forward" size={14} color={theme.text} />
                  <Ionicons name="man" size={art[1]} color={theme.primary} />
                </>
              ) : (
                <Ionicons name={o.value === 'bentuk-otot' ? 'body' : 'man'} size={art[0]} color={theme.primary} />
              )}
            </View>
            <ThemedText type="small" style={styles.goalLabel}>
              {o.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function BodyFields({ answers, onChange }: FormProps) {
  return (
    <>
      <NumberField label="Tinggi badan (cm)" value={answers.heightCm} {...HEIGHT_RANGE} decimal onChange={(heightCm) => onChange({ heightCm })} />
      <NumberField label="Berat badan (kg)" value={answers.weightKg} {...WEIGHT_RANGE} decimal onChange={(weightKg) => onChange({ weightKg })} />
      <View style={styles.list}>
        <ThemedText type="smallBold">Jenis kelamin untuk perhitungan</ThemedText>
        <View style={styles.chips}>
          <Chip label="Laki-laki" selected={answers.sex === 'male'} onPress={() => onChange({ sex: 'male' })} />
          <Chip label="Perempuan" selected={answers.sex === 'female'} onPress={() => onChange({ sex: 'female' })} />
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Hanya dipakai di rumus kalori dan ukuran tubuh, yang cuma punya dua versi. Pilih yang paling sesuai
          dengan tubuhmu.
        </ThemedText>
      </View>
    </>
  );
}

export function WorkoutFields({ answers, onChange }: FormProps) {
  return (
    <>
      <View style={styles.list} accessibilityRole="radiogroup">
        <ThemedText type="smallBold">Di mana kamu latihan?</ThemedText>
        {PLACE_OPTIONS.map((o) => (
          <OptionRow key={o.value} label={o.label} selected={answers.place === o.value} onPress={() => onChange({ place: o.value })} />
        ))}
      </View>
      <View style={styles.list}>
        <ThemedText type="smallBold">Berapa hari seminggu?</ThemedText>
        <View style={styles.chips}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <Chip key={n} label={String(n)} selected={answers.daysPerWeek === n} onPress={() => onChange({ daysPerWeek: n })} />
          ))}
        </View>
      </View>
      <View style={styles.list}>
        <ThemedText type="smallBold">Berapa menit sekali latihan?</ThemedText>
        <View style={styles.chips}>
          {MINUTE_OPTIONS.map((n) => (
            <Chip key={n} label={`${n} menit`} selected={answers.minutes === n} onPress={() => onChange({ minutes: n })} />
          ))}
        </View>
      </View>
    </>
  );
}

/** Berat kurang dan ingin turun berat: jelaskan, lalu tawarkan dua tujuan yang aman. */
export function UnderweightNotice({ onPick }: { onPick: (goal: MainGoal) => void }) {
  return (
    <Notice
      tone="warning"
      title="Turun berat tidak disarankan untukmu"
      message="Beratmu sudah di bawah rentang sehat untuk tinggimu, jadi RagaKu tidak membuat rencana turun berat. Pilih tujuan lain untuk lanjut.">
      <PillButton label="Jaga kebugaran" variant="outline" onPress={() => onPick('jaga-kebugaran')} />
      <PillButton label="Naik berat badan" variant="outline" onPress={() => onPick('naik-berat')} />
    </Notice>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  goal: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 112,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.two,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.one,
  },
  goalMark: { position: 'absolute', top: Spacing.one, right: Spacing.one },
  goalArt: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.one, minHeight: 50 },
  goalLabel: { textAlign: 'center' },
  before: { opacity: 0.45 },
  pressed: { opacity: 0.6 },
  list: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
