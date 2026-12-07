import { router } from 'expo-router';
import { useState } from 'react';

import { useApp } from '@/components/app-data';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/screen';
import { WeightSheet } from '@/components/weight-sheet';
import { addDays, daysBetween, weekStart } from '@/lib/dates';
import { workoutDaysInWeek } from '@/lib/model';
import { remindersSupported } from '@/lib/reminders';

/** Paling banyak satu ajakan di Hari Ini. Tidak dipakai di Mode Pantau. */
export function TodayCard() {
  const { data, today, session, update } = useApp();
  const [weighing, setWeighing] = useState(false);
  const monday = weekStart(today);
  const trained = data.workouts.length > 0;
  const doneToday = data.workouts.some((w) => w.date === today);

  if (data.comebackDate === today && !doneToday) {
    return (
      <Notice
        title="Mulai pelan-pelan lagi"
        message="Senang kamu kembali. Rencana baru hari ini dibuat lebih singkat dan ringan."
      />
    );
  }

  if (remindersSupported && trained && !data.reminder && !data.reminderOffered) {
    const seen = () => update((d) => ({ ...d, reminderOffered: true }));
    return (
      <Notice title="Mau diingatkan latihan?" message="Pilih hari dan jamnya. Bisa dimatikan kapan saja.">
        <PillButton
          label="Atur pengingat"
          variant="outline"
          onPress={() => {
            seen();
            router.push('/pengaturan/pengingat');
          }}
        />
        <TextLink label="Tidak usah" onPress={seen} />
      </Notice>
    );
  }

  if (trained && !session && !data.accountOffered) {
    const seen = () => update((d) => ({ ...d, accountOffered: true }));
    return (
      <Notice title="Simpan progresmu" message="Datamu hanya ada di ponsel ini. Dengan akun, datamu tetap ada saat ganti ponsel.">
        <PillButton
          label="Daftar"
          variant="outline"
          onPress={() => {
            seen();
            router.push('/registrasi');
          }}
        />
        <TextLink label="Nanti saja" onPress={seen} />
      </Notice>
    );
  }

  if ((data.setupDate && data.setupDate < monday && data.weeklySeen !== monday) || weighing) {
    const days = workoutDaysInWeek(data, addDays(monday, -7));
    const seen = () => update((d) => ({ ...d, weeklySeen: monday }));
    return (
      <>
        <Notice
          title="Ringkasan minggu lalu"
          message={
            days > 0
              ? `Kamu latihan ${days} hari dari target ${data.answers.daysPerWeek} hari. Yuk catat beratmu minggu ini.`
              : 'Minggu baru, mulai dari satu sesi dulu. Yuk catat beratmu minggu ini.'
          }>
          <PillButton label="Catat berat" variant="outline" onPress={() => setWeighing(true)} />
          <TextLink label="Tutup" onPress={seen} />
        </Notice>
        <WeightSheet
          visible={weighing}
          onClose={() => {
            setWeighing(false);
            seen();
          }}
        />
      </>
    );
  }

  const lastMeasure = data.measurements[data.measurements.length - 1]?.date;
  const since = [data.setupDate, lastMeasure, data.remeasureSeen].filter((d): d is string => !!d).sort().pop();
  if (since && daysBetween(since, today) >= 28) {
    return (
      <Notice title="Sudah 4 minggu" message="Waktunya ukur lagi dan cek apakah tujuanmu masih sama.">
        <PillButton label="Ukur tubuh" variant="outline" onPress={() => router.push('/measurement')} />
        <TextLink label="Cek tujuan" onPress={() => router.push('/pengaturan/data-tubuh')} />
        <TextLink label="Nanti saja" onPress={() => update((d) => ({ ...d, remeasureSeen: today }))} />
      </Notice>
    );
  }
  return null;
}
