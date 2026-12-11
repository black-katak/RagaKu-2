import * as Linking from 'expo-linking';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { PanelFrame } from '@/components/settings-form';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { Notice } from '@/components/ui/notice';
import { NumberStepper } from '@/components/ui/number-stepper';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, TextLink } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { cancelReminders, remindersSupported, scheduleReminder } from '@/lib/reminders';

// Nilai mengikuti expo-notifications: 1 = Minggu.
const DAYS = [
  { value: 2, label: 'Senin' },
  { value: 3, label: 'Selasa' },
  { value: 4, label: 'Rabu' },
  { value: 5, label: 'Kamis' },
  { value: 6, label: 'Jumat' },
  { value: 7, label: 'Sabtu' },
  { value: 1, label: 'Minggu' },
];

export default function PengingatScreen() {
  return <PengingatPanel />;
}

export function PengingatPanel({ embedded }: { embedded?: boolean }) {
  const { data, update } = useApp();
  const [weekdays, setWeekdays] = useState(data.reminder?.weekdays ?? []);
  const [hour, setHour] = useState(data.reminder?.hour ?? 17);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<'denied' | 'failed' | null>(null);
  const [saved, setSaved] = useState(false);

  // Tetap di panel saat tertanam; layar sendiri kembali ke Profil.
  const done = () => (embedded ? setSaved(true) : goBack('/profil'));

  if (!remindersSupported) {
    return (
      <PanelFrame embedded={embedded} title="Pengingat">
        <Notice title="Hanya di aplikasi ponsel" message="Buka RagaKu di ponselmu untuk mengatur pengingat." />
      </PanelFrame>
    );
  }

  const save = async () => {
    setSaving(true);
    const reminder = { weekdays, hour };
    const result = await scheduleReminder(reminder);
    setSaving(false);
    setSaved(false);
    if (result !== 'ok') {
      setProblem(result);
      return;
    }
    setProblem(null);
    update((d) => ({ ...d, reminder, reminderOffered: true }));
    done();
  };

  const turnOff = async () => {
    await cancelReminders();
    update((d) => ({ ...d, reminder: null }));
    done();
  };

  return (
    <PanelFrame embedded={embedded} title="Pengingat" subtitle="Pilih hari dan jam latihanmu.">
      <View style={styles.chips}>
        {DAYS.map((d) => (
          <Chip
            key={d.value}
            label={d.label}
            selected={weekdays.includes(d.value)}
            onPress={() =>
              setWeekdays(weekdays.includes(d.value) ? weekdays.filter((v) => v !== d.value) : [...weekdays, d.value])
            }
          />
        ))}
      </View>
      <NumberStepper label="Jam" value={hour} unit=".00" step={1} min={5} max={22} onChange={setHour} />
      {problem === 'denied' ? (
        <Notice tone="warning" title="Notifikasi belum diizinkan" message="Izinkan notifikasi RagaKu di pengaturan ponsel, lalu simpan lagi.">
          <TextLink label="Buka pengaturan ponsel" onPress={() => void Linking.openSettings()} />
        </Notice>
      ) : null}
      {problem === 'failed' ? <Notice tone="warning" title="Pengingat belum bisa dibuat" message="Coba lagi sebentar." /> : null}
      {saved ? <Notice title="Tersimpan" /> : null}
      <PillButton label="Simpan" loading={saving} disabled={weekdays.length === 0} onPress={save} />
      {data.reminder ? <TextLink label="Matikan pengingat" onPress={() => void turnOff()} /> : null}
      <ThemedText type="small" themeColor="textSecondary">
        Izin notifikasi baru diminta saat kamu menyimpan.
      </ThemedText>
    </PanelFrame>
  );
}

const styles = StyleSheet.create({ chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two } });
