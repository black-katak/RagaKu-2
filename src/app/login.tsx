import { router } from 'expo-router';
import { useState } from 'react';

import { UserError, useApp } from '@/components/app-data';
import { AuthLayout, isValidEmail } from '@/components/auth-layout';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/screen';
import { Sheet } from '@/components/ui/sheet';
import { TextField } from '@/components/ui/text-field';

export default function LoginScreen() {
  const { data, signIn, resolveChoice, cancelChoice } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [choosing, setChoosing] = useState(false);

  // Setelah berhasil, guard di _layout menutup layar ini sendiri.
  const submit = async () => {
    const next = {
      email: isValidEmail(email.trim()) ? undefined : 'Masukkan email yang valid',
      password: password ? undefined : 'Masukkan kata sandi',
    };
    setErrors(next);
    if (next.email || next.password || loading) return;
    setLoading(true);
    try {
      if ((await signIn(email.trim(), password)) === 'choose') setChoosing(true);
    } catch (e) {
      setErrors({ form: e instanceof UserError ? e.message : 'Belum berhasil masuk. Coba lagi.' });
    } finally {
      setLoading(false);
    }
  };

  const choose = (keep: 'account' | 'phone') => {
    setChoosing(false);
    void resolveChoice(keep);
  };

  return (
    <AuthLayout title="Masuk" subtitle="Lanjutkan dengan data di akunmu." backTo="/">
      <TextField
        label="Email"
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
        errorText={errors.email}
      />
      <TextField
        label="Kata sandi"
        isPassword
        autoComplete="current-password"
        value={password}
        onChangeText={setPassword}
        errorText={errors.password}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      {errors.form ? <Notice tone="warning" title={errors.form} /> : null}
      <PillButton label="Masuk" loading={loading} onPress={submit} />
      <TextLink label="Lupa kata sandi?" onPress={() => router.push('/lupa-password')} />
      {data.stage === 'new' ? (
        <TextLink label="Belum punya akun? Mulai tanpa akun" onPress={() => router.dismissTo('/onboarding')} />
      ) : (
        <TextLink label="Belum punya akun? Daftar" onPress={() => router.replace('/registrasi')} />
      )}

      <Sheet
        visible={choosing}
        title="Data mana yang dipakai?"
        message="Akun ini dan ponsel ini sama-sama punya data. Data yang tidak dipilih akan diganti dan tidak bisa dikembalikan."
        closeLabel="Batal masuk"
        onClose={() => {
          setChoosing(false);
          void cancelChoice();
        }}>
        <PillButton label="Pakai data akun" onPress={() => choose('account')} />
        <PillButton label="Pakai data ponsel ini" variant="outline" onPress={() => choose('phone')} />
      </Sheet>
    </AuthLayout>
  );
}
