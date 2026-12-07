import { SettingsForm } from '@/components/settings-form';
import { BodyFields, GoalPicker, UnderweightNotice } from '@/components/setup-forms';
import { NumberField } from '@/components/ui/number-field';
import { AGE_RANGE, formatNumber, screeningBlocked, unsafeWeightLoss, type Answers } from '@/lib/model';
import { bodyComplete, inRange, targetWeightRange } from '@/lib/setup';

const isUnsafe = (a: Answers) => !screeningBlocked(a.screening) && bodyComplete(a) && unsafeWeightLoss(a);

export default function DataTubuhScreen() {
  return (
    <SettingsForm
      title="Tujuan dan data tubuh"
      isValid={(a) => !!a.goal && inRange(a.age, AGE_RANGE) && bodyComplete(a) && !isUnsafe(a)}>
      {(draft, change) => {
        const target = screeningBlocked(draft.screening) || !bodyComplete(draft) ? null : targetWeightRange(draft);
        return (
          <>
            <GoalPicker answers={draft} onChange={change} />
            <NumberField label="Umur (tahun)" value={draft.age} {...AGE_RANGE} onChange={(age) => change({ age })} />
            <BodyFields answers={draft} onChange={change} />
            {isUnsafe(draft) ? <UnderweightNotice onPick={(goal) => change({ goal, targetWeightKg: null })} /> : null}
            {target ? (
              <NumberField
                key={draft.goal}
                label={`Target berat, opsional (${formatNumber(target.min)} sampai ${formatNumber(target.max)} kg)`}
                value={draft.targetWeightKg}
                {...target}
                decimal
                rangeMessage={`Pilih antara ${formatNumber(target.min)} dan ${formatNumber(target.max)} kg`}
                onChange={(value) => change({ targetWeightKg: inRange(value, target) ? value : null })}
              />
            ) : null}
          </>
        );
      }}
    </SettingsForm>
  );
}
