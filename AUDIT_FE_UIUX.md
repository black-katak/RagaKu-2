# Audit Frontend dan UI/UX RagaKu

Tanggal: 29 November 2026
Cakupan: `src/` (semua layar dan komponen), `figma_v2_specs/`, `app.json`, `backend/app/` untuk kontrak API
Metode: baca kode, bandingkan teks dan gaya dengan spec Figma di `figma_v2_specs/*.md`, hitung rasio kontras WCAG, periksa properti aksesibilitas dan kontrak data
Dokumen ini adalah brief kerja. Setiap temuan punya ID, tingkat prioritas, lokasi file, dan cara perbaikan.

## 1. Ringkasan

Fondasinya sehat. Navigasi memakai Expo Router dengan guard yang benar, backend menyimpan kunci API di server, tipe TypeScript dipakai konsisten, dan sudah ada spec Figma per layar di dalam repo.

Tiga akar masalah menjelaskan hampir semua temuan di bawah:

1. Spec Figma ada di repo tapi tidak dipakai sebagai acceptance criteria. Kode menambah elemen yang tidak ada di spec dan mengecilkan ukuran yang sudah ditentukan.
2. Design system tidak lengkap. Token warna kurang warna semantik (peringatan, bahaya, info, link), jadi 14 tempat menulis hex langsung. Skala tipografi di `themed-text.tsx` tidak dipakai, setiap layar mendefinisikan ulang `styles.title` sendiri.
3. Input angka hanya bisa lewat tombol plus dan minus. Tidak ada satu pun field angka yang bisa diketik di 14 pemakaian `NumberStepper`.

Tiga poin audit yang kamu terima semuanya terkonfirmasi, dan dua di antaranya punya sebab tunggal yang bisa diperbaiki di satu file.

## 2. Prioritas

P0, perbaiki sebelum demo berikutnya:

- A1 beban teks di header onboarding
- B1 input angka tidak bisa diketik
- C1 judul layar onboarding 24px, Figma 36px
- E1 kontras teks putih di atas warna primary gagal WCAG AA
- E2 warna teks error paling tidak terbaca di seluruh aplikasi
- G1 kategori BMI salah dan tidak cocok dengan standar yang ditampilkan
- G2 pilihan "Naikkan berat badan" menghasilkan kalori rumatan

P1, perbaiki di sprint ini:

- A2 teks tambahan di layar area bermasalah
- C2 segmented Depan dan Belakang tidak mengubah gambar tubuh
- C3 zona tubuh tidak punya sisi kiri dan kanan
- C4 daftar alat tidak sesuai spec
- D1 warna semantik tidak ada di token
- D2 skala tipografi dilewati setiap layar
- E3 25 elemen interaktif tanpa properti aksesibilitas
- E4 target sentuh diagram tubuh di bawah 44pt
- G3 kardio dan tanpa alat tersimpan sebagai data yang sama
- G4 jawaban onboarding hilang kalau aplikasi ditutup

P2, bayar utang teknis:

- A3 blok catatan latihan terlalu panjang
- C5 judul layar ukuran dan measurement 28px
- D3 `linkPrimary` memakai biru di luar palet
- E5 tinggi komponen dikunci, teks terpotong saat font diperbesar
- F1 `rencana.tsx` 800 baris dengan 7 komponen
- F2 kegagalan muat font tidak ditangani
- F3 `active-session.tsx` tidak terdaftar di grup guard mana pun
- H1 nama model Gemini beda antara README dan konfigurasi

## 3. Beban teks dan arsitektur informasi

### A1 Header onboarding menampilkan 5 teks yang tidak ada di spec (P0)

File: `src/components/ui/onboarding-header.tsx`

Komponen ini dipakai di 4 layar onboarding dan selalu merender:

- lockup "RAGAKU" plus superscript "AI"
- badge "STEP AKTIF"
- eyebrow, isinya "DATA DIRI", "RIWAYAT KESEHATAN", "PERALATAN", "LANGKAH TERAKHIR"
- "1 dari 4"
- "25% Selesai"

`figma_v2_specs/onboarding1_data_diri.md` hanya punya judul, satu kalimat deskripsi, "1 dari 4", dan label tombol. Jadi ada 4 elemen teks yang murni tambahan, dan indikator langkah muncul di posisi yang berbeda dari Figma.

Efeknya bukan cuma kotor. Lima baris teks mendorong isi layar ke bawah, sehingga pada layar 390x844 bagian yang bisa diisi user jadi di bawah lipatan.

Perbaikan: sisakan tombol kembali, progress bar, "x dari 4", judul, deskripsi. Hapus prop `eyebrow` dari tipe komponen dan dari 4 pemanggilnya. Hapus lockup dan badge.

### A2 Layar area bermasalah menambah 3 blok teks (P1)

File: `src/app/onboarding/health.tsx`

Tidak ada di `figma_v2_specs/onboarding2_cedera_depan.md`:

- link "+ Tambah catatan" yang menyembunyikan textarea, sedangkan di Figma textarea langsung terlihat dengan placeholder "Tulis kondisi lain di sini"
- label "Tag Aktif:"
- blok "Catatan latihan" berisi satu paragraf per cedera dari konstanta `PROTECTION_NOTES`

Perbaikan: tampilkan textarea langsung, hapus "Tag Aktif:", dan pindahkan isi `PROTECTION_NOTES` ke layar Rencana tempat informasi itu benar-benar dipakai.

### A3 Blok catatan latihan panjangnya tidak terbatas (P2)

File: `src/app/onboarding/health.tsx`, konstanta `PROTECTION_NOTES`

Satu paragraf dirender per cedera yang dipilih. User yang memilih 4 cedera mendapat 4 paragraf teknis sebelum tombol lanjut. Kalau blok ini dipertahankan, batasi ke satu baris ringkas per cedera atau buat bisa dilipat.

### A4 Badge "AKTIF" di kartu jenis kelamin (P1)

File: `src/app/onboarding/biometric.tsx`

Badge bertuliskan "AKTIF" ditempel di kartu yang terpilih. Kartu itu sudah punya border primary, latar terpilih, dan ikon berwarna. Tiga penanda visual sudah cukup, teks keempat tidak ada di spec. Hapus.

## 4. Input angka

### B1 Angka tidak bisa diketik, hanya bisa ditekan (P0)

File: `src/components/ui/number-stepper.tsx`

Nilai dirender sebagai `ThemedText`, bukan `TextInput`. Tombol plus dan minus sudah ada dan ukurannya benar (44x44), tapi tidak ada jalur input manual sama sekali.

Komponen ini dipakai 14 kali:

- `src/app/onboarding/biometric.tsx` 3 kali, tinggi, berat, target berat
- `src/app/(tabs)/profil.tsx` 4 kali
- `src/app/(tabs)/ukuran.tsx` 5 kali, step 0.5
- `src/app/(tabs)/progress.tsx` 2 kali, berat step 0.1 dan pinggang step 0.5

Hitung biaya nyata dari step kecil:

- Progres, mengubah berat 74 ke 80 kg dengan step 0.1 butuh 60 ketukan
- Ukuran, mengubah lingkar pinggang 80 ke 95 cm dengan step 0.5 butuh 30 ketukan
- Onboarding, mengubah tinggi 175 ke 160 cm butuh 15 ketukan

Perbaikan di satu file memperbaiki keempat belas pemakaian:

- ganti `ThemedText` nilai menjadi `TextInput` dengan `keyboardType="decimal-pad"`, `selectTextOnFocus`, dan `textAlign="center"`
- simpan draft sebagai string di state lokal supaya user bisa menghapus semua angka saat mengetik, lalu clamp ke `min` dan `max` pada `onBlur` dan `onSubmitEditing`
- kalau draft tidak valid saat blur, kembalikan ke nilai terakhir yang sah
- pertahankan tombol plus dan minus di kiri dan kanan, tambahkan `accessibilityLabel` yang menyebut nama field, misal "Tambah tinggi badan"
- hapus `label.toUpperCase()`, spec memakai sentence case ukuran 13 weight 600

Bonus yang perlu dicek sekalian: tombol minus memakai latar netral dengan border, tombol plus memakai latar primary. Dua aksi setara digambarkan dengan bobot visual berbeda. Samakan keduanya sesuai frame Figma.

## 5. Kesesuaian dengan Figma

### C1 Judul layar onboarding 24px, spec 36px (P0)

File: `src/components/ui/onboarding-header.tsx` baris 170

`styles.title` memakai `fontSize: 24` dengan `type="subtitle"`. Keempat spec onboarding menetapkan judul Barlow Condensed weight 800 ukuran 36. Judul tampil 33 persen lebih kecil dari desain, dan ini yang paling kelihatan saat dibandingkan berdampingan.

### C2 Segmented Depan dan Belakang tidak mengubah apa pun (P1)

File: `src/app/onboarding/health.tsx`

`BodyDiagram` dipanggil tanpa prop tampilan. State `bodyView` hanya mengganti teks hint. Jadi user menekan "Belakang", gambar tubuh tetap tampak depan.

Tambahan di file yang sama: teks hint untuk tampilan depan menuliskan "Bahu kiri dipilih." secara hardcode. Kalimat itu copy mock dari Figma dan muncul walaupun user belum memilih apa pun. Ganti dengan kalimat yang dihitung dari pilihan nyata, dan tampilkan kalimat netral kalau belum ada pilihan.

### C3 Zona tubuh tidak punya sisi kiri dan kanan (P1)

File: `src/components/onboarding/body-diagram.tsx`

`BodyZone` hanya `'bahu' | 'punggung' | 'lutut'`. Spec `onboarding2_cedera_depan.md` memberi label "Bahu kanan", "Bahu kiri", "Lutut kanan", "Lutut kiri", dan spec itu juga punya kalimat penjelas bahwa sisi mengikuti tubuh user, bukan layar. Artinya pembedaan sisi memang bagian dari desain.

Perbaikan butuh urutan: perluas tipe `Injury` di `onboarding-context.tsx` dulu agar menampung sisi, baru ubah SVG dan hotspot. Jangan memaksa sisi ke dalam tiga zona yang ada.

### C4 Daftar alat tidak sesuai spec (P1)

File: `src/app/onboarding/equipment.tsx`, bandingkan dengan `figma_v2_specs/onboarding3_peralatan.md`

- chip "Matras" tidak ada di kode
- field "Alat lain (opsional)" dengan placeholder "Contoh: bangku lipat, TRX" belum dibuat
- label chip berbeda: kode menulis "Dumbbell Pasang", "Pull-up Bar Portable", "Resistance Band", spec menulis "Dumbbell", "Pull-up bar", "Resistance band"
- spec memberi chip weight 400, komponen `Chip` selalu memakai `smallBold` weight 700

### C5 Judul layar ukuran dan measurement 28px (P2)

File: `src/app/(tabs)/ukuran.tsx` baris 263, `src/app/measurement.tsx` baris 336

Keduanya memakai `headingBold` 28. Beranda, Progres, Rencana, dan Profil sudah benar di `headingExtraBold` 36. Samakan.

### C6 Angka BMI di Beranda 56px, spec 64px (P2)

File: `src/app/(tabs)/beranda.tsx` baris 326

Spec `beranda.md` menetapkan 64 dengan warna status, misal #B45309 untuk pra-obesitas.

### C7 Label seksi memakai warna dan ukuran yang salah (P1)

Pola ini berulang di semua layar: label seperti "Jenis kelamin", "Usia", "Target utama" dirender dengan `type="smallBold"` dan `themeColor="textSecondary"`, hasilnya 14px abu-abu. Spec menetapkan 15px weight 700 warna #0F172A, yaitu warna teks utama. Label jadi tampak lebih redup dan lebih kecil daripada desain di seluruh aplikasi.

## 6. Design system

### D1 Warna semantik tidak ada di token (P1)

File: `src/constants/theme.ts`

Spec Figma memakai warna status yang tidak ada di `Colors`:

- #B45309 untuk teks peringatan dan status risiko
- #134E4A untuk teks catatan informatif
- #0F766E untuk link dan tab aktif
- #B91C1C untuk kegagalan
- #FFF7ED untuk permukaan peringatan

Karena tidak ada tokennya, warna itu ditulis langsung di 14 tempat, antara lain `src/app/(tabs)/rencana.tsx` baris 573, 574, 603, 605, `src/app/measurement.tsx` baris 343, 389, 390, `src/app/(tabs)/progress.tsx` baris 86, dan `src/app/active-session.tsx` baris 253, 416, 426, 452, 461.

Perbaikan: tambahkan token `warningText`, `warningSurface`, `danger`, `info`, `link`, `success` ke `Colors.light`, lalu ganti semua hex tadi dengan token. Satu perubahan ini juga menutup E1 dan E2 di bawah.

### D2 Skala tipografi dilewati setiap layar (P1)

File: `src/components/themed-text.tsx`

`title` 48px dan `subtitle` 32px tidak dipakai apa adanya di mana pun. Setiap layar mendefinisikan `styles.title` sendiri dengan nilai berbeda: 36 di empat layar tab, 34 di `login.tsx` dan `onboarding/index.tsx`, 28 di `ukuran.tsx` dan `measurement.tsx`, 24 di header onboarding, 26 di `stat-tile.tsx`.

Perbaikan: definisikan skala yang mencerminkan Figma, misalnya `screenTitle` 36/40 ExtraBold, `sectionTitle` 20/24, `bigNumber` 40/44, `statNumber` 30/34, `label` 13 weight 600, `body` 15/22. Lalu hapus semua `styles.title` lokal. Tanpa ini, setiap audit berikutnya akan menemukan ukuran yang melenceng lagi.

### D3 `linkPrimary` memakai biru di luar palet (P2)

File: `src/components/themed-text.tsx` baris 66

Warna `#3c87f7` tidak ada di `Colors` dan bertabrakan dengan identitas teal aplikasi. Gaya `link` dan `linkPrimary` juga tidak menyetel `fontFamily`, jadi teks link jatuh ke font sistem dan keluar dari keluarga Plus Jakarta Sans. Ganti ke token `link` (#0F766E) dan tambahkan `fontFamily`.

## 7. Aksesibilitas

Rasio dihitung dengan rumus WCAG 2.1. Ambang AA untuk teks normal 4.5:1, untuk teks besar 3:1 (teks besar artinya 18.66px bold atau 24px reguler ke atas).

### E1 Teks putih di atas primary gagal AA (P0)

`primary` di `theme.ts` adalah #0D9488. Putih di atasnya hanya 3.74:1.

Yang terkena:

- label `PillButton`, 16px bold, dipakai sebagai tombol utama di setiap layar
- teks `Chip` terpilih, 14px bold
- teks `Segmented` terpilih, 14px bold

Semuanya di bawah ambang 18.66px, jadi tidak lolos sebagai teks besar. Figma memakai #0F766E yang menghasilkan 5.47:1 dan lolos. Ganti `primary` ke #0F766E, atau pakai `primaryDark` untuk permukaan yang berisi teks.

### E2 Warna teks error paling tidak terbaca (P0)

File: `src/components/ui/text-field.tsx`

`errorText` dirender dengan `themeColor="warning"`, yaitu #F97316. Di atas kartu putih rasionya 2.80:1. Pesan kesalahan form, justru teks yang paling perlu dibaca, adalah teks dengan kontras terendah di aplikasi. Figma memakai #B45309 yang menghasilkan 5.02:1.

Catatan terkait: `textMuted` #94A3B8 hanya 2.44:1 di atas latar dan 2.56:1 di atas kartu. Jangan dipakai untuk teks, cukup untuk ikon dekoratif atau garis.

Sekalian: `textSecondary` di kode #64748B memberi 4.53:1, lolos tipis. Figma memakai #475569 yang memberi 7.21:1. Mengikuti Figma menaikkan keterbacaan dan sekaligus menyelesaikan C7.

### E3 Dua puluh lima elemen interaktif tanpa properti aksesibilitas (P1)

Dari 32 `Pressable` di `src/`, hanya `chip.tsx`, `pill-button.tsx`, `app-tabs.web.tsx`, dan `rencana.tsx` yang menyetel `accessibilityRole`, `accessibilityState`, atau `accessibilityLabel`.

Yang perlu ditambahkan paling cepat:

- `number-stepper.tsx`, dua tombol ikon tanpa label. Screen reader hanya membaca ikon.
- `segmented.tsx`, butuh `accessibilityRole="tab"` dan `accessibilityState={{ selected }}`
- `body-diagram.tsx`, tiga hotspot tanpa role, label, maupun state
- `onboarding-header.tsx`, tombol kembali tanpa label
- `slider-track.tsx`, butuh `accessibilityRole="adjustable"`, `accessibilityValue`, dan aksi naik turun. Saat ini usia hanya bisa diatur dengan geser, tidak ada jalur alternatif.

### E4 Target sentuh diagram tubuh di bawah minimum (P1)

File: `src/components/onboarding/body-diagram.tsx`

Yang bisa ditekan hanya tiga label teks kecil, sekitar 40x20 titik, dengan `hitSlop` 8. Masih di bawah 44x44. Lebih parah, lingkaran penanda di SVG, yaitu bagian yang menurut spec diminta untuk diketuk ("Ketuk bagian tubuh yang cedera"), tidak bisa ditekan sama sekali. Tambahkan area tekan transparan minimal 44x44 di atas setiap penanda.

### E5 Tinggi komponen dikunci (P2)

`PillButton` tinggi 56 dan `TextField` tinggi 56 dengan teks 16px. Pada pengaturan ukuran font besar di sistem, teks akan terpotong. Pakai `minHeight` dan padding vertikal, atau batasi `maxFontSizeMultiplier` pada teks di dalam komponen.

## 8. Arsitektur dan kualitas kode

### F1 `rencana.tsx` 800 baris berisi 7 komponen (P2)

File: `src/app/(tabs)/rencana.tsx`

Dalam satu file route ada `MessageBubble`, `ScreeningCard`, `PlanView`, `Checkbox`, dan empat helper pembangun teks. `AGENTS.md` meminta kode non-route berada di luar `src/app/`. Pindahkan ke `src/components/rencana/`.

### F2 Kegagalan muat font tidak ditangani (P2)

File: `src/app/_layout.tsx`

`useFonts` mengembalikan status error, tapi hanya nilai pertama yang dipakai. Kalau font gagal dimuat, `fontsLoaded` tetap false, komponen mengembalikan `null`, dan splash screen tidak pernah ditutup. Aplikasi diam tanpa pesan. Baca nilai error, dan kalau error, lanjutkan render dengan font sistem.

### F3 `active-session.tsx` tidak terdaftar di grup guard (P2)

File: `src/app/_layout.tsx`

Komentar di file itu sudah mencatatnya sebagai utang teknis. Layar itu tidak masuk `Stack.Protected` mana pun, jadi tidak ikut aturan sesi. Daftarkan ke grup `signedIn && completed`.

### F4 Tidak ada daftar virtual (P2)

14 file memakai `ScrollView`, tidak ada `FlatList`. Untuk data sekarang masih wajar. Riwayat progres dan daftar pesan di Rencana adalah yang pertama akan terasa berat, jadi itu dua tempat yang perlu dipantau.

## 9. Korektitas data dan logika

Bagian ini bukan bagian dari audit visual, tapi ikut terbaca saat memeriksa layar dan dampaknya ke user lebih besar daripada temuan tampilan.

### G1 Kategori BMI salah dan tidak cocok dengan standar yang ditampilkan (P0)

File: `src/components/onboarding/onboarding-context.tsx`, fungsi `bmiCategory`

Dua masalah dalam satu fungsi:

- ambangnya 18.5, 25, 30, yaitu ambang WHO, padahal teks di `biometric.tsx` menuliskan "standar Asia-Pasifik". Standar Asia-Pasifik memakai 23 dan 25. Jadi angka yang ditampilkan diberi label standar yang bukan dasar perhitungannya.
- untuk BMI 30 ke atas fungsi mengembalikan "Rasio Otot-Tinggi". Itu bukan kategori BMI dan menyesatkan dalam konteks aplikasi kesehatan.

Perbaikan: pakai satu sumber kebenaran. `src/lib/health.ts` dan `backend/app/services/health.py` sudah menghitung kategori dengan standar yang bisa dipilih. Panggil itu dan hapus fungsi duplikat di context. `estimateBmr` di file yang sama juga menduplikasi rumus Mifflin-St Jeor yang sudah ada di `lib/health.ts`.

### G2 Pilihan "Naikkan berat badan" menghasilkan kalori rumatan (P0)

File: `src/components/onboarding/onboarding-context.tsx`, fungsi `toProfilePatch`

Pemetaannya: `turun-berat` jadi `lose`, `bentuk-otot` jadi `gain`, sisanya jadi `maintain`. Di `biometric.tsx`, opsi berlabel "Naikkan berat badan" memakai nilai `ketahanan`, jadi masuk ke cabang `maintain`. User yang memilih menaikkan berat badan mendapat target kalori rumatan, dan seluruh rencana AI ikut salah.

Perbaikan: ganti nilai opsi ketiga menjadi nama yang sesuai artinya, misal `naik-berat`, lalu petakan ke `gain`. Sekalian putuskan apakah "Target utama" boleh lebih dari satu. Sekarang UI memakai `toggleInList` sehingga bisa pilih banyak, padahal labelnya tunggal dan pemetaannya hanya mengambil satu dengan urutan prioritas.

### G3 Kardio dan tanpa alat tersimpan sebagai data yang sama (P1)

File: `src/app/onboarding/equipment.tsx`, konstanta `CATEGORY_EQUIPMENT`

`kardio` dan `bodyweight` keduanya menghasilkan `equipment: ['bodyweight']`. Backend tidak pernah tahu user memilih kardio, dan kode harus menyimpan `visualOverride` di state lokal hanya supaya kartu yang benar tetap tersorot. `full-gym` juga hanya menyimpan `['barbell']`, sehingga dumbbell, mesin kabel, dan bench yang tertulis di deskripsi kartu ikut hilang.

Perbaikan: tambahkan nilai yang dibutuhkan ke tipe `Equipment`, lalu hapus `visualOverride`. Kalau tipe sudah benar, kategori aktif bisa diturunkan langsung dari data.

### G4 Jawaban onboarding dan catatan cedera tidak tersimpan (P1)

File: `src/components/onboarding/onboarding-context.tsx` dan `src/app/onboarding/health.tsx`

`OnboardingProvider` menyimpan semua jawaban di `useState`. Kalau aplikasi ditutup di tengah onboarding, semuanya hilang dan user mulai dari langkah satu. `src/lib/storage.ts` sudah ada dan bisa dipakai.

Di `health.tsx`, catatan "Riwayat lain" disimpan di `savedNotes` yang juga hanya `useState` di dalam layar. Catatan itu hilang saat pindah layar dan tidak pernah masuk ke `fitness_preferences.injuries` yang dikirim ke backend. Jadi field yang user isi tidak berpengaruh apa pun pada rencana.

### G5 Jenis kelamin dipilih otomatis (P1)

File: `src/app/onboarding/biometric.tsx`

`useEffect` menyetel `gender: 'pria'` kalau belum ada pilihan, dengan alasan agar tombol lanjut tidak tampak pudar. Akibatnya dua hal. Pertama, `disabled={!data.gender}` menjadi kode mati, tombol selalu aktif. Kedua, jenis kelamin adalah input yang mengubah rumus BMR, jadi aplikasi diam-diam memilih nilai yang menentukan hasil, dan user bisa lanjut tanpa pernah menyentuhnya.

Perbaikan: jangan isi otomatis. Kalau tombol pudar dianggap masalah, beri gaya nonaktif yang lebih jelas atau tampilkan pesan pendek yang menyebut apa yang belum dipilih.

Catatan terkait di `toProfilePatch`: `non-biner` dan `rahasia` dipetakan ke `male` untuk keperluan rumus. Keputusannya sudah didokumentasikan di komentar, tapi user tidak diberi tahu. Satu baris penjelasan di UI akan lebih jujur.

## 10. Dokumentasi dan konfigurasi

### H1 Nama model Gemini berbeda antar file (P2)

`README.md` bagian 7 menuliskan `GEMINI_MODEL=gemini-3.5-flash-lite`. `backend/.env.example` dan `backend/app/config.py` memakai `gemini-3.8-flash`. Samakan, dan sebut satu file sebagai sumber kebenaran.

### H2 Izin RECORD_AUDIO diminta tanpa pemakaian (P2)

File: `app.json`

`android.permissions` memuat `android.permission.RECORD_AUDIO`. Tidak ada fitur suara atau video di aplikasi. Izin mikrofon tanpa alasan adalah titik tolak saat peninjauan Play Store dan menurunkan tingkat persetujuan izin. Hapus kecuali ada rencana merekam video.

## 11. Cara kerja untuk Hermes

Masalahnya bukan agennya tidak mampu, tapi tidak ada definisi selesai yang bisa diuji. Ini aturan yang perlu dipasang.

Sebelum menyentuh satu layar:

1. Baca `figma_v2_specs/<layar>.md` dan frame PNG pasangannya di `figma_v2_frames/`.
2. Tulis dua daftar: semua teks yang dirender kode untuk layar itu, dan semua teks di spec.
3. Teks yang ada di kode tapi tidak ada di spec dihapus, kecuali kamu menyetujuinya secara eksplisit. Teks baru tidak boleh ditambahkan.

Saat mengubah kode:

4. Ambil ukuran, weight, dan warna dari spec, satu per satu per teks. Jangan mengira-ngira.
5. Kalau UI butuh state yang belum ada di model data, perbaiki tipe di `onboarding-context.tsx` atau `src/lib/model.ts` lebih dulu. Dilarang memaksa dua pilihan berbeda ke satu nilai, dan dilarang menyimpan maksud user di state lokal layar.
6. Warna hex baru dilarang di file layar. Tambahkan token di `src/constants/theme.ts`, lalu pakai tokennya.
7. Setiap elemen yang bisa ditekan wajib punya `accessibilityRole` dan label yang bisa dibaca, dan area tekan minimal 44x44.

Sebelum melapor selesai:

8. Jalankan `npx tsc --noEmit` dan `npx expo lint`. Keduanya diminta di `AGENTS.md`.
9. Lampirkan tangkapan layar hasil kerja berdampingan dengan frame Figma untuk setiap layar yang diubah.
10. Satu commit per temuan, judul commit menyebut ID temuan dari dokumen ini, misal `fix(onboarding): A1 rampingkan header onboarding`.

Urutan yang disarankan, karena perbaikan di bawah membuka yang di atas:

1. D1 dan D2, token warna dan skala tipografi. Ini memperbaiki E1, E2, C1, C5, C6, C7 sekaligus.
2. B1, input angka manual. Satu file, 14 tempat terdampak.
3. A1, A2, A4, pangkas teks.
4. G1 dan G2, logika BMI dan target. Kecil, dampaknya besar.
5. C2, C3, C4 dan G3, perbaiki model data dulu lalu layarnya.
6. E3 dan E4, aksesibilitas.
7. Sisanya di P2.

## 12. File yang diperiksa

Kode: `src/app/_layout.tsx`, `src/app/index.tsx`, `src/app/login.tsx`, `src/app/onboarding/*`, `src/app/(tabs)/*`, `src/app/measurement.tsx`, `src/app/active-session.tsx`, `src/components/**`, `src/constants/theme.ts`, `src/hooks/*`, `src/lib/api.ts`, `src/lib/model.ts`, `src/lib/health.ts`

Spec: seluruh `figma_v2_specs/*.md`

Backend untuk kontrak: `backend/app/main.py`, `backend/app/schemas.py`, `backend/app/config.py`

Konfigurasi: `app.json`, `package.json`, `tsconfig.json`, `metro.config.js`, `AGENTS.md`, `README.md`
