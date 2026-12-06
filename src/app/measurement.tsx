import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth-context';
import { useProfile } from '@/components/profile-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { StatTile } from '@/components/ui/stat-tile';
import { FontFamily, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, api, type MeasurementResponse } from '@/lib/api';
import { buildIndicators } from '@/lib/health';
import { storage } from '@/lib/storage';
import { updateUserMeasurements } from '@/services/userService';

type Phase = 'consent' | 'capture' | 'processing' | 'result';

export default function MeasurementScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const { profile } = useProfile();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<'back' | 'front'>('back');

  const [phase, setPhase] = useState<Phase>('consent');
  const [consented, setConsented] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingResult, setPendingResult] = useState<MeasurementResponse | null>(null);

  useEffect(() => {
    if (phase !== 'processing') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [phase]);

  const processImage = async (uri: string) => {
    setPhase('processing');
    setError(null);
    try {
      const result = await api.measure(uri, profile.heightCm, profile.gender);
      setPendingResult(result);
      setPhase('result');
    } catch (e) {
      setPhase(permission?.granted ? 'capture' : 'consent');
      if (e instanceof ApiError) {
        if (e.status === 0) setError('Tidak dapat terhubung ke server pengukuran.');
        else if (e.status === 503) setError('Layanan pengukuran belum aktif di server.');
        else if (e.status === 504) setError('Proses melebihi batas waktu. Coba foto lagi.');
        else setError(e.message);
      } else {
        setError('Terjadi kesalahan tak terduga.');
      }
    }
  };

  const capture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) await processImage(photo.uri);
    } catch {
      setError('Kamera gagal mengambil foto. Coba lagi atau pilih dari galeri.');
    }
  };

  const pickFromLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await processImage(result.assets[0].uri);
      }
    } catch {
      setError('Gagal membuka galeri. Coba lagi.');
    }
  };

  const saveResult = async () => {
    if (!pendingResult) return;
    await storage.upsertMeasurement({
      date: new Date().toISOString().slice(0, 10),
      waistCm: pendingResult.waist_cm,
      hipCm: pendingResult.hip_cm,
      armLengthCm: pendingResult.arm_length_cm,
      shoulderWidthCm: pendingResult.shoulder_width_cm,
      chestCm: pendingResult.chest_cm,
      source: 'photo',
    });
    try {
      if (!session?.userId) {
        setError('Sesi berakhir. Masuk ulang untuk menyimpan hasil ke profil.');
        return;
      }
      await updateUserMeasurements(session.userId, {
        waistCm: pendingResult.waist_cm,
        hipCm: pendingResult.hip_cm,
        armLengthCm: pendingResult.arm_length_cm,
        shoulderWidthCm: pendingResult.shoulder_width_cm,
        chestCm: pendingResult.chest_cm,
      });
    } catch {
      // Non-fatal if Firestore is offline
    }
    router.back();
  };

  const retake = () => {
    setPendingResult(null);
    setError(null);
    setPhase('consent');
  };

  // --- Result review (hasil_pengukuran.md: explicit "Simpan hasil" before save) ---
  if (phase === 'result' && pendingResult) {
    // ponytail: alur ini belum mengumpulkan lingkar leher (tidak ada input neck di
    // measurement.tsx), jadi indikator yang butuh neck (estimasi lemak tubuh) belum
    // bisa ditampilkan tanpa data palsu. WHtR dan WHR tidak butuh neck, aman dipakai.
    // Upgrade: tambah input leher di layar ini lalu isi neckCm asli ke buildIndicators.
    const indicators =
      pendingResult.waist_cm != null
        ? buildIndicators({
            heightCm: profile.heightCm,
            gender: profile.gender,
            waistCm: pendingResult.waist_cm,
            neckCm: 0,
            hipCm: pendingResult.hip_cm ?? null,
          })
        : null;

    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <ThemedText style={styles.title}>HASIL PENGUKURAN</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.subheading}>
              Dihitung dari satu foto. Angka bersifat estimasi.
            </ThemedText>

            <View style={styles.statRow}>
              <StatTile label="Lingkar pinggang" value={fmt(pendingResult.waist_cm)} unit="cm" />
              <StatTile label="Lingkar pinggul" value={fmt(pendingResult.hip_cm)} unit="cm" />
            </View>
            <View style={styles.statRow}>
              <StatTile
                label="Rasio pinggang-tinggi"
                value={indicators ? indicators.whtr.toFixed(2) : '–'}
                unit="WHtR"
              />
              <StatTile label="Lebar bahu" value={fmt(pendingResult.shoulder_width_cm)} unit="cm" />
            </View>

            <ThemedText type="small" themeColor="info" style={styles.privacyNote}>
              Fotonya sudah dihapus dari server. Hanya angka di atas yang disimpan di
              perangkatmu.
            </ThemedText>

            <PillButton label="Simpan hasil" onPress={saveResult} />
            <PillButton label="Ukur ulang" variant="outline" onPress={retake} />
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  // --- Consent gate (PRD section 7: explicit consent before photo feature) ---
  if (phase === 'consent') {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              style={({ pressed }) => [styles.closeRow, pressed && styles.pressed]}>
              <Ionicons name="close" size={24} color={theme.text} />
            </Pressable>

            <ThemedText style={styles.title}>UKUR DARI FOTO</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.subheading}>
              Tiga hal agar hasil akurat.
            </ThemedText>

            <Card style={styles.section}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
                PANDUAN FOTO
              </ThemedText>
              <Guide icon="body-outline" text="Seluruh tubuh terlihat dari kepala sampai kaki, berdiri tegak menghadap depan." />
              <Guide icon="sunny-outline" text="Cahaya merata dan latar belakang polos." />
              <Guide icon="shirt-outline" text="Pakaian pas badan, bukan longgar." />
            </Card>

            <Card style={styles.section}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
                PRIVASI
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Foto dikirim lewat HTTPS, diproses untuk menghitung ukuran, lalu dihapus dari
                server. Hanya angka cm yang disimpan.
              </ThemedText>
            </Card>

            <Pressable
              style={({ pressed }) => [styles.consentRow, pressed && styles.pressed]}
              onPress={() => setConsented((v) => !v)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: consented }}>
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: consented ? theme.primary : 'transparent',
                    borderColor: consented ? theme.primary : theme.border,
                  },
                ]}>
                {consented ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
              </View>
              <ThemedText type="small" style={styles.consentText}>
                Saya mengerti dan setuju fotoku diproses lalu dihapus dari server.
              </ThemedText>
            </Pressable>

            {/* web_ukur_dari_foto.md: kamera/galeri butuh hardware HP, jadi web */}
            {/* tampilkan notice "lanjutkan di aplikasi ponsel" sebagai ganti tombol. */}
            {Platform.OS === 'web' ? (
              <>
                <View
                  style={[
                    styles.webNoticeBox,
                    { backgroundColor: theme.backgroundSelected, borderColor: theme.border },
                  ]}>
                  <ThemedText type="smallBold" themeColor="info" style={styles.webNoticeTitle}>
                    Lanjutkan di aplikasi ponsel
                  </ThemedText>
                  <ThemedText type="small" themeColor="info" style={styles.webNoticeText}>
                    Pengukuran memakai kamera, jadi langkah ini hanya tersedia di ponsel. Hasilnya
                    otomatis muncul di sini setelah tersimpan.
                  </ThemedText>
                </View>
                <Pressable
                  onPress={() => router.back()}
                  hitSlop={10}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.cancelRow, pressed && styles.pressed]}>
                  <ThemedText type="smallBold">Tutup</ThemedText>
                </Pressable>
              </>
            ) : (
              <>
                <PillButton
                  label="Buka kamera"
                  disabled={!consented}
                  onPress={async () => {
                    if (!permission?.granted) {
                      const res = await requestPermission();
                      if (!res.granted) {
                        if (!res.canAskAgain) {
                          setError('Izin kamera diblokir. Buka Pengaturan untuk mengizinkannya.');
                          await Linking.openSettings();
                        } else {
                          setError('Izin kamera diperlukan. Kamu masih bisa memilih foto dari galeri.');
                        }
                        setPhase('capture');
                        return;
                      }
                    }
                    setPhase('capture');
                  }}
                />
                <PillButton label="Pilih dari galeri" variant="outline" onPress={pickFromLibrary} />
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  // --- Capture / processing ---
  return (
    <ThemedView style={styles.container}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.cameraWrap}>
          {permission?.granted ? (
            <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
              <View style={styles.silhouetteOverlay} pointerEvents="none">
                <View style={[styles.silhouette, { borderColor: 'rgba(255,255,255,0.8)' }]} />
                <ThemedText type="small" style={styles.silhouetteHint}>
                  Berdiri tegak, seluruh badan masuk bingkai
                </ThemedText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ganti kamera depan/belakang"
                onPress={() => setFacing((value) => (value === 'back' ? 'front' : 'back'))}
                style={styles.flipButton}
                hitSlop={8}>
                <Ionicons name="camera-reverse" size={22} color="#FFFFFF" />
              </Pressable>
            </CameraView>
          ) : (
            <View style={[styles.camera, styles.noCamera, { backgroundColor: theme.background }]}>
              <Ionicons name="image-outline" size={40} color={theme.textSecondary} />
              <ThemedText type="small" themeColor="textSecondary" style={styles.noCameraText}>
                Kamera tidak tersedia. Gunakan galeri.
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.controls}>
          {error ? (
            <View style={[styles.errorBox, { borderColor: theme.warning }]}>
              <Ionicons name="warning-outline" size={16} color={theme.warning} />
              <ThemedText type="small" style={{ color: theme.warning, flex: 1 }}>
                {error}
              </ThemedText>
            </View>
          ) : null}

          {phase === 'processing' ? (
            <PillButton label="Memproses foto…" loading onPress={() => {}} />
          ) : (
            <>
              {permission?.granted ? (
                <PillButton label="Ambil foto seluruh badan" onPress={capture} />
              ) : null}
              <PillButton label="Pilih dari galeri" variant="outline" onPress={pickFromLibrary} />
              <Pressable
                onPress={() => router.back()}
                hitSlop={10}
                accessibilityRole="button"
                style={({ pressed }) => [styles.cancelRow, pressed && styles.pressed]}>
                <ThemedText type="smallBold" themeColor="textSecondary">
                  Tutup
                </ThemedText>
              </Pressable>
            </>
          )}
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

function Guide({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.guideRow}>
      <Ionicons name={icon} size={18} color={theme.primary} />
      <ThemedText type="small" themeColor="textSecondary" style={styles.guideText}>
        {text}
      </ThemedText>
    </View>
  );
}

function fmt(v?: number | null): string {
  return v != null ? `${v}` : '–';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  closeRow: { alignSelf: 'flex-end' },
  title: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 36,
    lineHeight: 42,
    ...(Platform.select({ android: { includeFontPadding: false as const } }) ?? {}),
  },
  subheading: { marginTop: -Spacing.two },
  section: { gap: Spacing.two },
  sectionLabel: { letterSpacing: 0.4 },
  guideRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  guideText: { flex: 1 },
  statRow: { flexDirection: 'row', gap: Spacing.three },
  privacyNote: {},
  consentRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'center' },
  consentText: { flex: 1 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // aspectRatio tetap (bukan flex:1 polos) supaya rasio preview konsisten antar device --
  // tanpa ini, pengukuran dari foto bisa salah skala kalau rasio layar device beda-beda.
  cameraWrap: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 3 / 4,
    alignSelf: 'center',
    marginVertical: Spacing.three,
    borderRadius: 20,
    overflow: 'hidden',
  },
  flipButton: {
    position: 'absolute',
    top: Spacing.three,
    right: Spacing.three,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  camera: { flex: 1 },
  noCamera: { alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  noCameraText: { textAlign: 'center' },
  silhouetteOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  silhouette: {
    width: '45%',
    height: '80%',
    borderWidth: 2,
    borderRadius: 120,
    borderStyle: 'dashed',
  },
  silhouetteHint: {
    color: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    position: 'absolute',
    bottom: Spacing.four,
  },
  controls: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
  errorBox: {
    flexDirection: 'row',
    gap: 8,
    padding: Spacing.three,
    borderRadius: 12,
    borderWidth: 1,
  },
  cancelRow: { alignItems: 'center', paddingVertical: Spacing.two },
  pressed: { opacity: 0.6 },
  webNoticeBox: { gap: Spacing.one, padding: Spacing.three, borderRadius: 12, borderWidth: 1 },
  webNoticeTitle: {},
  webNoticeText: {},
});
