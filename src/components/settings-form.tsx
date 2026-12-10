import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';

import { useApp } from '@/components/app-data';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, Screen } from '@/components/ui/screen';
import { dayState, upsertByDate, type Answers } from '@/lib/model';

type SettingsFormProps = {
  title: string;
  isValid: (draft: Answers) => boolean;
  children: (draft: Answers, change: (patch: Partial<Answers>) => void) => ReactNode;
};

/** Ubah jawaban lewat draf, simpan, lalu tawarkan memperbarui rencana minggu ini. */
export function SettingsForm({ title, isValid, children }: SettingsFormProps) {
  const { data, today, update, generatePlan } = useApp();
  const [draft, setDraft] = useState(data.answers);
  const [asking, setAsking] = useState(false);

  const save = () => {
    const { weightKg } = draft;
    const newWeight = weightKg != null && weightKg !== data.answers.weightKg;
    // Jawaban kesehatan punya layar sendiri, jadi tidak ikut tertimpa draf lama.
    update((d) => ({
      ...d,
      answers: { ...draft, screening: d.answers.screening, injuries: d.answers.injuries },
      weights: newWeight ? upsertByDate(d.weights, { date: today, weightKg }) : d.weights,
    }));
    if (dayState(data, today) === 'ready') setAsking(true);
    else goBack('/profil');
  };

  const close = () => {
    setAsking(false);
    goBack('/profil');
  };

  return (
    <Screen title={title} backTo="/profil">
      {children(draft, (patch) => setDraft((d) => ({ ...d, ...patch })))}
      <PillButton label="Simpan" disabled={!isValid(draft)} onPress={save} />
      <ConfirmDialog
        visible={asking}
        title="Perbarui rencana minggu ini?"
        message="Perubahanmu sudah tersimpan. Rencana baru berlaku 7 hari mulai hari ini; yang sekarang tetap dipakai sampai yang baru siap."
        confirmLabel="Perbarui"
        cancelLabel="Besok saja"
        onCancel={close}
        onConfirm={() => {
          void generatePlan();
          setAsking(false);
          // Hari Ini menampilkan proses, hasil, atau batas hariannya.
          router.dismissTo('/hari-ini');
        }}
      />
    </Screen>
  );
}
