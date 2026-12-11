import { TargetWeightCard } from '@/components/bmi-view';
import { SettingsForm } from '@/components/settings-form';
import { BodyFields, GoalPicker, UnderweightNotice } from '@/components/setup-forms';
import { NumberField } from '@/components/ui/number-field';
import { AGE_RANGE, screeningBlocked, unsafeWeightLoss, type Answers } from '@/lib/model';
import { bodyComplete, inRange, targetWeightRange } from '@/lib/setup';

const isUnsafe = (a: Answers) => !screeningBlocked(a.screening) && bodyComplete(a) && unsafeWeightLoss(a);

export default function DataTubuhScreen() {
  return <DataTubuhPanel />;
}

export function DataTubuhPanel({ embedded }: { embedded?: boolean }) {
  return (
    <SettingsForm
      title="Tujuan dan data tubuh"
      embedded={embedded}
      isValid={(a) => !!a.goal && inRange(a.age, AGE_RANGE) && bodyComplete(a) && !isUnsafe(a)}>
      {(draft, change) => {
        const target = screeningBlocked(draft.screening) || !bodyComplete(draft) ? null : targetWeightRange(draft);
        return (
          <>
            <GoalPicker answers={draft} onChange={change} />
            <NumberField label="Umur (tahun)" value={draft.age} {...AGE_RANGE} onChange={(age) => change({ age })} />
            <BodyFields answers={draft} onChange={change} />
            {isUnsafe(draft) ? <UnderweightNotice onPick={(goal) => change({ goal, targetWeightKg: null })} /> : null}
            {target && draft.heightCm != null && draft.weightKg != null ? (
              <TargetWeightCard
                weightKg={draft.weightKg}
                heightCm={draft.heightCm}
                standard={draft.bmiStandard}
                // Belum dipilih: tampilkan batas rentang sehat yang terdekat, seperti di layar Hasil.
                target={
                  inRange(draft.targetWeightKg, target)
                    ? draft.targetWeightKg
                    : draft.goal === 'turun-berat'
                      ? target.max
                      : target.min
                }
                range={target}
                onChange={(targetWeightKg) => change({ targetWeightKg })}
              />
            ) : null}
          </>
        );
      }}
    </SettingsForm>
  );
}
