/** Bagian formulir yang dipakai di setup dan di Profil. */
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { Notice } from '@/components/ui/notice';
import { NumberField } from '@/components/ui/number-field';
import { OptionRow } from '@/components/ui/option-row';
import { PillButton } from '@/components/ui/pill-button';
import { Spacing } from '@/constants/theme';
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
  list: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
