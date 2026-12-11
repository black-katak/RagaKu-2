import { router } from 'expo-router';
import { useState } from 'react';

import { UserError, useApp } from '@/components/app-data';
import { PanelFrame } from '@/components/settings-form';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/screen';
import { Sheet } from '@/components/ui/sheet';
import { TextField } from '@/components/ui/text-field';
import { useTheme } from '@/hooks/use-theme';

export default function AkunScreen() {
  return <AkunPanel />;
}

export function AkunPanel({ embedded }: { embedded?: boolean }) {
  const { session, unsynced, signOut, deleteEverything } = useApp();
  const theme = useTheme();
  const [leaving, setLeaving] = useState<'ask' | 'unsynced' | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Setelah keluar atau hapus, guard di _layout membawa pengguna ke Welcome.
  const leave = async () => {
    const force = leaving === 'unsynced';
    setLeaving(null);
    setBusy(true);
    setError(null);
    try {
      if ((await signOut(force)) === 'unsynced') setLeaving('unsynced');
    } catch {
      setError('Belum berhasil keluar. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteEverything(password);
    } catch (e) {
      setError(e instanceof UserError ? e.message : 'Belum terhapus. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PanelFrame embedded={embedded} title="Akun dan data">
      {session ? (
        <>
          <Card>
            <ThemedText type="smallBold">{session.name || 'Akunmu'}</ThemedText>
            <ThemedText themeColor="textSecondary">{session.email}</ThemedText>
            <ThemedText type="small" themeColor={unsynced ? 'warning' : 'textSecondary'}>
              {unsynced ? 'Belum tersinkron. Dicoba lagi otomatis.' : 'Data tersimpan di akun'}
            </ThemedText>
          </Card>
          <PillButton label="Keluar" variant="outline" loading={busy && !deleting} onPress={() => setLeaving('ask')} />
        </>
      ) : (
        <>
          <Card>
            <ThemedText type="smallBold">Kamu memakai RagaKu tanpa akun</ThemedText>
            <ThemedText themeColor="textSecondary">
              Datamu hanya ada di ponsel ini dan hilang kalau aplikasinya dihapus.
            </ThemedText>
          </Card>
          <PillButton label="Daftar" onPress={() => router.push('/registrasi')} />
          <PillButton label="Masuk" variant="outline" onPress={() => router.push('/login')} />
        </>
      )}
      {error && !deleting ? <Notice tone="warning" title={error} /> : null}
      <TextLink label="Hapus semua data" onPress={() => setDeleting(true)} />

      <ConfirmDialog
        visible={leaving != null}
        title={leaving === 'unsynced' ? 'Ada data yang belum tersinkron' : 'Keluar dari akun?'}
        message={
          leaving === 'unsynced'
            ? 'Perubahan terakhir belum masuk ke akunmu. Kalau keluar sekarang, perubahan itu hilang.'
            : 'Data dihapus dari ponsel ini dan tetap ada di akunmu.'
        }
        confirmLabel={leaving === 'unsynced' ? 'Tetap keluar' : 'Keluar'}
        destructive={leaving === 'unsynced'}
        onCancel={() => setLeaving(null)}
        onConfirm={() => void leave()}
      />

      <Sheet
        visible={deleting}
        title="Hapus semua data?"
        message={`Yang dihapus: jawaban kesehatan, rencana, riwayat latihan, catatan tubuh, dan chat${session ? ', dari ponsel ini dan dari server, termasuk akunmu' : ' di ponsel ini'}. Ini tidak bisa dibatalkan.`}
        closeLabel="Batal"
        onClose={() => {
          setDeleting(false);
          setError(null);
          setPassword('');
        }}>
        {session ? (
          <TextField label="Kata sandi" isPassword value={password} onChangeText={setPassword} />
        ) : null}
        {error ? <Notice tone="warning" title={error} /> : null}
        <PillButton
          label="Hapus semuanya"
          loading={busy}
          disabled={!!session && !password}
          style={{ backgroundColor: theme.danger }}
          onPress={() => void remove()}
        />
      </Sheet>
    </PanelFrame>
  );
}
