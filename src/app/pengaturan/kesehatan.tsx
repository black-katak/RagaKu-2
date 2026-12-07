import { useState } from 'react';

import { useApp } from '@/components/app-data';
import { HealthForm } from '@/components/health-form';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, Screen } from '@/components/ui/screen';
import { buildProfile, screeningBlocked } from '@/lib/model';

export default function KesehatanScreen() {
  const { data, update, setHealth } = useApp();
  const [screening, setScreening] = useState(data.answers.screening);
  const [injuries, setInjuries] = useState(data.answers.injuries);
  const wasBlocked = screeningBlocked(data.answers.screening);
  const blocked = screeningBlocked(screening);
  // Riwayat gangguan makan melewati langkah tubuh dan latihan di setup.
  const needsSetup = !!screening && !screening.hasEatingDisorderHistory && !buildProfile(data.answers);

  const save = () => {
    setHealth({ screening, injuries });
    // Guard di _layout membawa pengguna ke setup untuk mengisi sisanya.
    if (needsSetup) update((d) => ({ ...d, stage: 'new' }));
    else goBack('/profil');
  };

  return (
    <Screen title="Kesehatan" subtitle="Perubahan langsung berlaku pada rencanamu." backTo="/profil">
      <HealthForm screening={screening} injuries={injuries} onScreening={setScreening} onInjuries={setInjuries} />
      {blocked && !wasBlocked ? (
        <Notice
          tone="warning"
          title="Rencana akan dimatikan"
          message="Untuk kondisi ini RagaKu memakai Mode Pantau: tanpa rencana latihan, target kalori, dan pengingat latihan."
        />
      ) : null}
      {needsSetup ? (
        <Notice title="Ada data yang belum diisi" message="Setelah disimpan, kamu diminta mengisi data tubuh dan latihan." />
      ) : null}
      <PillButton label="Simpan" disabled={!screening} onPress={save} />
    </Screen>
  );
}
