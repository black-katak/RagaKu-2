import { SettingsForm } from '@/components/settings-form';
import { ExtraFields, WorkoutFields } from '@/components/setup-forms';

export default function PreferensiLatihanScreen() {
  return <LatihanPanel />;
}

export function LatihanPanel({ embedded }: { embedded?: boolean }) {
  return (
    <SettingsForm
      title="Preferensi latihan"
      embedded={embedded}
      isValid={(a) => !!a.place && a.daysPerWeek != null && a.minutes != null}>
      {(draft, change) => (
        <>
          <WorkoutFields answers={draft} onChange={change} />
          <ExtraFields answers={draft} onChange={change} />
        </>
      )}
    </SettingsForm>
  );
}
