import { Redirect } from 'expo-router';

import { useApp } from '@/components/app-data';
import { todaysPlan } from '@/lib/model';

export default function RootIndex() {
  const { data, today, planJob } = useApp();
  if (data.stage === 'new') return <Redirect href="/onboarding" />;
  if (data.stage === 'done') return <Redirect href="/hari-ini" />;
  // Rencana pertama sedang atau sudah dibuat: kembali ke sana.
  const started = planJob.status !== 'idle' || todaysPlan(data, today);
  return <Redirect href={started ? '/onboarding/rencana' : '/onboarding/hasil'} />;
}
