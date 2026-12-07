import { router } from 'expo-router';
import { useState } from 'react';

import { UserError, useApp } from '@/components/app-data';
import { AuthLayout, isValidEmail } from '@/components/auth-layout';
import { ThemedText } from '@/components/themed-text';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, TextLink } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { leaveSetup } from '@/lib/setup';

export default function RegistrasiScreen() {
  const { data, update, signUp } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const inSetup = data.stage === 'ready';

  const submit = async () => {
    const next = {
      name: name.trim() ? undefined : 'Masukkan namamu',
      email: isValidEmail(email.trim()) ? undefined : 'Masukkan email yang valid',
      password: password.length >= 8 ? undefined : 'Minimal 8 karakter',
    };
    setErrors(next);
    if (next.name || next.email || next.password || loading) return;
    setLoading(true);
    try {
      await signUp({ name: name.trim(), email: email.trim(), password });
      // Di luar setup, guard di _layout menutup layar ini sendiri.
      if (inSetup) leaveSetup(update);
    } catch (e) {
      setErrors({ form: e instanceof UserError ? e.message : 'Akun belum bisa dibuat. Coba lagi.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Simpan dengan akun"
      subtitle="Data di ponsel ini otomatis pindah ke akunmu, jadi tetap ada saat ganti ponsel."
      backTo="/">
      <TextField
        label="Nama"
        autoCapitalize="words"
        autoComplete="name"
        value={name}
        onChangeText={setName}
        errorText={errors.name}
      />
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
        placeholder="Minimal 8 karakter"
        isPassword
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
        errorText={errors.password}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      <ThemedText type="small" themeColor="textSecondary">
        Jawaban kesehatan, catatan tubuh, latihan, dan chat Coach disimpan di akunmu (Google Firebase). Kamu
        bisa menghapus semuanya dari Profil.
      </ThemedText>
      {errors.form ? <Notice tone="warning" title={errors.form} /> : null}
      <PillButton label="Daftar" loading={loading} onPress={submit} />
      <TextLink label="Nanti saja" onPress={() => (inSetup ? leaveSetup(update) : goBack('/'))} />
      <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        Tanpa akun, datamu hanya tersimpan di ponsel ini.
      </ThemedText>
      <TextLink label="Sudah punya akun? Masuk" onPress={() => router.replace('/login')} />
    </AuthLayout>
  );
}
