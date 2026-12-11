import { StyleSheet, View } from 'react-native';

import { SettingsForm } from '@/components/settings-form';
import { WorkoutFields } from '@/components/setup-forms';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { EQUIPMENT_OPTIONS, SPORT_OPTIONS } from '@/lib/model';

export default function PreferensiLatihanScreen() {
  return <LatihanPanel />;
}

export function LatihanPanel({ embedded }: { embedded?: boolean }) {
  return (
    <SettingsForm
      title="Preferensi latihan"
      embedded={embedded}
      isValid={(a) => !!a.place && a.daysPerWeek != null && a.minutes != null}>
      {(draft, change) => (
        <>
          <WorkoutFields answers={draft} onChange={change} />
          {draft.place === 'rumah-dengan-alat' ? (
            <ChipGroup
              label="Alat di rumah"
              options={EQUIPMENT_OPTIONS}
              value={draft.equipment}
              onChange={(equipment) => change({ equipment })}
            />
          ) : null}
          <ChipGroup
            label="Olahraga favorit"
            options={SPORT_OPTIONS}
            value={draft.sports}
            onChange={(sports) => change({ sports })}
          />
          <TextField
            label="Catatan makan"
            placeholder="Misalnya halal, alergi kacang"
            value={draft.dietNotes}
            maxLength={200}
            onChangeText={(dietNotes) => change({ dietNotes })}
          />
          <TextField
            label="Yang Coach ingat"
            placeholder="Kosong"
            value={draft.coachNote}
            maxLength={500}
            onChangeText={(coachNote) => change({ coachNote })}
          />
        </>
      )}
    </SettingsForm>
  );
}

type ChipGroupProps = { label: string; options: string[]; value: string[]; onChange: (value: string[]) => void };

function ChipGroup({ label, options, value, onChange }: ChipGroupProps) {
  return (
    <View style={styles.group}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <View style={styles.chips}>
        {options.map((o) => (
          <Chip
            key={o}
            label={o}
            selected={value.includes(o)}
            onPress={() => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
