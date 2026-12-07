import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { OptionRow } from '@/components/ui/option-row';
import { Spacing } from '@/constants/theme';
import { AREA_OPTIONS, type BodyArea, type HealthScreening } from '@/lib/model';

const NONE: HealthScreening = { isPregnant: false, hasChronicIllness: false, hasEatingDisorderHistory: false };

const CONDITIONS: { key: keyof HealthScreening; label: string }[] = [
  { key: 'isPregnant', label: 'Sedang hamil' },
  { key: 'hasChronicIllness', label: 'Penyakit kronis' },
  { key: 'hasEatingDisorderHistory', label: 'Riwayat gangguan makan' },
];

/** Pertanyaan kesehatan, dipakai di setup dan Profil. `screening` null = belum dijawab. */
export function HealthForm({
  screening,
  injuries,
  onScreening,
  onInjuries,
}: {
  screening: HealthScreening | null;
  injuries: BodyArea[];
  onScreening: (value: HealthScreening | null) => void;
  onInjuries: (value: BodyArea[]) => void;
}) {
  const none = !!screening && !Object.values(screening).some(Boolean);
  return (
    <>
      <View style={styles.list}>
        {CONDITIONS.map(({ key, label }) => (
          <OptionRow
            key={key}
            label={label}
            detail={key === 'hasChronicIllness' ? 'Misalnya jantung, diabetes, darah tinggi, atau asma' : undefined}
            multiple
            selected={!!screening?.[key]}
            onPress={() => {
              const next = { ...(screening ?? NONE), [key]: !screening?.[key] };
              // Membatalkan pilihan terakhir bukan berarti "Tidak ada".
              onScreening(Object.values(next).some(Boolean) ? next : null);
            }}
          />
        ))}
        <OptionRow label="Tidak ada" multiple selected={none} onPress={() => onScreening(none ? null : NONE)} />
      </View>
      <View style={styles.list}>
        <ThemedText type="smallBold">Bagian tubuh yang cedera (opsional)</ThemedText>
        <AreaChips value={injuries} onChange={onInjuries} />
      </View>
    </>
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
