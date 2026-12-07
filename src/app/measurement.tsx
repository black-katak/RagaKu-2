import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Redirect } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';

import { useApp } from '@/components/app-data';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { NumberField } from '@/components/ui/number-field';
import { OptionRow } from '@/components/ui/option-row';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, Screen, TextLink } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { ApiError, api } from '@/lib/api';
import { formatDay } from '@/lib/dates';
import { formatNumber, upsertByDate, type MeasurementRecord } from '@/lib/model';
import { inRange } from '@/lib/setup';

type Phase = 'choose' | 'consent' | 'guide' | 'camera' | 'processing' | 'edit' | 'saved';
type FieldKey = 'waistCm' | 'hipCm' | 'chestCm' | 'shoulderWidthCm' | 'armLengthCm' | 'neckCm';

const FIELDS: { key: FieldKey; label: string; min: number; max: number }[] = [
  { key: 'waistCm', label: 'Lingkar pinggang', min: 40, max: 200 },
  { key: 'hipCm', label: 'Lingkar pinggul', min: 50, max: 200 },
  { key: 'chestCm', label: 'Lingkar dada', min: 50, max: 200 },
  { key: 'shoulderWidthCm', label: 'Lebar bahu', min: 20, max: 80 },
  { key: 'armLengthCm', label: 'Panjang lengan', min: 30, max: 110 },
  { key: 'neckCm', label: 'Lingkar leher', min: 20, max: 70 },
];

export default function MeasurementScreen() {
  const { data, today, update } = useApp();
  const { heightCm, sex, screening } = data.answers;
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [phase, setPhase] = useState<Phase>('choose');
  const [problem, setProblem] = useState<{ title: string; message?: string; uri?: string } | null>(null);
  const [values, setValues] = useState<Partial<Record<FieldKey, number | null>>>({});
  const [source, setSource] = useState<'manual' | 'photo'>('manual');
  const [previous, setPrevious] = useState<MeasurementRecord | null>(null);

  useEffect(() => {
    if (phase !== 'processing') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [phase]);

  if (screening?.hasEatingDisorderHistory) return <Redirect href="/hari-ini" />;

  const manual = () => {
    setValues({});
    setSource('manual');
    setProblem(null);
    setPhase('edit');
  };

  const processPhoto = async (uri: string) => {
    if (!heightCm || !sex) return;
    setPhase('processing');
    setProblem(null);
    try {
      const result = await api.measure(uri, heightCm, sex);
      setValues({
        waistCm: result.waist_cm,
        hipCm: result.hip_cm,
        chestCm: result.chest_cm,
        shoulderWidthCm: result.shoulder_width_cm,
        armLengthCm: result.arm_length_cm,
      });
      setSource('photo');
      setPhase('edit');
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 500;
      const limited = e instanceof ApiError && status === 429 && !!e.code;
      setProblem(
        status === 0
          ? { title: 'Kamu sedang offline', message: 'Foto butuh internet. Isi manual tetap bisa.', uri }
          : limited
            ? { title: 'Batas hari ini tercapai', message: (e as ApiError).message }
            : status === 429 || status >= 500
              ? { title: 'Layanan sedang sibuk', message: 'Coba lagi sebentar, atau isi manual.', uri }
              : { title: 'Foto belum bisa diukur', message: (e as ApiError).message },
      );
      setPhase('guide');
    }
  };

  const openCamera = async () => {
    setProblem(null);
    const granted = permission?.granted || (await requestPermission()).granted;
    if (granted) setPhase('camera');
    else setProblem({ title: 'Kamera tidak diizinkan', message: 'Kamu masih bisa pilih foto dari galeri atau isi manual.' });
  };

  const takePhoto = async () => {
    try {
      const photo = await camera.current?.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) await processPhoto(photo.uri);
    } catch {
      setProblem({ title: 'Kamera gagal mengambil foto', message: 'Coba lagi atau pilih dari galeri.' });
      setPhase('guide');
    }
  };

  const pickPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!result.canceled && result.assets[0]?.uri) await processPhoto(result.assets[0].uri);
    } catch {
      setProblem({ title: 'Galeri tidak bisa dibuka', message: 'Coba lagi atau isi manual.' });
    }
  };

  const filled = FIELDS.filter((f) => values[f.key] != null);
  const valid = filled.length > 0 && filled.every((f) => inRange(values[f.key] ?? null, f));

  const save = () => {
    setPrevious([...data.measurements].reverse().find((m) => m.date !== today) ?? null);
    update((d) => ({ ...d, measurements: upsertByDate(d.measurements, { date: today, ...values, source }) }));
    setPhase('saved');
  };

  if (phase === 'choose') {
    return (
      <Screen title="Ukuran tubuh" backTo="/progress">
        <OptionRow label="Isi manual" detail="Pakai pita ukur, hasil paling akurat" onPress={manual} />
        <OptionRow
          label="Pakai foto"
          detail="Perkiraan dari satu foto seluruh badan"
          disabled={!heightCm || !sex}
          onPress={() => setPhase('consent')}
        />
      </Screen>
    );
  }

  if (phase === 'consent') {
    return (
      <Screen title="Ke mana fotomu pergi">
        <Card style={styles.list}>
          <ThemedText>
            Fotomu dikirim lewat server RagaKu ke Google Gemini untuk memperkirakan ukuran tubuh, bersama tinggi
            dan jenis kelamin untuk perhitungan.
          </ThemedText>
          <ThemedText>RagaKu tidak menyimpan fotonya. Yang disimpan hanya angka yang kamu setujui.</ThemedText>
          <ThemedText>Google memproses foto itu menurut ketentuan layanannya sendiri.</ThemedText>
        </Card>
        <PillButton label="Setuju" onPress={() => setPhase('guide')} />
        <PillButton label="Tidak setuju, isi manual" variant="outline" onPress={manual} />
      </Screen>
    );
  }

  if (phase === 'guide') {
    const retryUri = problem?.uri;
    return (
      <Screen title="Siapkan foto">
        {problem ? (
          <Notice tone="warning" title={problem.title} message={problem.message}>
            {retryUri ? <PillButton label="Coba lagi" onPress={() => void processPhoto(retryUri)} /> : null}
          </Notice>
        ) : null}
        <Card style={styles.list}>
          <ThemedText>Seluruh badan terlihat, dari kepala sampai kaki.</ThemedText>
          <ThemedText>Berdiri tegak menghadap kamera, dengan cahaya merata.</ThemedText>
          <ThemedText>Pakai baju yang pas badan.</ThemedText>
        </Card>
        {Platform.OS === 'web' ? null : (
          <PillButton label={problem && !retryUri ? 'Foto ulang' : 'Buka kamera'} variant={retryUri ? 'outline' : 'primary'} onPress={openCamera} />
        )}
        <PillButton label="Pilih dari galeri" variant="outline" onPress={pickPhoto} />
        <TextLink label="Isi manual" onPress={manual} />
      </Screen>
    );
  }

  if (phase === 'camera') {
    return (
      <Screen>
        <View style={styles.cameraWrap}>
          <CameraView ref={camera} style={styles.flex} facing={facing} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ganti kamera depan atau belakang"
            onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
            style={styles.flip}>
            <Ionicons name="camera-reverse" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
        <PillButton label="Ambil foto" onPress={takePhoto} />
        <TextLink label="Batal" onPress={() => setPhase('guide')} />
      </Screen>
    );
  }

  if (phase === 'processing') {
    return (
      <Screen title="Mengukur dari foto" subtitle="Biasanya kurang dari satu menit. Jangan tutup layar ini.">
        <PillButton label="Memproses" loading />
      </Screen>
    );
  }

  if (phase === 'edit') {
    return (
      <Screen
        title={source === 'photo' ? 'Periksa angkanya' : 'Isi ukuranmu'}
        subtitle={
          source === 'photo'
            ? 'Semua angka ini perkiraan dari foto. Perbaiki yang kurang tepat sebelum menyimpan.'
            : 'Isi yang kamu punya saja, dalam cm.'
        }>
        {FIELDS.map((f) => (
          <NumberField
            key={f.key}
            label={`${f.label} (cm)${f.key === 'neckCm' ? ', opsional untuk lemak tubuh' : ''}`}
            value={values[f.key] ?? null}
            min={f.min}
            max={f.max}
            decimal
            onChange={(value) => setValues((v) => ({ ...v, [f.key]: value }))}
          />
        ))}
        <PillButton label="Simpan" disabled={!valid} onPress={save} />
        <TextLink label="Batal" onPress={() => setPhase('choose')} />
      </Screen>
    );
  }

  return (
    <Screen
      title="Tersimpan"
      subtitle={previous ? `Dibanding ${formatDay(previous.date)}` : 'Ini ukuran pertamamu. Ukur lagi sekitar 4 minggu lagi untuk melihat perubahannya.'}>
      <Card style={styles.list}>
        {filled.map((f) => {
          const now = values[f.key] ?? 0;
          const before = previous?.[f.key];
          const diff = before ? now - before : null;
          return (
            <View key={f.key} style={styles.row}>
              <ThemedText>{f.label}</ThemedText>
              <ThemedText>
                {formatNumber(now)} cm
                {diff == null ? '' : Math.abs(diff) < 0.05 ? ' (tetap)' : ` (${diff > 0 ? 'naik' : 'turun'} ${formatNumber(Math.abs(diff))})`}
              </ThemedText>
            </View>
          );
        })}
      </Card>
      {source === 'photo' || previous?.source === 'photo' ? (
        <ThemedText type="small" themeColor="textSecondary">
          Angka dari foto adalah perkiraan, jadi selisih kecil belum tentu perubahan nyata.
        </ThemedText>
      ) : null}
      <PillButton label="Selesai" onPress={() => goBack('/progress')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: Spacing.two },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: Spacing.three },
  // Rasio tetap supaya bingkai foto sama di semua ukuran layar.
  cameraWrap: { width: '100%', maxWidth: 420, aspectRatio: 3 / 4, alignSelf: 'center', borderRadius: 20, overflow: 'hidden' },
  flip: {
    position: 'absolute',
    top: Spacing.three,
    right: Spacing.three,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
