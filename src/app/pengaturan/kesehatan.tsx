import { useState } from 'react';

import { useApp } from '@/components/app-data';
import { draftFromScreening, HealthForm, screeningFromDraft } from '@/components/health-form';
import { PanelFrame } from '@/components/settings-form';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { goBack } from '@/components/ui/screen';
import { buildProfile, screeningBlocked } from '@/lib/model';

export default function KesehatanScreen() {
  return <KesehatanPanel />;
}

export function KesehatanPanel({ embedded }: { embedded?: boolean }) {
  const { data, update, setHealth } = useApp();
  const [draft, setDraft] = useState(() => draftFromScreening(data.answers.screening));
  const screening = screeningFromDraft(draft);
  const [injuries, setInjuries] = useState(data.answers.injuries);
  const [saved, setSaved] = useState(false);
  const wasBlocked = screeningBlocked(data.answers.screening);
  const blocked = screeningBlocked(screening);
  // Riwayat gangguan makan melewati langkah tubuh dan latihan di setup.
  const needsSetup = !!screening && !screening.hasEatingDisorderHistory && !buildProfile(data.answers);

  const save = () => {
    setHealth({ screening, injuries });
    // Guard di _layout membawa pengguna ke setup untuk mengisi sisanya.
    if (needsSetup) update((d) => ({ ...d, stage: 'new' }));
    else if (embedded) setSaved(true);
    else goBack('/profil');
  };

  return (
    <PanelFrame embedded={embedded} title="Kesehatan" subtitle="Perubahan langsung berlaku pada rencanamu.">
      <HealthForm
        draft={draft}
        injuries={injuries}
        onDraft={(v) => {
          setSaved(false);
          setDraft(v);
        }}
        onInjuries={(v) => {
          setSaved(false);
          setInjuries(v);
        }}
      />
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
      {saved ? <Notice title="Tersimpan" /> : null}
      <PillButton label="Simpan" disabled={!screening} onPress={save} />
    </PanelFrame>
  );
}
