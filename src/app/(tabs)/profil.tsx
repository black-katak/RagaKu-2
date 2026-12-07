import { router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { OptionRow } from '@/components/ui/option-row';
import { Screen } from '@/components/ui/screen';
import { AREA_OPTIONS, formatNumber, GOAL_OPTIONS, PLACE_OPTIONS, screeningBlocked } from '@/lib/model';
import { remindersSupported } from '@/lib/reminders';

export default function ProfilScreen() {
  const { data, session, unsynced } = useApp();
  const { answers, reminder } = data;
  const blocked = screeningBlocked(answers.screening);
  const injuries = AREA_OPTIONS.filter((a) => answers.injuries.includes(a.value)).map((a) => a.label.toLowerCase());
  const goal = GOAL_OPTIONS.find((g) => g.value === answers.goal)?.label;
  const place = PLACE_OPTIONS.find((p) => p.value === answers.place)?.label;

  return (
    <Screen tab title="Profil" subtitle={session ? session.name || session.email : 'Tanpa akun'}>
      {unsynced ? (
        <ThemedText type="small" themeColor="warning">
          Belum tersinkron
        </ThemedText>
      ) : null}
      {answers.screening?.hasEatingDisorderHistory ? null : (
        <OptionRow
          label="Tujuan dan data tubuh"
          detail={[goal, answers.heightCm && `${formatNumber(answers.heightCm)} cm`, answers.weightKg && `${formatNumber(answers.weightKg)} kg`]
            .filter(Boolean)
            .join(', ')}
          onPress={() => router.push('/pengaturan/data-tubuh')}
        />
      )}
      <OptionRow
        label="Kesehatan"
        detail={`${blocked ? 'Mode Pantau aktif' : 'Tidak ada kondisi khusus'}${injuries.length ? `. Cedera: ${injuries.join(', ')}` : ''}`}
        onPress={() => router.push('/pengaturan/kesehatan')}
      />
      {blocked ? null : (
        <OptionRow
          label="Preferensi latihan"
          detail={`${place ?? ''}, ${answers.daysPerWeek} hari seminggu, ${answers.minutes} menit`}
          onPress={() => router.push('/pengaturan/latihan')}
        />
      )}
      {blocked || !remindersSupported ? null : (
        <OptionRow
          label="Pengingat"
          detail={reminder ? `${reminder.weekdays.length} hari seminggu, pukul ${reminder.hour}.00` : 'Mati'}
          onPress={() => router.push('/pengaturan/pengingat')}
        />
      )}
      <OptionRow
        label="Akun dan data"
        detail={session ? session.email : 'Daftar, masuk, atau hapus data'}
        onPress={() => router.push('/pengaturan/akun')}
      />
    </Screen>
  );
}
