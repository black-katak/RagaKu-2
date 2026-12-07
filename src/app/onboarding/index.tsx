import { router } from 'expo-router';

import { useApp } from '@/components/app-data';
import { AuthLayout } from '@/components/auth-layout';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/screen';
import { setupStep } from '@/lib/setup';

export default function WelcomeScreen() {
  const { data, session } = useApp();
  const step = setupStep(data.answers);

  return (
    <AuthLayout
      title="Rencana latihan dan makan untuk hari ini"
      subtitle="RagaKu menyusunnya dari tujuan, kondisi, dan waktumu. Jawab 4 langkah singkat, tanpa perlu akun.">
      <PillButton
        label={data.answers.goal ? 'Lanjutkan' : 'Mulai'}
        // Semua terjawab tapi belum dikonfirmasi: kembali ke pertanyaan kesehatan.
        onPress={() => router.push(step === 'selesai' ? '/onboarding/kesehatan' : `/onboarding/${step}`)}
      />
      {session ? null : <TextLink label="Sudah punya akun? Masuk" onPress={() => router.push('/login')} />}
    </AuthLayout>
  );
}
