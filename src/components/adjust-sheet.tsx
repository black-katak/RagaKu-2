import { useState } from 'react';

import { useApp } from '@/components/app-data';
import { AreaChips } from '@/components/health-form';
import { Notice } from '@/components/ui/notice';
import { OptionRow } from '@/components/ui/option-row';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/screen';
import { Sheet } from '@/components/ui/sheet';
import type { PlanExercise } from '@/lib/api';
import { avoidAreas, makeEasier, shorten, swapExercise } from '@/lib/exercises';
import { patchDay, totalMinutes, type BodyArea, type StoredPlan } from '@/lib/model';

/** Sesuaikan latihan hari ini tanpa mengetik. Semuanya dihitung di ponsel, jadi jalan offline. */
export function AdjustSheet({ visible, plan, onClose }: { visible: boolean; plan: StoredPlan; onClose: () => void }) {
  const { data, update } = useApp();
  const [view, setView] = useState<'menu' | 'pain' | 'swap'>('menu');
  const [areas, setAreas] = useState<BodyArea[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const { exercises } = plan.plan;

  const close = () => {
    setView('menu');
    setAreas([]);
    setMessage(null);
    onClose();
  };

  const save = (next: PlanExercise[], done: string, painAreas: BodyArea[] = plan.painAreas) => {
    update((d) =>
      patchDay(d, plan.date, (p) => ({
        ...p,
        painAreas,
        plan: { ...p.plan, exercises: next },
        done: next.length === p.plan.exercises.length ? p.done : [],
      })),
    );
    setView('menu');
    setAreas([]);
    setMessage(done);
  };

  const title = view === 'pain' ? 'Bagian mana yang sakit?' : view === 'swap' ? 'Ganti yang mana?' : 'Sesuaikan';

  return (
    <Sheet visible={visible} title={title} onClose={close} closeLabel={message ? 'Selesai' : 'Tutup'}>
      {message ? <Notice title={message} /> : null}

      {view === 'menu' ? (
        <>
          <OptionRow
            label="Waktuku cuma 15 menit"
            onPress={() => {
              if (totalMinutes(exercises) <= 15) setMessage('Latihanmu sudah 15 menit atau kurang.');
              else save(shorten(exercises, 15), 'Latihan dipendekkan jadi 15 menit atau kurang.');
            }}
          />
          <OptionRow
            label="Terlalu berat"
            onPress={() => save(makeEasier(exercises), 'Latihan dibuat lebih ringan dan lebih singkat.')}
          />
          <OptionRow label="Ada yang sakit" onPress={() => setView('pain')} />
          <OptionRow label="Ganti latihan" onPress={() => setView('swap')} />
        </>
      ) : null}

      {view === 'pain' ? (
        <>
          <AreaChips value={areas} onChange={setAreas} />
          <Notice
            tone="warning"
            title="Kapan harus berhenti"
            message="Kalau sakitnya parah, atau ada nyeri dada, pusing, atau sesak napas, jangan latihan dan segera cari bantuan medis."
          />
          <PillButton
            label="Ganti gerakannya"
            disabled={areas.length === 0}
            onPress={() => {
              const pain = [...new Set([...plan.painAreas, ...areas])];
              const avoid = [...new Set([...pain, ...data.answers.injuries])];
              save(avoidAreas(exercises, avoid, true), 'Gerakan yang membebani area itu sudah diganti.', pain);
            }}
          />
          <TextLink label="Kembali" onPress={() => setView('menu')} />
        </>
      ) : null}

      {view === 'swap' ? (
        <>
          {exercises.map((e, i) => (
            <OptionRow
              key={`${i}-${e.name}`}
              label={e.name}
              detail={`${e.duration_min} menit`}
              onPress={() => {
                const next = swapExercise(exercises, i, [...data.answers.injuries, ...plan.painAreas]);
                if (next) save(next, `${e.name} diganti ${next[i].name}.`);
                else setMessage('Tidak ada gerakan pengganti yang aman. Kamu bisa melewatinya saat latihan.');
              }}
            />
          ))}
          <TextLink label="Kembali" onPress={() => setView('menu')} />
        </>
      ) : null}
    </Sheet>
  );
}
