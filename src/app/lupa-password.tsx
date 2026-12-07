import { useState } from 'react';

import { UserError, useApp } from '@/components/app-data';
import { AuthLayout, isValidEmail } from '@/components/auth-layout';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, TextLink } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';

export default function LupaPasswordScreen() {
  const { resetPassword } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async () => {
    const address = email.trim();
    if (!isValidEmail(address)) {
      setError('Masukkan email yang valid');
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await resetPassword(address);
      setSentTo(address);
    } catch (e) {
      setError(e instanceof UserError ? e.message : 'Tautan belum terkirim. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Lupa kata sandi"
      subtitle="Kami kirim tautan untuk membuat kata sandi baru."
      backTo="/login">
      <TextField
        label="Email"
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
        errorText={error}
        onSubmitEditing={submit}
      />
      {sentTo ? (
        <Notice
          title="Periksa emailmu"
          message={`Kalau ${sentTo} terdaftar, tautannya sedang dikirim. Cek juga folder spam.`}
        />
      ) : null}
      <PillButton label={sentTo ? 'Kirim lagi' : 'Kirim tautan'} loading={loading} onPress={submit} />
      <TextLink label="Kembali ke Masuk" onPress={() => goBack('/login')} />
    </AuthLayout>
  );
}
