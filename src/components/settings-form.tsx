import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Notice } from '@/components/ui/notice';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { dayState, upsertByDate, type Answers } from '@/lib/model';

type PanelFrameProps = { embedded?: boolean; title: string; subtitle?: string; children: ReactNode };

/** Layar penuh dengan tombol kembali, atau bagian di panel Profil bila `embedded`. */
export function PanelFrame({ embedded, title, subtitle, children }: PanelFrameProps) {
  if (!embedded) {
    return (
      <Screen title={title} subtitle={subtitle} backTo="/profil">
        {children}
      </Screen>
    );
  }
  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <ThemedText type="subtitle" accessibilityRole="header">
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {children}
    </View>
  );
}

type SettingsFormProps = {
  title: string;
  embedded?: boolean;
  isValid: (draft: Answers) => boolean;
  children: (draft: Answers, change: (patch: Partial<Answers>) => void) => ReactNode;
};

/** Ubah jawaban lewat draf, simpan, lalu tawarkan memperbarui rencana minggu ini. */
export function SettingsForm({ title, embedded, isValid, children }: SettingsFormProps) {
  const { data, today, update, generatePlan } = useApp();
  const [draft, setDraft] = useState(data.answers);
  const [asking, setAsking] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = () => {
    const { weightKg } = draft;
    const newWeight = weightKg != null && weightKg !== data.answers.weightKg;
    // Jawaban kesehatan punya layar sendiri, jadi tidak ikut tertimpa draf lama.
    update((d) => ({
      ...d,
      answers: { ...draft, screening: d.answers.screening, injuries: d.answers.injuries },
      weights: newWeight ? upsertByDate(d.weights, { date: today, weightKg }) : d.weights,
    }));
    if (embedded) setSaved(true);
    if (dayState(data, today) === 'ready') setAsking(true);
    else if (!embedded) goBack('/profil');
  };

  const close = () => {
    setAsking(false);
    if (!embedded) goBack('/profil');
  };

  return (
    <PanelFrame embedded={embedded} title={title}>
      {children(draft, (patch) => {
        setSaved(false);
        setDraft((d) => ({ ...d, ...patch }));
      })}
      {saved ? <Notice title="Tersimpan" /> : null}
      <PillButton label="Simpan" disabled={!isValid(draft)} onPress={save} />
      <ConfirmDialog
        visible={asking}
        title="Perbarui rencana minggu ini?"
        message="Perubahanmu sudah tersimpan. Rencana baru berlaku 7 hari mulai hari ini; yang sekarang tetap dipakai sampai yang baru siap."
        confirmLabel="Perbarui"
        cancelLabel="Besok saja"
        onCancel={close}
        onConfirm={() => {
          void generatePlan();
          setAsking(false);
          // Hari Ini menampilkan proses, hasil, atau batas hariannya.
          router.dismissTo('/hari-ini');
        }}
      />
    </PanelFrame>
  );
}

const styles = StyleSheet.create({
  panel: { gap: Spacing.three },
  heading: { gap: Spacing.one, marginBottom: Spacing.two },
});
