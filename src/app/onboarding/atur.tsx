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
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  AGE_RANGE,
  AREA_OPTIONS,
  formatNumber,
  GOAL_OPTIONS,
  heartWarning,
  PLACE_OPTIONS,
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

/** Lima bagian setup (yang terakhir opsional) dalam satu halaman. Bagian yang terbuka bisa diisi; yang selesai bisa diubah. */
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

  const [open, setOpen] = useState<Section>(
    () => SECTIONS.find((s) => pending(s.key))?.key ?? (skipBody ? 'kesehatan' : 'latihan'),
  );
  const index = SECTIONS.findIndex((s) => s.key === open);
  // Catatan tambahan tidak wajib, tapi tetap dibuka sekali setelah Latihanmu supaya tidak terlewat.
  const [seenNotes, setSeenNotes] = useState(false);
  const remaining = SECTIONS.filter(
    (s) => s.key !== open && (pending(s.key) || (s.key === 'catatan' && !seenNotes && !skipped(s.key))),
  );
  const canOpen = (s: Section) =>
    !skipped(s) && SECTIONS.slice(0, SECTIONS.findIndex((x) => x.key === s)).every((x) => valid[x.key] || skipped(x.key));
  // Satu angka ("1", "2") kemungkinan besar masih diketik.
  const ageOutside = a.age != null && a.age >= 10 && !inRange(a.age, AGE_RANGE);

  const next = () => {
    if (screening) setHealth({ screening, injuries });
    const following = remaining[0];
    if (following) {
      if (following.key === 'catatan') setSeenNotes(true);
      setOpen(following.key);
      return;
    }
    update(finishSetup);
    if (blocked) leaveSetup(update);
    else router.push('/onboarding/hasil');
  };

  const summary: Record<Section, string> = {
    tujuan: `${GOAL_OPTIONS.find((g) => g.value === a.goal)?.label ?? ''}, ${a.age ?? ''} tahun`,
    kesehatan: [
      screening && blocked ? 'Mode Pantau' : 'Tidak ada kondisi khusus',
      injuries.length
        ? `cedera: ${injuries.map((i) => AREA_OPTIONS.find((o) => o.value === i)?.label.toLowerCase()).join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join(', '),
    tubuh: `${formatNumber(a.heightCm ?? 0)} cm, ${formatNumber(a.weightKg ?? 0)} kg`,
    latihan: `${PLACE_OPTIONS.find((p) => p.value === a.place)?.label ?? ''}, ${a.daysPerWeek} hari, ${a.minutes} menit`,
    catatan:
      [
        a.sports.length ? a.sports.join(', ') : '',
        a.dietNotes.trim() ? 'catatan makan' : '',
        a.coachNote.trim() ? 'catatan untuk Coach' : '',
      ]
        .filter(Boolean)
        .join(', ') || 'Tidak diisi',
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

  return (
    <Screen>
      <View style={styles.top}>
        <BackButton />
        <ThemedText type="small" themeColor="textSecondary">
          {index + 1} dari {SECTIONS.length}
        </ThemedText>
      </View>
      <ThemedText type="screenTitle" accessibilityRole="header">
        ATUR RENCANAMU
      </ThemedText>

      {SECTIONS.map((s, i) => (
        <SectionCard
          key={s.key}
          number={i + 1}
          title={s.title}
          open={open === s.key}
          done={valid[s.key] && open !== s.key && (s.key !== 'catatan' || seenNotes)}
          summary={
            skipped(s.key)
              ? 'Tidak ditanyakan untukmu'
              : s.key === 'catatan' && !seenNotes
                ? 'Opsional'
                : valid[s.key]
                  ? summary[s.key]
                  : undefined
          }
          onOpen={
            canOpen(s.key) && open !== s.key
              ? () => {
                  if (s.key === 'catatan') setSeenNotes(true);
                  setOpen(s.key);
                }
              : undefined
          }>
          {content[s.key]}
        </SectionCard>
      ))}

      <View style={styles.spacer} />
      <PillButton
        label={remaining.length ? 'Lanjut' : blocked ? 'Selesai' : 'Lihat hasilku'}
        disabled={!valid[open]}
        onPress={next}
      />
    </Screen>
  );
}

function BackButton() {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => goBack('/onboarding')}
      accessibilityRole="button"
      accessibilityLabel="Kembali"
      style={({ pressed }) => [styles.back, { borderColor: theme.border, backgroundColor: theme.backgroundElement }, pressed && styles.pressed]}>
      <Ionicons name="arrow-back" size={20} color={theme.text} />
    </Pressable>
  );
}

function SectionCard({
  number,
  title,
  open,
  done,
  summary,
  onOpen,
  children,
}: {
  number: number;
  title: string;
  open: boolean;
  done: boolean;
  summary?: string;
  onOpen?: () => void;
  children: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: open ? theme.primary : theme.border },
        open && styles.cardOpen,
      ]}>
      <Pressable
        onPress={onOpen}
        disabled={!onOpen}
        accessibilityRole="button"
        accessibilityState={{ expanded: open, disabled: !onOpen }}
        accessibilityLabel={`${title}${summary && !open ? `, ${summary}` : ''}`}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
        {done ? (
          <Ionicons name="checkmark-circle" size={26} color={theme.primary} />
        ) : (
          <View style={[styles.badge, { backgroundColor: open ? theme.primary : theme.background }]}>
            <ThemedText type="smallBold" style={{ color: open ? '#FFFFFF' : theme.textSecondary }}>
              {number}
            </ThemedText>
          </View>
        )}
        <View style={styles.headerText}>
          <ThemedText type="smallBold" style={styles.title}>
            {title}
          </ThemedText>
          {summary && !open ? (
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
              {summary}
            </ThemedText>
          ) : null}
        </View>
        {done && onOpen ? (
          <ThemedText type="smallBold" themeColor="link">
            Ubah
          </ThemedText>
        ) : null}
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: 16 },
  cardOpen: { borderWidth: 1.5 },
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three },
  badge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1, gap: 2 },
  title: { letterSpacing: 0.5 },
  body: { gap: Spacing.three, paddingHorizontal: Spacing.three, paddingBottom: Spacing.three },
  spacer: { flex: 1, minHeight: Spacing.two },
  pressed: { opacity: 0.6 },
});
