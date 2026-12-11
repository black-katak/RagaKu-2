import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { draftFromScreening, HealthForm, screeningFromDraft, type HealthDraft } from '@/components/health-form';
import { BodyFields, ExtraFields, GoalCards, UnderweightNotice, WorkoutFields } from '@/components/setup-forms';
import { ThemedText } from '@/components/themed-text';
import { Notice } from '@/components/ui/notice';
import { NumberField } from '@/components/ui/number-field';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, Screen } from '@/components/ui/screen';
import { Stepper, type StepItem } from '@/components/ui/stepper';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  AGE_RANGE,
  heartWarning,
  screeningBlocked,
  unsafeWeightLoss,
  type BodyArea,
} from '@/lib/model';
import { bodyComplete, finishSetup, inRange, leaveSetup } from '@/lib/setup';

type Section = 'tujuan' | 'kesehatan' | 'tubuh' | 'latihan' | 'catatan';

const SECTIONS: { key: Section; title: string }[] = [
  { key: 'tujuan', title: 'TUJUAN' },
  { key: 'kesehatan', title: 'KESEHATAN' },
  { key: 'tubuh', title: 'DATA TUBUH' },
  { key: 'latihan', title: 'LATIHANMU' },
  { key: 'catatan', title: 'CATATAN TAMBAHAN' },
];

/** Lima langkah setup (yang terakhir opsional), satu per layar. Stepper di atas memungkinkan kembali ke langkah yang sudah selesai. */
export default function AturScreen() {
  const { data, update, setAnswers, setHealth } = useApp();
  const a = data.answers;
  // Jawaban kesehatan disimpan begitu lengkap, apa pun cara pengguna pindah bagian.
  // Jawaban setengah jadi hanya ada di layar.
  const [draft, setDraft] = useState(() => draftFromScreening(a.screening));
  const [injuries, setInjuries] = useState(a.injuries);
  const changeHealth = (nextDraft: HealthDraft, nextInjuries: BodyArea[]) => {
    setDraft(nextDraft);
    setInjuries(nextInjuries);
    const complete = screeningFromDraft(nextDraft);
    if (complete) setHealth({ screening: complete, injuries: nextInjuries });
  };
  const screening = screeningFromDraft(draft);
  const blocked = screeningBlocked(screening);
  const skipBody = !!screening?.hasEatingDisorderHistory;

  const unsafe = bodyComplete(a) && !blocked && unsafeWeightLoss(a);
  const valid: Record<Section, boolean> = {
    tujuan: !!a.goal && inRange(a.age, AGE_RANGE),
    kesehatan: !!screening,
    tubuh: bodyComplete(a) && !unsafe,
    latihan: !!a.place && a.daysPerWeek != null && a.minutes != null,
    // Semua isian catatan tambahan boleh kosong.
    catatan: true,
  };
  const skipped = (s: Section) =>
    (skipBody && (s === 'tubuh' || s === 'latihan' || s === 'catatan')) || (blocked && s === 'catatan');
  const pending = (s: Section) => !valid[s] && !skipped(s);

  const [step, setStep] = useState(() => {
    const first = SECTIONS.findIndex((s) => pending(s.key));
    return first >= 0 ? first : skipBody ? 1 : SECTIONS.length - 1;
  });
  // Bila jawaban kesehatan berubah jadi melewati langkah ini, kembali ke Kesehatan.
  const current = skipped(SECTIONS[step].key) ? 1 : step;
  const open = SECTIONS[current].key;
  const canOpen = (i: number) =>
    !skipped(SECTIONS[i].key) && SECTIONS.slice(0, i).every((x) => valid[x.key] || skipped(x.key));
  const nextIndex = SECTIONS.findIndex((s, i) => i > current && !skipped(s.key));
  const isLast = nextIndex < 0;
  // Satu angka ("1", "2") kemungkinan besar masih diketik.
  const ageOutside = a.age != null && a.age >= 10 && !inRange(a.age, AGE_RANGE);

  const next = () => {
    if (screening) setHealth({ screening, injuries });
    if (!isLast) {
      setStep(nextIndex);
      return;
    }
    update(finishSetup);
    if (blocked) leaveSetup(update);
    else router.push('/onboarding/hasil');
  };

  const content: Record<Section, ReactNode> = {
    tujuan: (
      <>
        <GoalCards answers={a} onChange={setAnswers} />
        <NumberField
          label="Umur (tahun)"
          value={a.age}
          {...AGE_RANGE}
          onChange={(age) => setAnswers({ age })}
          rangeMessage="RagaKu untuk usia 18 sampai 80 tahun"
        />
        {ageOutside ? (
          <Notice
            tone="warning"
            title="RagaKu belum cocok untuk usiamu"
            message="Perhitungan di aplikasi ini dibuat untuk usia 18 sampai 80 tahun. Untuk usiamu, bicarakan rencana olahraga dan makan dengan dokter atau tenaga kesehatan."
          />
        ) : null}
      </>
    ),
    kesehatan: (
      <>
        <HealthForm
          draft={draft}
          injuries={injuries}
          onDraft={(value) => changeHealth(value, injuries)}
          onInjuries={(value) => changeHealth(draft, value)}
        />
        {blocked ? (
          <Notice
            title="Kamu akan memakai Mode Pantau"
            message={
              heartWarning(screening)
                ? 'Dari jawabanmu, olahraga perlu izin dokter dulu. RagaKu tidak membuat rencana latihan atau target kalori untukmu. Jawaban ini bisa diubah di Profil.'
                : 'Untuk kondisi ini RagaKu tidak membuat rencana latihan atau target kalori. Bicarakan dulu dengan tenaga kesehatan. Jawaban ini bisa diubah di Profil.'
            }
          />
        ) : null}
      </>
    ),
    tubuh: (
      <>
        <BodyFields answers={a} onChange={setAnswers} />
        {unsafe ? <UnderweightNotice onPick={(goal) => setAnswers({ goal, targetWeightKg: null })} /> : null}
      </>
    ),
    latihan: <WorkoutFields answers={a} onChange={setAnswers} />,
    catatan: (
      <>
        <ThemedText type="small" themeColor="textSecondary">
          Tidak wajib. Isi bila ada, supaya rencana dan Coach lebih sesuai denganmu. Bisa diubah nanti di Profil.
        </ThemedText>
        <ExtraFields answers={a} onChange={setAnswers} />
      </>
    ),
  };

  const steps: StepItem[] = SECTIONS.map((s, i) => ({
    label: s.title,
    skipped: skipped(s.key),
    // Catatan opsional selalu sah; jangan tampilkan centang sebelum pengguna membukanya.
    status: i === current ? 'active' : valid[s.key] && canOpen(i) && s.key !== 'catatan' ? 'done' : 'todo',
  }));

  return (
    // key: pindah langkah memasang ulang layar sehingga gulir kembali ke atas di web dan HP.
    <Screen key={current}>
      <BackButton onPress={() => (current > 0 ? setStep(current - 1) : goBack('/onboarding'))} />
      <ThemedText type="screenTitle" accessibilityRole="header">
        ATUR RENCANAMU
      </ThemedText>
      <Stepper steps={steps} onSelect={setStep} />

      <View style={styles.body}>{content[open]}</View>

      <View style={styles.spacer} />
      <PillButton
        label={!isLast ? 'Lanjut' : blocked ? 'Selesai' : 'Lihat hasilku'}
        disabled={!valid[open]}
        onPress={next}
      />
      {current > 0 ? <PillButton variant="outline" label="Kembali" onPress={() => setStep(current - 1)} /> : null}
    </Screen>
  );
}

function BackButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Kembali"
      style={({ pressed }) => [styles.back, { borderColor: theme.border, backgroundColor: theme.backgroundElement }, pressed && styles.pressed]}>
      <Ionicons name="arrow-back" size={20} color={theme.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  body: { gap: Spacing.three },
  spacer: { flex: 1, minHeight: Spacing.two },
  pressed: { opacity: 0.6 },
});
