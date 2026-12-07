import { useState } from 'react';

import { useApp } from '@/components/app-data';
import { NumberField } from '@/components/ui/number-field';
import { PillButton } from '@/components/ui/pill-button';
import { Sheet } from '@/components/ui/sheet';
import { upsertByDate, WEIGHT_RANGE } from '@/lib/model';
import { inRange } from '@/lib/setup';

/** Catat berat hari ini. Berat di profil ikut diperbarui supaya target kalori tetap benar. */
export function WeightSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { data, today, update } = useApp();
  const last = data.weights[data.weights.length - 1]?.weightKg ?? data.answers.weightKg;
  const [edited, setEdited] = useState<number | null | undefined>(undefined);
  const value = edited === undefined ? last : edited;

  const close = () => {
    setEdited(undefined);
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      title="Catat berat"
      message="Seminggu sekali sudah cukup."
      closeLabel="Batal"
      onClose={close}>
      <NumberField label="Berat badan (kg)" value={last} {...WEIGHT_RANGE} decimal onChange={setEdited} />
      <PillButton
        label="Simpan"
        disabled={!inRange(value, WEIGHT_RANGE)}
        onPress={() => {
          if (!inRange(value, WEIGHT_RANGE)) return;
          update((d) => ({
            ...d,
            weights: upsertByDate(d.weights, { date: today, weightKg: value }),
            answers: { ...d.answers, weightKg: value },
          }));
          close();
        }}
      />
    </Sheet>
  );
}
