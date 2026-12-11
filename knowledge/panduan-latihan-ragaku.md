# Panduan Latihan RagaKu

Dokumen ini adalah basis pengetahuan latihan fisik dan menu hemat untuk chatbot aplikasi RagaKu, aplikasi kebugaran untuk pengguna dari berbagai usia, tingkat kebugaran, dan kemampuan biaya. Isinya dirangkum dalam bahasa Indonesia dari pedoman aktivitas fisik lembaga kesehatan dan dari katalog gerakan terbuka. Dokumen ini bukan saran medis. Kalau kamu punya penyakit, cedera, sedang hamil, atau ragu apakah suatu latihan aman, bicarakan dulu dengan dokter atau tenaga kesehatan.

Tanggal penyusunan: 7 Desember 2026. Bagian menu hemat, program, dan contoh permintaan ditambahkan 10 Desember 2026, dengan data harga tanggal 10 Desember 2026. Semua angka dan klaim kesehatan ditandai ID sumber seperti [S1]. Daftar sumber ada di bagian paling akhir.

## Cara membaca dokumen ini

Setiap unit isi adalah satu blok dengan format tetap:

```
### [ID-UNIK] Judul singkat
- tag_usia: ...
- tag_tingkat: ...
- tag_biaya: ...
- tag_kondisi: ...
- sumber: S1, S2
Isi dalam paragraf pendek dan/atau daftar.
```

Nilai tag yang dipakai (satu tag boleh berisi beberapa nilai dipisah koma):

- tag_usia: anak, remaja, dewasa, lansia, semua. Pembagian umur mengikuti pedoman [S1]: anak 3 sampai 5 tahun, anak dan remaja 6 sampai 17 tahun, dewasa 18 sampai 64 tahun, lansia 65 tahun ke atas.
- tag_tingkat: pemula, menengah, mahir, semua. Pemetaan tingkat ke kategori pedoman dijelaskan di LVL-01.
- tag_biaya: tanpa-alat (gratis, hanya badan sendiri atau perabot rumah), alat-murah (matras, resistance band, kettlebell atau dumbbell ringan), gym (barbel, mesin, bangku, batang pull-up), semua.
- tag_kondisi: umum (tidak ada kondisi khusus), bmi-tinggi (berat badan berlebih atau obesitas), hamil (hamil dan pascapersalinan), penyakit-kronis, cedera, disabilitas. Pada blok kondisi, tag menunjukkan kelompok yang dibahas. Pada blok gerakan, bmi-tinggi berarti gerakan tanpa lompatan yang bisa dimulai pelan [S1], dan hamil dipakai hanya untuk gerakan yang contoh di pedoman menyebut alatnya [S1]. Keduanya bukan izin medis.
- sumber: ID sumber yang dipakai blok itu. Blok gerakan memakai S4 (katalog wger).

Penanda khusus: kalimat `Disusun dari pedoman [S..], bukan resep medis.` berarti isinya rangkuman atau turunan dari pedoman, misalnya contoh pola mingguan. Pembagian hari dan urutan latihan di blok seperti itu adalah susunan contoh, bukan anjuran persis dari sumber.

Gerakan di katalog memakai nama istilah umum (misalnya Squat, Push-up, Plank) plus padanan Indonesia. Setiap gerakan menyimpan `wger_id` untuk dicocokkan dengan katalog wger.

## Anjuran per kelompok usia

### [USIA-01] Anak usia 3 sampai 5 tahun
- tag_usia: anak
- tag_tingkat: semua
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S1, S2

Anak prasekolah (3 sampai 5 tahun) sebaiknya aktif bergerak sepanjang hari untuk mendukung tumbuh kembang [S1]. Pengasuh didorong mengajak bermain aktif dengan jenis aktivitas yang beragam [S1]. Panduan untuk anak seusia ini menyebut target sekitar 3 jam gerak per hari, dengan permainan aktif berintensitas ringan, sedang, atau berat [S2]. Untuk anak prasekolah, aktivitas ringan pun dihitung [S1].

### [USIA-02] Anak dan remaja usia 6 sampai 17 tahun: jumlah per hari
- tag_usia: anak, remaja
- tag_tingkat: semua
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S1, S2

Anak dan remaja 6 sampai 17 tahun perlu aktivitas fisik sedang sampai berat minimal 60 menit per hari [S1]. Sebagian besar waktu itu berupa aerobik, dan aerobik berintensitas berat dilakukan minimal 3 hari per minggu [S1]. Di dalam 60 menit itu juga ada penguat otot dan penguat tulang, masing-masing minimal 3 hari per minggu [S1].

- Contoh penguat tulang: berlari, lompat tali, basket, tenis [S1].
- Contoh penguat otot: bermain tarik tambang, memanjat, latihan beban badan atau resistance band [S1].
- Anak yang belum memenuhi target diminta menaikkan aktivitas sedikit demi sedikit, dengan cara yang disukai [S1].
- Aktivitas sedang sampai berat yang singkat pun dihitung [S1].

### [USIA-03] Remaja: cara memenuhi anjuran dan catatan khusus
- tag_usia: remaja
- tag_tingkat: pemula, menengah
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S3

Remaja bisa memenuhi anjuran lewat bermain bebas, olahraga, atau program latihan terstruktur [S1]. Latihan penguat otot untuk remaja bisa berupa angkat beban, resistance band, atau beban badan seperti push-up, pull-up, dan plank [S1]. Latihan beban dengan program formal aman untuk anak dan remaja bila diresepkan dan diawasi dengan benar [S1].

Pedoman AS menyebut remaja perempuan mungkin butuh dukungan tambahan agar tetap aktif, karena aktivitas anak perempuan cenderung turun drastis saat memasuki masa remaja [S1]. Fakta WHO: 86% remaja usia 11 sampai 17 tahun aktif kurang dari tujuh hari dalam seminggu, dengan hari aktif didefinisikan sebagai hari yang mencapai minimal 60 menit aktivitas sedang sampai berat [S3].

Remaja dengan disabilitas sebaiknya berkonsultasi dengan tenaga kesehatan atau spesialis aktivitas fisik untuk jenis dan jumlah yang cocok, dan bila belum bisa memenuhi anjuran tetap aktif sebisanya [S1].

### [USIA-04] Dewasa 18 sampai 64 tahun: anjuran mingguan
- tag_usia: dewasa
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S2
- Bergerak lebih banyak dan kurangi duduk. Sedikit aktivitas lebih baik daripada tidak sama sekali [S1].
- Aerobik: minimal 150 sampai 300 menit per minggu intensitas sedang, atau 75 sampai 150 menit per minggu intensitas berat, atau kombinasi setara. Sebaiknya tersebar sepanjang minggu [S1].
- Manfaat tambahan didapat bila melebihi 300 menit per minggu setara intensitas sedang [S1].
- Penguat otot dengan intensitas sedang atau lebih, melibatkan semua kelompok otot besar, minimal 2 hari per minggu [S1].
- Pedoman edisi kedua tidak lagi mewajibkan sesi minimal 10 menit, jadi aktivitas pendek yang tersebar sepanjang hari tetap dihitung [S2].

Contoh dalam pedoman: seorang mahasiswa yang berjalan cepat ke kelas dan ke tempat lain mengumpulkan minimal 30 menit aktivitas sedang per hari (150 menit per minggu), ditambah kelas kardio, angkat beban dua kali seminggu, dan kegiatan di akhir pekan [S1].

### [USIA-05] Lansia 65 tahun ke atas
- tag_usia: lansia
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1

Anjuran dewasa juga berlaku untuk lansia [S1]. Tambahan khusus lansia:

- Lakukan aktivitas multikomponen yang memuat latihan keseimbangan, aerobik, dan penguat otot [S1].
- Tentukan tingkat usaha berdasarkan kebugaran sendiri (intensitas relatif) [S1].
- Lansia dengan penyakit kronis perlu memahami apakah dan bagaimana kondisinya mempengaruhi kemampuan berolahraga dengan aman [S1].
- Bila tidak bisa mencapai 150 menit aerobik sedang per minggu karena penyakit kronis, tetap aktif sesuai kemampuan dan kondisi [S1].

Manfaat khusus: aktivitas fisik menurunkan risiko jatuh dan cedera akibat jatuh, dan membantu menjaga kemandirian [S1]. Lansia butuh waktu adaptasi lebih lama, sekitar 2 sampai 4 minggu untuk menyesuaikan diri dengan tingkat aktivitas baru [S1].

### [USIA-06] Prinsip untuk semua usia dan manfaat gerak
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S2, S3
- Aktivitas fisik apa pun memberi sedikit manfaat kesehatan [S2]. WHO juga menyebut bahwa berapa pun jumlahnya lebih baik daripada tidak sama sekali, semua gerak dihitung, setiap kelompok usia perlu membatasi waktu duduk, dan penguat otot bermanfaat untuk semua orang [S3].
- Manfaat bisa terasa segera: aktivitas fisik dapat menurunkan kecemasan dan tekanan darah serta memperbaiki kualitas tidur dan sensitivitas insulin [S2].
- Untuk dewasa, aktivitas rutin membantu mencegah beberapa jenis kanker, menurunkan risiko demensia, penyakit jantung, stroke, tekanan darah tinggi, diabetes tipe 2, dan depresi [S2].
- WHO: orang yang kurang aktif memiliki risiko kematian 20 sampai 30% lebih tinggi dibanding yang cukup aktif [S3].
- WHO memperkirakan 31% orang dewasa di dunia belum memenuhi anjuran aktivitas [S3].

## Penyesuaian kondisi tubuh dan keamanan

### [KOND-01] Hamil dan pascapersalinan
- tag_usia: dewasa
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: hamil
- sumber: S1, S3
- Minimal 150 menit aerobik intensitas sedang per minggu selama hamil dan pascapersalinan, sebaiknya tersebar sepanjang minggu [S1].
- Yang sebelum hamil terbiasa aktivitas berat atau sudah aktif boleh melanjutkannya selama hamil dan pascapersalinan [S1].
- Ibu hamil sebaiknya berada di bawah pengawasan tenaga kesehatan, dan bisa berkonsultasi soal penyesuaian aktivitas [S1].
- Penguat otot dan aerobik ringan sampai sedang boleh dimulai atau dilanjutkan bila tidak ada alasan medis untuk menghindari [S1]. Mulai pelan-pelan dan naikkan bertahap [S1].
- Ukuran usaha: skala 0 sampai 10, intensitas sedang di angka 5 sampai 6, atau uji bicara (masih bisa mengobrol tetapi tidak bisa bernyanyi) [S1].
- Hindari gerakan berbaring telentang setelah trimester pertama karena bisa menghambat aliran darah ke rahim dan janin [S1].
- Hindari olahraga kontak atau yang berisiko jatuh atau benturan perut, misalnya sepak bola, basket, berkuda, dan ski menuruni lereng [S1].
- Contoh dalam pedoman: ibu hamil yang berkonsultasi dengan dokter, mengikuti kelas yoga prenatal sekali seminggu, berjalan kaki, memakai resistance band, dan mengganti jalan jauh dengan berenang saat punggung bawah mulai nyeri [S1].
- WHO mencatat aktivitas fisik pada ibu hamil dan pascapersalinan dikaitkan dengan penurunan risiko pre-eklampsia, diabetes gestasional, dan depresi pascapersalinan, tanpa efek buruk pada berat lahir [S3].

### [KOND-02] Penyakit kronis (umum)
- tag_usia: dewasa, lansia
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: penyakit-kronis
- sumber: S1
- Orang dengan penyakit kronis yang mampu: 150 sampai 300 menit aerobik sedang atau 75 sampai 150 menit aerobik berat per minggu, ditambah penguat otot minimal 2 hari per minggu [S1].
- Bila tidak mampu memenuhi angka itu, lakukan aktivitas sesuai kemampuan dan hindari tidak bergerak sama sekali [S1].
- Orang dengan penyakit kronis atau gejala sebaiknya berada di bawah perawatan tenaga kesehatan, dan bisa meminta saran tenaga kesehatan atau spesialis aktivitas fisik tentang jenis dan jumlah yang cocok [S1].
- Penyintas kanker dianjurkan aktif secara rutin, dan rencana latihan disesuaikan dengan kemampuan, status kesehatan, dan efek pengobatan bersama tenaga kesehatan [S1].
- Pedoman tidak membahas terapi atau rehabilitasi, hanya aktivitas untuk kesehatan umum dan pencegahan penyakit [S1].

### [KOND-03] Disabilitas
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: disabilitas
- sumber: S1
- Orang dengan disabilitas yang mampu mengikuti angka anjuran dewasa sebaiknya mengikutinya (aerobik dan penguat otot) [S1]. Bila tidak mampu, bergerak sesuai kemampuan dan hindari tidak aktif [S1].
- Cocokkan jenis latihan dengan kemampuan. Contoh: kondisi yang memengaruhi fungsi kaki bisa mendapat aerobik dari arm ergometer atau berjalan dengan kursi roda [S1].
- Sebagian orang butuh pendampingan, misalnya saat angkat beban [S1]. Saran dari profesional yang berpengalaman di bidang aktivitas fisik dan disabilitas dianjurkan [S1].
- Pada Parkinson, multiple sclerosis, cedera sumsum tulang belakang, dan stroke, program multikomponen (aerobik, penguat otot, keseimbangan) dikaitkan dengan fungsi fisik yang lebih baik [S1].
- Anak dan remaja dengan disabilitas sebaiknya berkonsultasi dengan tenaga kesehatan atau spesialis aktivitas fisik [S1].

### [KOND-04] Osteoartritis (nyeri sendi akibat penuaan)
- tag_usia: dewasa, lansia
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: penyakit-kronis
- sumber: S1
- Aktivitas teratur dianjurkan untuk menurunkan risiko penyakit jantung dan diabetes tipe 2, serta menjaga berat badan sehat [S1]. Bila dilakukan dengan aman, aktivitas tidak memperburuk penyakit atau nyeri [S1].
- Pilih aktivitas berdampak rendah, tidak menyakitkan, dan berisiko cedera sendi rendah. Contoh: berenang, berjalan, tai chi, dan banyak latihan penguat otot [S1].
- Kebanyakan orang mampu aktivitas sedang 150 menit per minggu atau lebih, misalnya 3 sampai 5 hari per minggu selama 30 sampai 60 menit per sesi [S1].
- Berjalan sampai 10.000 langkah per hari tampaknya tidak memperburuk osteoartritis lutut [S1].

### [KOND-05] Diabetes tipe 2
- tag_usia: dewasa, lansia
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: penyakit-kronis
- sumber: S1
- Aktivitas sedang minimal 150 menit per minggu ditambah penguat otot 2 hari per minggu membantu menurunkan risiko penyakit jantung secara nyata. Mendekati 300 menit atau lebih memberi manfaat lebih besar [S1].
- Orang dengan diabetes perlu ekstra hati-hati memantau gula darah, memilih alas kaki yang tepat, dan menghindari cedera pada kaki [S1].
- Sesuaikan aktivitas bersama tenaga kesehatan atau spesialis aktivitas fisik [S1].
- Pedoman tidak membahas diabetes tipe 1 [S1].

### [KOND-06] Tekanan darah tinggi (hipertensi)
- tag_usia: dewasa, lansia
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: penyakit-kronis
- sumber: S1
- Aerobik dan penguat otot sama-sama bermanfaat. Aktivitas sedang sekitar 90 menit per minggu, atau setara dengan intensitas berat, sudah membantu menurunkan risiko penyakit jantung secara nyata, dan jumlah lebih besar memberi manfaat lebih besar [S1].
- Orang dengan hipertensi sebaiknya bekerja sama dengan dokter saat menaikkan aktivitas karena obat mungkin perlu disesuaikan [S1].

### [KOND-07] Berat badan berlebih atau obesitas
- tag_usia: dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat, alat-murah
- tag_kondisi: bmi-tinggi
- sumber: S1

Pedoman tidak memakai angka batas tertentu di sini, hanya istilah berat badan berlebih dan obesitas.

- Manfaat aktivitas fisik umumnya tidak bergantung pada berat badan. Siapa pun yang perlu menurunkan berat badan tetap mendapat manfaat besar dari aktivitas rutin [S1].
- Langkah pertama: penuhi dulu jumlah minimum aktivitas pedoman. Banyak orang butuh lebih dari 150 menit aerobik sedang per minggu untuk menurunkan atau menjaga berat badan, sebagian mencapai 300 menit atau lebih, dan biasanya perlu juga mengatur asupan kalori [S1].
- Aktivitas membantu menurunkan lemak perut dan mempertahankan otot saat berat badan turun [S1].
- Orang yang kurang bugar, termasuk yang berat badan berlebih atau obesitas, lebih berisiko cedera untuk jumlah aktivitas yang sama, jadi kenaikan aktivitas sebaiknya lebih lambat [S1].
- Mulai dari aktivitas sedang secara relatif, dan bila kebugaran sangat rendah mulai dari aktivitas ringan atau campuran ringan dan sedang [S1].
- Semua aktivitas dihitung untuk keseimbangan energi, termasuk naik tangga atau menambah jalan kaki singkat [S1].
- Pilih aktivitas berdampak rendah. Berjalan, berkebun, bersepeda atau sepeda statis, menari, dan berenang adalah aktivitas dengan angka cedera paling rendah [S1].

### [KOND-08] Pernah cedera dan cedera berlebihan (overuse)
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: cedera
- sumber: S1

Bagian ini tipis karena pedoman tidak membahas rehabilitasi cedera.

- Orang yang pernah cedera berisiko cedera lagi di bagian yang sama. Risiko bisa ditekan dengan jumlah aktivitas dan target pribadi yang tepat [S1].
- Mengerjakan berbagai jenis aktivitas dapat mengurangi risiko cedera berlebihan [S1].
- Bila pernah mengalami cedera berlebihan dengan laju kenaikan tertentu, naikkan aktivitas lebih lambat pada kesempatan berikutnya [S1].
- Cedera yang paling umum adalah cedera otot, tulang, dan sendi [S1].
- Risiko cedera berkaitan langsung dengan selisih antara tingkat aktivitas biasa dan tingkat baru. Selisih kecil dan menunggu tubuh beradaptasi menurunkan risiko [S1].

### [KOND-09] Gejala yang perlu ditanyakan ke tenaga kesehatan
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum, penyakit-kronis, cedera
- sumber: S1

Bagian ini tipis. Pedoman tidak memuat daftar tanda henti yang rinci. Yang disebut sumber:

- Orang tanpa penyakit kronis terdiagnosis dan tanpa gejala kemungkinan besar tidak perlu konsultasi sebelum aktif. Gejala yang dicontohkan: nyeri atau tekanan di dada, pusing, dan nyeri sendi [S1].
- Orang yang muncul gejala baru saat menaikkan aktivitas sebaiknya menemui tenaga kesehatan [S1].
- Konsultasi lebih relevan sebelum aktivitas intensitas berat, karena risikonya lebih tinggi dibanding aktivitas sedang [S1].
- Orang sehat yang menaikkan aktivitas secara bertahap umumnya tidak perlu konsultasi dulu [S1].
- Kejadian tidak diinginkan yang disebut: cedera otot dan sendi, kepanasan dan dehidrasi, dan jarang sekali serangan jantung saat berolahraga [S1].

Kebijakan RagaKu, bukan dari sumber: bila gejala di atas muncul saat latihan, berhenti dulu dan hubungi tenaga kesehatan. Sumber hanya menyebut konsultasi, bukan perintah berhenti.

### [KOND-10] Cuaca panas, lingkungan, dan perlengkapan
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1
- Saat sangat panas dan lembap, kurangi risiko dehidrasi dan kepanasan dengan berolahraga di pagi yang sejuk, pindah ke dalam ruangan, mengganti jenis aktivitas (misalnya berenang), menurunkan intensitas, beristirahat, mencari tempat teduh, dan minum cukup [S1].
- Pilih tempat yang terpisah dari kendaraan, terang, ramai, dan terawat. Pakai pakaian reflektif atau lampu bila berolahraga pagi atau malam di luar [S1].
- Pertimbangkan kualitas udara dan hindari berolahraga dekat lalu lintas padat saat polusi tinggi [S1].
- Pakai perlengkapan pelindung dan peralatan yang sesuai, pas, terawat, dan dipakai dengan benar [S1].
- Olahraga kontak atau tabrakan memiliki risiko cedera lebih tinggi, termasuk gegar otak [S1].

### [KOND-11] Prinsip keamanan: mulai rendah dan naik pelan
- tag_usia: semua
- tag_tingkat: pemula
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1
- Pahami risiko, tetapi yakinlah bahwa aktivitas fisik aman untuk hampir semua orang [S1].
- Pilih jenis aktivitas sesuai kebugaran dan tujuan sekarang, karena sebagian aktivitas lebih aman dari yang lain [S1].
- Orang yang belum aktif sebaiknya memulai rendah dan naik pelan (start low and go slow): mulai dari intensitas ringan, lalu naikkan frekuensi dan durasi bertahap [S1].
- Aktivitas paling aman umumnya intensitas sedang, berdampak rendah, dan tanpa tabrakan [S1].
- Berjalan memiliki sepertiga atau kurang dari risiko cedera dibanding berlari dalam jumlah yang biasa dilakukan dewasa [S1].
- Orang yang bugar punya risiko cedera lebih rendah daripada yang tidak bugar. Aktif rutin membantu menaikkan kebugaran [S1].

## Tingkat latihan dan cara naik level

### [LVL-01] Pemetaan pemula, menengah, mahir
- tag_usia: dewasa, lansia
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1

Disusun dari pedoman [S1], bukan resep medis. Pedoman membedakan orang yang belum aktif atau kurang aktif, yang sudah aktif, dan yang sangat aktif. RagaKu memetakannya begini:

- Pemula: belum mencapai setara 150 menit aerobik sedang per minggu. Mulai ringan, durasi pendek, tersebar sepanjang minggu [S1].
- Menengah: sudah memenuhi minimum, yaitu setara 150 menit aerobik sedang dan 2 hari penguat otot per minggu [S1].
- Mahir: melakukan lebih dari setara 300 menit aerobik sedang dan minimal 2 hari penguat otot per minggu [S1].

Pemetaan ini adalah penyederhanaan RagaKu. Pedoman tidak memakai kata pemula, menengah, atau mahir.

### [LVL-02] Mengukur intensitas: skala usaha dan uji bicara
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1
- Skala usaha 0 sampai 10: duduk adalah 0 dan usaha maksimal adalah 10. Intensitas sedang di angka 5 atau 6, intensitas berat mulai dari 7 atau 8 [S1].
- Uji bicara: pada intensitas sedang kamu masih bisa bicara tetapi tidak bisa bernyanyi. Pada intensitas berat kamu hanya bisa mengucapkan beberapa kata sebelum perlu mengambil napas [S1].
- Contoh intensitas sedang: jalan cepat (2,5 mil per jam atau lebih cepat), berenang santai, bersepeda lebih pelan dari 10 mil per jam di jalan datar, menari ballroom atau line dance, pekerjaan kebun umum [S1].
- Contoh intensitas berat: jogging atau lari, berenang lap, bersepeda lebih cepat dari 10 mil per jam, lompat tali, mendaki menanjak, HIIT, kickboxing [S1].
- Orang yang kurang bugar atau lansia mungkin merasakan aktivitas yang tertulis sedang sebagai berat. Mereka sebaiknya mulai dari aktivitas ringan dan naik bertahap. Bagi lansia dan orang yang lama tidak aktif, intensitas relatif (usaha yang dirasakan) lebih tepat daripada angka absolut [S1].
- Aturan praktis: 2 menit aktivitas sedang setara 1 menit aktivitas berat [S1].

### [LVL-03] Pemula: aerobik, langkah awal
- tag_usia: dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S1

Disusun dari pedoman [S1], bukan resep medis.

- Mulai dari aktivitas ringan sampai sedang, durasi pendek, tersebar sepanjang minggu [S1].
- Contoh dari pedoman untuk orang yang belum aktif: jalan 5 menit beberapa kali sehari, 5 sampai 6 hari per minggu, lalu naik ke 10 menit per sesi sebanyak 3 kali sehari, dan kecepatan dinaikkan pelan [S1].
- Menambah aktivitas ringan sampai sedang yang nyaman, misalnya berjalan 5 sampai 15 menit per sesi, 2 sampai 3 kali per minggu, berisiko cedera otot dan sendi rendah dan tidak ada risiko serangan jantung berat yang diketahui [S1].
- Menukar waktu duduk dengan aktivitas ringan seperti pekerjaan rumah ringan sudah memberi manfaat [S1].
- Peningkatan terbesar manfaat terjadi saat berpindah dari tidak aktif sama sekali ke aktif sekitar 60 menit per minggu [S1].
- Butuh berminggu-minggu sampai berbulan-bulan untuk mencapai target 150 menit [S1].

### [LVL-04] Pemula: penguat otot, langkah awal
- tag_usia: dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat, alat-murah
- tag_kondisi: umum
- sumber: S1

Disusun dari pedoman [S1], bukan resep medis.

- Mulai dari 1 hari per minggu dengan usaha ringan atau sedang. Seiring waktu tambah menjadi 2 hari, lalu mungkin lebih dari 2 hari [S1].
- Tiap minggu intensitas boleh dinaikkan sedikit sampai mencapai sedang atau lebih [S1].
- Satu set 8 sampai 12 pengulangan tiap gerakan sudah efektif [S1].
- Pilih gerakan untuk semua kelompok otot besar: kaki, pinggul, punggung, dada, perut, bahu, dan lengan [S1].

### [LVL-05] Menengah: mempertahankan dan menambah
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1

Disusun dari pedoman [S1], bukan resep medis.

- Pertahankan aerobik 150 sampai 300 menit sedang per minggu dan penguat otot minimal 2 hari per minggu [S1].
- Kebanyakan orang yang sudah memenuhi minimum didorong melebihi minimum dan bergerak menuju 300 menit per minggu [S1].
- Penguat otot: 1 set 8 sampai 12 pengulangan efektif, 2 sampai 3 set mungkin lebih efektif [S1].
- Variasikan jenis aktivitas untuk mengurangi risiko cedera berlebihan akibat terlalu banyak satu jenis gerak [S1].

### [LVL-06] Mahir: di atas 300 menit per minggu
- tag_usia: dewasa
- tag_tingkat: mahir
- tag_biaya: gym, alat-murah
- tag_kondisi: umum
- sumber: S1

Disusun dari pedoman [S1], bukan resep medis.

- Orang yang sangat aktif (lebih dari setara 300 menit sedang per minggu dan minimal 2 hari penguat otot) disarankan mempertahankan atau menambah aktivitas, dengan variasi jenis latihan [S1].
- Cara hemat waktu: ganti sebagian aerobik sedang dengan aerobik berat. Dengan aturan 2 banding 1, 150 menit aerobik berat per minggu memberi manfaat setara 300 menit aerobik sedang [S1].
- Pedoman tidak mendefinisikan HIIT dengan angka baku. Durasi kerja maksimal, istirahat, dan jumlah putaran tidak seragam [S1].
- Kenaikan beban tetap bertahap: menambah beban, set, pengulangan, atau hari latihan secara berkala [S1].
- Anak muda yang melampaui anjuran perlu memvariasikan jenis aktivitas untuk mengurangi risiko latihan berlebihan atau cedera [S1].

### [LVL-07] Aturan naik level yang aman
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1
- Naikkan dulu durasi per sesi dan jumlah hari per minggu pada aktivitas sedang. Baru kemudian, bila mau, naikkan intensitas [S1].
- Perhatikan ukuran relatif kenaikan mingguan. Contoh dari pedoman: tambahan 20 menit per minggu pada orang yang sudah jogging 200 menit per minggu adalah kenaikan 10%, tetapi pada orang yang baru 40 menit per minggu itu kenaikan 50% dan lebih berisiko [S1].
- Waktu adaptasi: remaja dan dewasa muda mungkin aman menaikkan sedikit setiap 1 sampai 2 minggu. Lansia butuh sekitar 2 sampai 4 minggu [S1].
- Orang yang kurang bugar, termasuk berat badan berlebih, perlu laju kenaikan lebih lambat [S1].
- Bila dulu pernah cedera berlebihan pada laju tertentu, naikkan lebih pelan kali ini [S1].
- Orang yang terbiasa aktivitas sedang boleh menaikkan ke intensitas berat secara bertahap tanpa harus konsultasi, tetapi gejala baru perlu diperiksakan [S1].

### [LVL-08] Penguat otot: set, pengulangan, dan progres
- tag_usia: dewasa, lansia, remaja
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1
- Penguat otot dihitung bila usahanya sedang atau lebih dan melibatkan kelompok otot besar [S1].
- Tidak ada durasi baku. Lakukan sampai titik di mana pengulangan berikutnya terasa sulit [S1].
- Satu set 8 sampai 12 pengulangan tiap gerakan efektif, 2 sampai 3 set mungkin lebih efektif [S1].
- Penguatan spesifik pada otot yang dipakai, jadi butuh variasi gerakan agar otot berkembang seimbang [S1].
- Progres lewat penambahan beban, jumlah set atau pengulangan, atau hari latihan per minggu [S1].
- Penguat otot umumnya tidak dihitung sebagai aerobik [S1].
- Contoh yang disebut pedoman: angkat beban, resistance band, beban badan (push-up, pull-up, plank, squat, lunge), membawa beban berat, berkebun berat [S1].

### [LVL-09] Pemanasan, pendinginan, dan kelenturan
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1
- Pemanasan sebelum aerobik sedang atau berat menaikkan detak jantung dan napas bertahap. Untuk penguat otot, pemanasan biasanya berupa gerakan yang sama dengan beban lebih ringan [S1].
- Pendinginan di akhir menurunkan detak jantung bertahap [S1].
- Pemanasan dan pendinginan umumnya dianjurkan untuk membantu mencegah cedera dan masalah jantung, dan boleh dihitung sebagai aerobik bila intensitasnya sedang atau lebih [S1].
- Latihan kelenturan menambah jangkauan gerak sendi dan layak jadi bagian program, tetapi manfaat kesehatannya sendiri belum terbukti dan tidak dihitung sebagai aerobik atau penguat otot [S1].

### [LVL-10] Keseimbangan dan latihan multikomponen
- tag_usia: lansia
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat, alat-murah
- tag_kondisi: umum, cedera
- sumber: S1
- Latihan keseimbangan membantu menahan gaya yang bisa menyebabkan jatuh. Program pencegahan jatuh yang diteliti umumnya sekitar 3 sesi per minggu [S1].
- Contoh latihan keseimbangan: berjalan tumit ke ujung kaki (heel-to-toe), berlatih berdiri dari posisi duduk, memakai papan goyang [S1]. Menguatkan otot punggung, perut, dan kaki juga memperbaiki keseimbangan [S1].
- Multikomponen berarti memadukan aerobik, penguat otot, dan keseimbangan. Contoh: jalan (aerobik), angkat beban (penguat otot), lalu berjalan mundur atau menyamping, atau berdiri satu kaki sambil biceps curl [S1].
- Menari ballroom, yoga, tai chi, berkebun, dan olahraga juga bisa multikomponen [S1].
- Untuk lansia yang rapuh (frail), program multikomponen intensitas minimal sedang, 3 kali atau lebih per minggu, 30 sampai 45 menit per sesi, selama minimal 3 sampai 5 bulan tampak paling efektif [S1].

## Pilihan sesuai biaya dan alat

### [BIAYA-01] Tanpa alat dan tanpa biaya
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S1
- Berjalan mudah dimulai dan dipertahankan, tidak butuh keterampilan khusus, fasilitas, atau alat mahal, dan berisiko cedera rendah [S1].
- Latihan beban badan sudah dihitung sebagai penguat otot: push-up, pull-up, plank, squat, lunge [S1].
- Aktivitas harian ikut dihitung: berjalan cepat ke kelas dan ke tempat lain, naik tangga, pekerjaan kebun dan rumah [S1].
- Pilihan gerakan tanpa alat ada di katalog, misalnya GRK-001 (Squat tangan di belakang kepala), GRK-006 (Push-up), GRK-008 (Plank tangan lurus), dan GRK-011 (Jembatan bokong).

### [BIAYA-02] Alat murah: matras, resistance band, kettlebell, dumbbell
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S1, S4
- Pedoman menyebut resistance band dan beban tangan sebagai cara penguat otot, dan kettlebell serta dumbbell sebagai contoh alat yang dipakai di gym kampus [S1].
- Membawa belanjaan atau beban berat dan berkebun juga dihitung sebagai penguat otot [S1].
- Pilihan di katalog: GRK-028 (Tarik band ke samping), GRK-029 (Dayung band sambil duduk), GRK-034 (Deadlift kettlebell), GRK-035 (Goblet squat dengan dumbbell), GRK-036 (Dayung dumbbell dua tangan sambil membungkuk).
- Resistance band tidak butuh titik tambat untuk beberapa gerakan, misalnya GRK-029 (Dayung band sambil duduk) [S4].

### [BIAYA-03] Gym: mesin, barbel, bangku, batang pull-up
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S1, S4
- Contoh dari pedoman: dumbbell, mesin beban, suspension trainer, dan kettlebell untuk melatih semua kelompok otot besar [S1].
- Kelas olahraga di fasilitas kebugaran dan sepeda statis juga dihitung sebagai aerobik [S1].
- Pilihan di katalog: GRK-041 (Squat dengan mesin Smith), GRK-042 (Press dada dengan mesin sambil duduk), GRK-043 (Dayung kabel sambil duduk), GRK-046 (Sumo deadlift), GRK-050 (Hip thrust), GRK-049 (Press barbel di atas kepala), GRK-051 (Pull-up horizontal (Australian pull-up)).
- Gerakan dengan barbel berat dan teknis tidak diberi tag pemula di katalog [S4].

### [BIAYA-04] Aktivitas sehari-hari sebagai latihan
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S1
- Pedoman mencontohkan cara memenuhi anjuran lewat kegiatan yang sudah ada: jalan cepat ke tujuan, naik atau turun tangga dengan cepat, bermain dengan anak, dan berkebun [S1].
- Pilih aktivitas yang disukai dan beragam agar mudah dipertahankan [S1].
- Semua aktivitas ringan, sedang, atau berat ikut dihitung untuk keseimbangan energi [S1].

### [BIAYA-05] Memilih gerakan katalog sesuai alat
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S4

Katalog gerakan di bawah dikelompokkan menurut kebutuhan alat [S4]:

- GRK-001 (Squat tangan di belakang kepala) sampai GRK-026 (Tendangan kepak): tanpa alat atau hanya matras, kursi, dinding.
- GRK-027 (Superman) sampai GRK-040 (Putaran Rusia): alat murah (matras, resistance band, kettlebell, dumbbell).
- GRK-041 (Squat dengan mesin Smith) sampai GRK-052 (Mesin abduksi pinggul): gym (mesin, barbel, bangku, batang).

Ada satu pengecualian: GRK-047 (Hip hinge (menekuk dari pinggul)) bisa dipelajari tanpa alat dan dipakai dengan barbel.

## Katalog gerakan

Langkah di tiap gerakan diterjemahkan dan diringkas dari deskripsi wger (CC BY-SA 4.0) [S4]. Takaran set dan pengulangan memakai LVL-04 sampai LVL-08, bukan dari katalog.

### [GRK-001] Prisoner Squat (Squat tangan di belakang kepala)
- tag_usia: remaja, dewasa
- tag_tingkat: menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat
- otot: Glutes (bokong), Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 1208

Cara melakukan:
1. Berdiri tegak, dada sedikit terangkat, kaki selebar pinggul, ujung kaki lurus ke depan.
2. Taruh tangan di belakang kepala dengan jari saling bertaut ringan, siku mengarah ke samping.
3. Dorong pinggul ke belakang dan tekuk lutut, badan tetap setegak mungkin. Dorong lutut ke arah luar, jangan sampai saling mendekat.
4. Naik lagi lewat tumit dan otot bokong.

Catatan keamanan: Wger menyebut lompatan kecil di akhir sebagai opsi. Pemula sebaiknya melewatkannya. Jaga tulang belakang tetap tidak membungkuk.

### [GRK-002] Slow Squat (Squat lambat)
- tag_usia: remaja, dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4
- alat: tanpa alat
- otot: Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 1963

Cara melakukan:
1. Berdiri dengan dada terangkat dan berat badan di tumit.
2. Turun perlahan selama 3 detik [S4].
3. Tahan 1 detik di posisi bawah [S4].
4. Berdiri kembali dengan kecepatan biasa.

### [GRK-003] Box Squat (Squat ke kursi atau kotak)
- tag_usia: dewasa, lansia
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4, S1
- alat: kursi atau kotak yang kokoh
- otot: Glutes (bokong), Quads (paha depan), Soleus (betis dalam)
- kategori: Legs (kaki)
- wger_id: 977

Cara melakukan:
1. Taruh kursi atau kotak di belakangmu, pilih tinggi yang membuat bokong bisa menyentuhnya dengan punggung tetap lurus.
2. Berdiri selebar bahu, ujung kaki sedikit keluar, inti tubuh kencang.
3. Duduk ke belakang seperti mau duduk di kursi, turun terkendali sampai bokong menyentuh pelan. Jangan menjatuhkan diri.
4. Jeda sebentar, lalu dorong lewat tumit untuk berdiri.

Catatan keamanan: Berdiri dari posisi duduk termasuk contoh latihan keseimbangan untuk lansia menurut pedoman HHS [S1]. Versi dengan barbel di wger tidak dipakai di sini.

### [GRK-004] Reverse Lunges (Lunge ke belakang)
- tag_usia: remaja, dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat
- otot: Glutes (bokong), Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 999

Cara melakukan:
1. Berdiri tegak, kaki selebar pinggul.
2. Langkahkan satu kaki ke belakang.
3. Tekuk kedua lutut perlahan sampai membentuk sudut 90 derajat [S4].
4. Kembali ke posisi berdiri, lalu ulangi dengan kaki bergantian.

### [GRK-005] Supported Split Squat (Split squat dengan pegangan)
- tag_usia: dewasa, lansia
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4
- alat: dinding, kursi, atau penyangga stabil untuk berpegangan
- otot: Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 2557

Cara melakukan:
1. Berdiri dengan satu kaki sekitar satu langkah di depan kaki lainnya, satu tangan berpegangan pada penyangga yang stabil.
2. Turunkan pinggul lurus ke bawah dengan menekuk kedua lutut sampai lutut belakang hampir menyentuh lantai. Badan tegak, tumit depan tetap di lantai.
3. Dorong lewat kaki depan untuk naik.
4. Selesaikan semua pengulangan, lalu ganti sisi.

Catatan keamanan: Pegangan hanya untuk keseimbangan, jangan dipakai untuk menarik badan naik.

### [GRK-006] Push-Up (Push-up)
- tag_usia: remaja, dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat
- otot: Chest (dada)
- kategori: Chest (dada)
- wger_id: 1551

Cara melakukan:
1. Mulai dari posisi plank, tangan sedikit lebih lebar dari bahu, badan lurus dari kepala sampai tumit.
2. Kencangkan inti tubuh, lalu turunkan badan dengan menekuk siku.
3. Turun sampai dada hampir menyentuh lantai dengan tulang belakang tetap netral.
4. Dorong lewat telapak tangan sampai lengan lurus kembali.

Catatan keamanan: Pemula bisa memulai dari versi lutut (GRK knee push-up).

### [GRK-007] Knee Push-Ups (Push-up dengan lutut)
- tag_usia: remaja, dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4
- alat: tanpa alat
- otot: Shoulders (bahu), Chest (dada)
- kategori: Arms (lengan)
- wger_id: 1218

Cara melakukan:
1. Berlutut di lantai dengan lutut rapat, taruh tangan di depan sedikit lebih lebar dari bahu.
2. Pastikan badan membentuk garis lurus dari kepala sampai lutut, tangan tepat di bawah bahu.
3. Turunkan badan dengan menekuk siku sambil menjaga badan stabil. Lutut tetap menempel di lantai.
4. Dorong lewat tangan untuk kembali ke posisi awal.

### [GRK-008] High Plank (Plank tangan lurus)
- tag_usia: remaja, dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4, S1
- alat: tanpa alat (matras bila perlu)
- otot: Abs (perut)
- kategori: Chest (dada), wger mengelompokkannya di sini
- wger_id: 1001

Cara melakukan:
1. Telungkup, taruh telapak tangan menghadap bawah di samping kepala.
2. Angkat badan sampai lengan lurus. Hanya telapak tangan dan jari kaki yang menyentuh lantai.
3. Jaga punggung, lengan, dan kaki tetap lurus.
4. Tahan posisi ini selama durasi latihan.

Catatan keamanan: Pedoman HHS menyebut plank sebagai contoh latihan penguat otot [S1].

### [GRK-009] Side Plank (Plank samping)
- tag_usia: remaja, dewasa
- tag_tingkat: menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat (matras bila perlu)
- otot: Abs (perut)
- kategori: Abs (perut)
- wger_id: 1019

Cara melakukan:
1. Berbaring miring, siku bawah ditekuk 90 derajat dengan lengan bawah di lantai.
2. Angkat panggul dengan mengangkat bahu bawah, lengan bawah tetap di lantai.
3. Jaga kepala, panggul, dan kaki dalam satu garis lurus.
4. Tahan posisi, lalu ganti sisi.

### [GRK-010] Bird Dog (Bird dog (lengan dan kaki berlawanan))
- tag_usia: remaja, dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4
- alat: tanpa alat (matras bila perlu)
- otot: Abs (perut)
- kategori: Abs (perut)
- wger_id: 1572

Cara melakukan:
1. Mulai merangkak, tangan di bawah bahu dan lutut di bawah pinggul, tulang belakang netral.
2. Luruskan lengan kanan ke depan dan kaki kiri ke belakang bersamaan, pinggul tetap rata.
3. Jeda sebentar di posisi terjauh sambil mengencangkan perut dan bokong.
4. Kembali ke awal dan ulangi di sisi sebaliknya.

### [GRK-011] Glute Bridge (Jembatan bokong)
- tag_usia: remaja, dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4, S1
- alat: tanpa alat (wger tidak mencatat alat; matras bila perlu)
- otot: Glutes (bokong)
- kategori: Legs (kaki)
- wger_id: 265

Cara melakukan:
1. Berbaring telentang dengan pinggul dan lutut ditekuk, telapak kaki di lantai.
2. Angkat bokong dari lantai sampai tubuh membentuk garis lurus dari lutut sampai bahu.
3. Turunkan perlahan.

Catatan keamanan: Posisi telentang: bila sedang hamil lewat trimester pertama, hindari gerakan berbaring telentang menurut HHS [S1].

### [GRK-012] Deadbug (Dead bug)
- tag_usia: remaja, dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4, S1
- alat: tanpa alat (wger tidak mencatat alat; matras bila perlu)
- otot: Abs (perut)
- kategori: Abs (perut)
- wger_id: 178

Cara melakukan:
1. Berbaring telentang dengan pinggul dan lutut ditekuk 90 derajat, kedua lengan menunjuk ke langit-langit [S4].
2. Tekan punggung bawah ke lantai sampai celahnya hilang.
3. Luruskan satu kaki sampai tumit menyentuh lantai sambil menghembuskan napas, punggung bawah tetap menempel.
4. Tarik lutut kembali ke posisi awal, lalu ganti kaki.

Catatan keamanan: Posisi telentang: bila sedang hamil lewat trimester pertama, hindari gerakan berbaring telentang menurut HHS [S1].

### [GRK-013] Calf Raises (Angkat tumit satu kaki)
- tag_usia: dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4
- alat: tanpa alat (tepi anak tangga opsional)
- otot: Calves (betis)
- kategori: Calves (betis)
- wger_id: 1021

Cara melakukan:
1. Berdiri di lantai atau di tepi anak tangga untuk jangkauan gerak lebih besar.
2. Angkat satu kaki dari lantai.
3. Naikkan tumit sampai berdiri di ujung jari kaki. Wger menyebut opsi menahan 3 detik [S4].
4. Turunkan tumit perlahan sampai hampir menyentuh lantai. Jangan membanting kaki.

### [GRK-014] Mountain Climbers (Mountain climber)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat
- otot: tidak dirinci di wger (seluruh badan)
- kategori: Chest (dada), wger mengelompokkannya di sini
- wger_id: 996

Cara melakukan:
1. Mulai di posisi plank tinggi, tangan tepat di bawah bahu, kepala sejajar punggung.
2. Tarik satu lutut ke arah tengah badan sambil kaki lain tetap lurus.
3. Dengan gerakan melompat, luruskan kaki yang tertekuk dan tarik lutut lainnya.
4. Ulangi bergantian.

Catatan keamanan: Jaga punggung setegak mungkin, jangan membungkuk atau melorot. Gerakan ini melibatkan lompatan, jadi kurang cocok untuk pemula, lansia, dan orang dengan berat badan berlebih yang baru mulai.

### [GRK-015] 4-count Burpees (Burpee 4 hitungan)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat
- otot: tidak dirinci di wger (seluruh badan)
- kategori: Chest (dada), wger mengelompokkannya di sini
- wger_id: 997

Cara melakukan:
1. Berdiri tegak, kaki selebar pinggul.
2. Jongkok rendah dan topang badan dengan tangan di lantai di antara lutut, punggung lurus.
3. Loncatkan kaki ke belakang sampai posisi plank tinggi.
4. Loncatkan kaki kembali ke posisi jongkok, lalu ulangi.

Catatan keamanan: Gerakan ini melibatkan lompatan dan beban besar pada sendi. Tidak untuk pemula.

### [GRK-016] Marching High Knees (Berbaris angkat lutut)
- tag_usia: remaja, dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum, bmi-tinggi
- sumber: S4
- alat: tanpa alat
- otot: Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 1965

Cara melakukan:
1. Berdiri tegak, angkat satu lutut ke arah dada setinggi yang nyaman.
2. Ayunkan lengan yang berlawanan ke depan seperti saat berjalan.
3. Jaga perut tetap aktif supaya badan tetap tegak.
4. Bergantian kaki dengan ritme teratur dan terkendali.

Catatan keamanan: Wger menggolongkannya sebagai latihan kardio dan mobilitas berdampak rendah.

### [GRK-017] Bicycle Crunches (Crunch sepeda)
- tag_usia: dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4, S1
- alat: tanpa alat (matras bila perlu)
- otot: Abs (perut)
- kategori: Abs (perut)
- wger_id: 1412

Cara melakukan:
1. Berbaring telentang, tangan di belakang kepala, kaki lurus.
2. Angkat bahu dari lantai, tarik satu lutut ke dada dan putar badan sampai siku berlawanan menyentuh lutut.
3. Ganti sisi dengan gerakan mengayuh sepeda, tetap terkendali.

Catatan keamanan: Posisi telentang: bila sedang hamil lewat trimester pertama, hindari gerakan berbaring telentang menurut HHS [S1].

### [GRK-018] Chair Dips (Dips dengan kursi)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: kursi yang kokoh
- otot: Triceps (belakang lengan)
- kategori: Shoulders (bahu)
- wger_id: 1774

Cara melakukan:
1. Duduk di tepi depan kursi, punggung lurus, tangan memegang tepi kursi.
2. Dengan lengan lurus, angkat bokong dan geser ke depan beberapa senti dari kursi.
3. Turunkan badan perlahan, punggung lurus, sampai lengan membentuk sudut siku-siku.
4. Naik lagi sampai lengan lurus, lalu ulangi.

Catatan keamanan: Pastikan kursi tidak bergeser.

### [GRK-019] Clamshell (Clamshell (kerang terbuka))
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat (matras bila perlu)
- otot: Glutes (bokong), Abs (perut)
- kategori: Abs (perut)
- wger_id: 1823

Cara melakukan:
1. Ambil posisi plank samping dengan siku dan lengan bawah di lantai, kaki sedikit ditekuk.
2. Angkat lutut atas sambil menjaga kedua kaki tetap berdekatan, seperti kerang membuka.
3. Turunkan perlahan. Jaga inti tubuh stabil dan pinggul tetap sejajar.

### [GRK-020] Child's Pose (Pose anak (peregangan))
- tag_usia: dewasa
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4, S1
- alat: tanpa alat (matras bila perlu)
- otot: tidak dirinci di wger (punggung)
- kategori: Back (punggung)
- wger_id: 1002

Cara melakukan:
1. Mulai merangkak, lutut dan ujung kaki menyentuh lantai.
2. Buka lutut selebar pinggul, lalu pada saat menghembuskan napas duduk ke belakang di atas tumit.
3. Rilekskan tubuh bagian atas, turunkan dahi ke lantai dan biarkan tangan bergeser ke depan.
4. Tahan pose. Untuk keluar, jalankan tangan kembali ke bawah bahu lalu bangun ke posisi duduk.

Catatan keamanan: Peregangan sendiri tidak dihitung sebagai latihan aerobik atau penguat otot menurut HHS [S1].

### [GRK-021] Single Leg RDL (Deadlift satu kaki tanpa beban)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat (beban tangan opsional)
- otot: Hamstrings (paha belakang)
- kategori: Legs (kaki)
- wger_id: 1388

Cara melakukan:
1. Berdiri tegak, kencangkan inti tubuh, lalu angkat satu kaki dari lantai.
2. Dengan punggung lurus, tekuk pinggul dan condongkan badan ke depan tanpa memutar pinggul.
3. Turun sampai terasa regangan di paha belakang kaki yang menumpu, lalu kembali berdiri.
4. Ulangi di kedua sisi.

Catatan keamanan: Butuh keseimbangan di satu kaki. Tidak diberi tag lansia atau pemula.

### [GRK-022] Cobra Stretch (Peregangan kobra)
- tag_usia: dewasa
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat (matras bila perlu)
- otot: Abs (perut)
- kategori: Back (punggung)
- wger_id: 1450

Cara melakukan:
1. Berbaring telungkup, taruh tangan di bawah bahu.
2. Tekan telapak tangan ke lantai dan angkat dada, pinggul tetap di lantai, siku sedikit menekuk, bahu rileks.
3. Tahan beberapa detik, lalu turunkan perlahan.

### [GRK-023] Knee to Chest Stretch (Peregangan lutut ke dada)
- tag_usia: dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4, S1
- alat: tanpa alat (matras bila perlu)
- otot: Glutes (bokong)
- kategori: Legs (kaki)
- wger_id: 1452

Cara melakukan:
1. Berbaring telentang dengan kaki lurus.
2. Tarik satu lutut ke dada, peluk tulang kering atau belakang paha dengan kedua tangan.
3. Tarik lutut perlahan lebih dekat, kaki lain tetap lurus di lantai. Tahan 15 sampai 30 detik [S4].
4. Ganti sisi.

Catatan keamanan: Posisi telentang: bila sedang hamil lewat trimester pertama, hindari gerakan berbaring telentang menurut HHS [S1].

### [GRK-024] Posterior Pelvic Tilt (Kemiringan panggul ke belakang)
- tag_usia: dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4, S1
- alat: tanpa alat (matras bila perlu)
- otot: Abs (perut)
- kategori: Abs (perut)
- wger_id: 2488

Cara melakukan:
1. Berbaring telentang dengan lutut ditekuk dan telapak kaki rata di lantai.
2. Ratakan punggung bawah ke lantai dengan memiringkan panggul ke belakang, kencangkan perut dan bokong.
3. Tahan 5 detik [S4], lalu lepaskan.

Catatan keamanan: Posisi telentang: bila sedang hamil lewat trimester pertama, hindari gerakan berbaring telentang menurut HHS [S1].

### [GRK-025] Quadriceps Stretch (Peregangan paha depan)
- tag_usia: dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat (dinding untuk berpegangan)
- otot: Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 2687

Cara melakukan:
1. Berdiri dengan satu kaki, berpegangan pada dinding bila perlu.
2. Pegang pergelangan kaki yang lain dan tarik tumit pelan ke arah bokong.
3. Jaga kedua lutut tetap berdekatan dan dorong panggul sedikit ke depan tanpa melengkungkan punggung.
4. Ganti sisi.

### [GRK-026] Flutter Kicks (Tendangan kepak)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S4, S1
- alat: tanpa alat (matras bila perlu)
- otot: Abs (perut), Obliquus externus abdominis (perut samping)
- kategori: Abs (perut)
- wger_id: 235

Cara melakukan:
1. Berbaring telentang, angkat kedua kaki lurus sekitar 45 derajat dari lantai [S4].
2. Turunkan satu kaki sampai hampir menyentuh lantai sementara kaki lain naik. Kaki tetap kaku.
3. Jaga kepala tetap terangkat dengan perut bagian atas yang kencang, lalu bergantian.

Catatan keamanan: Posisi telentang: bila sedang hamil lewat trimester pertama, hindari gerakan berbaring telentang menurut HHS [S1].

### [GRK-027] Superman (Superman)
- tag_usia: remaja, dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: matras
- otot: Glutes (bokong), Lats (punggung lebar)
- kategori: Back (punggung)
- wger_id: 636

Cara melakukan:
1. Berbaring telungkup dengan lengan lurus ke depan dan kaki lurus.
2. Angkat lengan dan kaki bersamaan seperti terbang, kencangkan punggung bawah.
3. Tahan sekitar 2 sampai 5 detik sesuai kemampuan [S4], tetap bernapas.
4. Turunkan perlahan.

### [GRK-028] Band Pull-Aparts (Tarik band ke samping)
- tag_usia: remaja, dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: alat-murah
- tag_kondisi: umum, hamil
- sumber: S4, S1
- alat: resistance band
- otot: tidak dirinci di wger (punggung atas)
- kategori: Back (punggung)
- wger_id: 1380

Cara melakukan:
1. Pegang band dengan lengan lurus di depan setinggi bahu.
2. Jaga siku sedikit menekuk dan tidak bergerak.
3. Tarik band ke samping sampai menyentuh atau dekat dada.
4. Kembalikan lengan perlahan sambil menahan tegangan band.

Catatan keamanan: Pedoman HHS memuat contoh ibu hamil yang memakai resistance band untuk latihan kekuatan atas arahan dokter [S1].

### [GRK-029] Seated Band Row (Dayung band sambil duduk)
- tag_usia: remaja, dewasa, lansia
- tag_tingkat: pemula
- tag_biaya: alat-murah
- tag_kondisi: umum, hamil
- sumber: S4, S1
- alat: resistance band
- otot: Lats (punggung lebar)
- kategori: Back (punggung)
- wger_id: 2635

Cara melakukan:
1. Duduk di lantai dengan kaki lurus ke depan dan punggung tegak. Kaitkan band di telapak kedua kaki, pegang ujungnya dengan masing-masing tangan.
2. Tarik band ke arah tulang rusuk bawah dengan menarik siku lurus ke belakang dan merapatkan tulang belikat.
3. Jaga dada terangkat dan badan diam, jangan mengayun ke belakang.
4. Luruskan lengan perlahan untuk kembali.

Catatan keamanan: Wger menyebut gerakan ini berguna saat posisi membungkuk terasa tidak nyaman, dan tidak butuh titik tambat. Pedoman HHS memuat contoh ibu hamil yang memakai resistance band [S1].

### [GRK-030] Band Face Pulls (Tarik band ke wajah)
- tag_usia: dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: resistance band
- otot: Lats (punggung lebar), bahu belakang
- kategori: Back (punggung)
- wger_id: 1732

Cara melakukan:
1. Berdiri dan pegang band setinggi wajah untuk tarikan horizontal.
2. Tarik siku tinggi dan lebar ke arah wajah.
3. Rapatkan tulang belikat saat menarik, lalu kembali perlahan.

Catatan keamanan: Wger menyebut gerakan ini melatih punggung atas dan bahu belakang.

### [GRK-031] Banded Clamshell (Clamshell dengan band)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: resistance band
- otot: Glutes (bokong), Abs (perut)
- kategori: Legs (kaki)
- wger_id: 1842

Cara melakukan:
1. Ambil posisi plank samping dengan siku dan lengan bawah di lantai, kaki sedikit ditekuk.
2. Rentangkan band yang dilipat dua di antara paha, sedikit di atas lutut.
3. Angkat lutut atas dengan kaki tetap berdekatan, lalu turunkan perlahan.
4. Jaga inti tubuh stabil dan pinggul sejajar.

### [GRK-032] Banded Monster Walk (Jalan menyamping dengan band)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: mini band
- otot: Glutes (bokong)
- kategori: Legs (kaki)
- wger_id: 2665

Cara melakukan:
1. Pasang mini band melingkari kedua paha sedikit di atas lutut. Berdiri selebar pinggul sehingga band tegang.
2. Turun ke seperempat squat dengan dada terangkat.
3. Berjalan maju dengan langkah diagonal kecil, dorong tiap kaki keluar melawan band. Lutut mengarah searah jari kaki, jangan jatuh ke dalam.
4. Setelah sejumlah langkah, berjalan mundur kembali dengan band tetap tegang.

### [GRK-033] Band Terminal Knee Extension (Luruskan lutut melawan band)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: resistance band dan tempat menambat yang stabil
- otot: Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 2494

Cara melakukan:
1. Lingkarkan band di belakang satu lutut dan tambatkan ujung lainnya di tempat stabil di depanmu.
2. Berdiri dengan kaki terbuka depan-belakang, lutut yang berband ditekuk dan jadi kaki depan.
3. Luruskan lutut melawan tarikan band dan tahan kontraksi paha depan sampai 5 detik [S4], lalu lepaskan.

### [GRK-034] Kettlebell Deadlifts (Deadlift kettlebell)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: kettlebell
- otot: Hamstrings (paha belakang), Glutes (bokong)
- kategori: Back (punggung)
- wger_id: 1003

Cara melakukan:
1. Berdiri selebar pinggul dengan kettlebell di antara pergelangan kaki, punggung lurus, pandangan ke depan.
2. Tekuk pinggul dan sedikit tekuk lutut, pegang gagang kettlebell.
3. Kencangkan perut dan bokong, lalu berdiri tegak.
4. Tekuk pinggul lagi untuk menurunkan kettlebell ke lantai.

Catatan keamanan: Jangan menekuk lutut seperti squat sebagai pengganti menekuk pinggul, jangan membulatkan punggung saat meraih, dan jangan bersandar ke belakang saat berdiri. Wger menyebut kesalahan bentuk bisa menyebabkan cedera.

### [GRK-035] Dumbbell Goblet Squat (Goblet squat dengan dumbbell)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: dumbbell
- otot: Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 203

Cara melakukan:
1. Pegang satu dumbbell dengan kedua tangan di dekat dada, kaki selebar bahu, lutut sedikit menekuk.
2. Turun sampai paha sejajar lantai dengan punggung lurus. Dorong pinggul ke belakang supaya lutut tetap di atas kaki.
3. Naik kembali dengan lutut tidak dikunci.
4. Berat badan di tumit, pandangan ke depan atau sedikit ke atas.

### [GRK-036] Bent Over Dumbbell Rows (Two Arms) (Dayung dumbbell dua tangan sambil membungkuk)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: dua dumbbell
- otot: Lats (punggung lebar), Trapezius (punggung atas)
- kategori: Back (punggung)
- wger_id: 2669

Cara melakukan:
1. Pegang satu dumbbell di tiap tangan. Tekuk pinggul dengan mendorong bokong ke belakang sampai badan sekitar 45 sampai 75 derajat dari lantai [S4].
2. Biarkan dumbbell menggantung di bawah bahu dengan punggung rata dan dada terangkat.
3. Tarik dumbbell ke arah rusuk dan pinggul, siku memimpin, rapatkan tulang belikat.
4. Turunkan dengan terkendali.

Catatan keamanan: Tekuk dari pinggul, bukan dari punggung bawah, dan jangan membulatkan tulang belakang.

### [GRK-037] Bent Over Dumbbell Rows (Single Arm) (Dayung dumbbell satu tangan)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: dumbbell
- otot: Lats (punggung lebar)
- kategori: Back (punggung)
- wger_id: 81

Cara melakukan:
1. Pegang dumbbell, tekuk pinggul sampai tangan menggantung sedikit di bawah lutut.
2. Pertahankan sudut badan, tarik siku ke belakang dengan mengencangkan punggung dan merapatkan tulang belikat di atas.
3. Jangan berdiri tegak di tiap pengulangan, pastikan tangan turun melewati lutut setiap kali.

### [GRK-038] Dumbbell Floor Press (Press dumbbell di lantai)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4, S1
- alat: dua dumbbell
- otot: Chest (dada)
- kategori: Chest (dada)
- wger_id: 1084

Cara melakukan:
1. Berbaring telentang dengan lutut ditekuk dan telapak kaki di lantai, pegang dumbbell.
2. Tekan dumbbell ke atas sampai siku lurus.
3. Turunkan perlahan sampai lengan atas bersandar di lantai dekat badan, jeda, lalu tekan lagi.

Catatan keamanan: Posisi telentang: bila sedang hamil lewat trimester pertama, hindari gerakan berbaring telentang menurut HHS [S1].

### [GRK-039] Dumbbell Calf Raise (Angkat tumit dengan dumbbell)
- tag_usia: dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: dua dumbbell
- otot: Calves (betis)
- kategori: Calves (betis)
- wger_id: 2661

Cara melakukan:
1. Berdiri tegak dengan dumbbell di tiap tangan, lengan di samping, kaki selebar pinggul.
2. Naik ke ujung jari kaki setinggi mungkin dan jeda sebentar.
3. Turunkan tumit perlahan sampai betis terasa meregang. Lutut lurus tapi tidak dikunci.

Catatan keamanan: Untuk jangkauan lebih besar, wger menyarankan berdiri dengan bagian depan telapak kaki di anak tangga atau piringan beban.

### [GRK-040] Russian Twist (Putaran Rusia)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S4
- alat: dumbbell atau beban lain, matras
- otot: Abs (perut), Obliquus externus abdominis (perut samping), Lats
- kategori: Abs (perut)
- wger_id: 1193

Cara melakukan:
1. Pegang dumbbell atau beban lain dengan dua tangan. Pilih yang tidak terlalu berat supaya bentuk tetap terjaga.
2. Condongkan badan ke belakang sampai sekitar 45 derajat dari lantai [S4].
3. Putar lengan ke satu sisi setinggi dada, lalu ke sisi lain. Satu putaran ke kedua sisi dihitung 1 pengulangan.

### [GRK-041] Smith Machine Squat (Squat dengan mesin Smith)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: mesin Smith (wger tidak mencatat alat)
- otot: Glutes (bokong), Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 1747

Cara melakukan:
1. Berdiri dengan kaki sedikit di depan batang, selebar bahu. Taruh batang di bahu atas seperti back squat.
2. Lepas batang dari kaitnya dengan memutarnya.
3. Turun perlahan dengan menekuk lutut dan pinggul sampai paha sejajar lantai atau sedikit lebih rendah, jeda sebentar.
4. Dorong lewat tumit untuk kembali berdiri.

Catatan keamanan: Wger menyebut lintasan batang yang tetap membuat gerakan lebih mudah diatur dibanding squat barbel bebas.

### [GRK-042] Seated Bench Press (chest press machine) (Press dada dengan mesin sambil duduk)
- tag_usia: dewasa
- tag_tingkat: pemula, menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: mesin chest press (wger menandainya dengan bench, tetapi deskripsinya memakai mesin)
- otot: Chest (dada)
- kategori: Chest (dada)
- wger_id: 1094

Cara melakukan:
1. Atur mesin supaya pegangan sejajar dada bagian bawah saat duduk. Punggung rata di sandaran.
2. Pegang tiap gagang, dada membusung, kepala menempel sandaran kepala.
3. Dorong gagang ke depan pelan-pelan sampai lengan hampir lurus, jeda sebelum terkunci.
4. Kembalikan gagang ke posisi awal dengan terkendali.

### [GRK-043] Seated Cable Row (Dayung kabel sambil duduk)
- tag_usia: dewasa
- tag_tingkat: pemula, menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: mesin kabel (cable machine)
- otot: Lats (punggung lebar)
- kategori: Back (punggung)
- wger_id: 1117

Cara melakukan:
1. Duduk di mesin dengan kaki menapak sedikit lebih lebar dari bahu, lutut sedikit menekuk, pegang gagang kabel.
2. Duduk tegak, kencangkan perut dan punggung bawah supaya badan tetap tegak lurus lantai.
3. Gulung bahu ke belakang dan ke bawah, tarik gagang ke arah tepat di atas pusar sambil merapatkan tulang belikat.
4. Jeda sebentar, lalu kembalikan gagang tanpa membungkukkan badan ke depan.

### [GRK-044] Facepull (Face pull dengan kabel)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: mesin kabel dengan tali
- otot: Trapezius (punggung atas)
- kategori: Shoulders (bahu)
- wger_id: 222

Cara melakukan:
1. Pasang tali di katrol setinggi dada. Mundur sampai lengan terentang penuh, berdiri dengan satu kaki di depan dan lutut sedikit menekuk.
2. Rapatkan tulang belikat dan tarik tali sedikit ke atas ke arah wajah. Bayangkan menarik kedua ujung tali menjauh satu sama lain.
3. Di dekat wajah, putar lengan ke luar sampai buku jari menghadap langit-langit.
4. Tahan 1 detik [S4], lalu turunkan perlahan.

### [GRK-045] Seated Back Extension Machine (Mesin ekstensi punggung sambil duduk)
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: mesin back extension
- otot: Lats, Serratus anterior (otot samping dada)
- kategori: Back (punggung)
- wger_id: 1143

Cara melakukan:
1. Atur kursi dan bantalan punggung sampai bantalan setinggi tulang belikat atau punggung tengah.
2. Duduk dengan pinggul dan punggung bawah menempel, telapak kaki di pijakan, silangkan lengan di dada atau pegang gagang.
3. Hembuskan napas dan dorong bantalan ke belakang dengan otot punggung bawah sampai tulang belakang sejajar pinggul. Jeda 1 detik [S4].
4. Tarik napas dan kembali perlahan, jangan biarkan beban menghantam.

### [GRK-046] Sumo Deadlift (Sumo deadlift)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: barbel dengan beban (wger tidak mencatat alat)
- otot: Hamstrings (paha belakang), Glutes (bokong), Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 630

Cara melakukan:
1. Dekati barbel di lantai sampai batang berada di tengah telapak kaki, kaki dibuka sangat lebar. Tekuk pinggul dan pegang batang dengan lengan tepat di bawah bahu dan di dalam kaki.
2. Tarik napas, turunkan pinggul, pandangan ke depan, dada terangkat. Dorong lantai sambil membuka kaki ke samping dengan berat di bagian belakang telapak.
3. Luruskan pinggul dan lutut. Saat batang melewati lutut, dorong pinggul ke batang dan rapatkan tulang belikat.
4. Kembalikan beban ke lantai dengan menekuk pinggul dan mengendalikannya.

Catatan keamanan: Gerakan teknis dengan beban berat. Tidak diberi tag pemula.

### [GRK-047] Hip Hinge (Hip hinge (menekuk dari pinggul))
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: tanpa-alat, gym
- tag_kondisi: umum
- sumber: S4
- alat: tanpa alat untuk mempelajari pola gerak (wger menandai barbel)
- otot: Hamstrings (paha belakang), Glutes (bokong)
- kategori: Legs (kaki)
- wger_id: 1578

Cara melakukan:
1. Berdiri selebar pinggul dengan lutut sedikit menekuk.
2. Dorong pinggul ke belakang sambil menjaga punggung lurus, badan condong ke depan dan dada tetap terangkat.
3. Teruskan sampai badan hampir sejajar lantai atau terasa regangan di paha belakang.
4. Dorong lewat tumit dan majukan pinggul untuk kembali berdiri.

Catatan keamanan: Wger menyebut pola ini dasar bagi deadlift, ayunan kettlebell, dan good morning.

### [GRK-048] Barbell Step Back Lunge (Lunge mundur dengan barbel)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: barbel
- otot: Quads (paha depan)
- kategori: Legs (kaki)
- wger_id: 1830

Cara melakukan:
1. Berdiri selebar pinggul dengan barbel di punggung atas. Punggung lurus, dada terangkat, perut kencang.
2. Langkahkan satu kaki ke belakang dan turun dengan menekuk kedua lutut sampai lutut belakang hampir menyentuh lantai.
3. Dorong lewat kaki belakang untuk kembali berdiri.
4. Ulangi dengan kaki lain secara bergantian.

### [GRK-049] Overhead Barbell Press (Press barbel di atas kepala)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: barbel
- otot: Shoulders (bahu)
- kategori: Shoulders (bahu)
- wger_id: 1893

Cara melakukan:
1. Berdiri dengan kaki rapat dan pegang batang sedikit lebih lebar dari bahu.
2. Letakkan batang di dada bagian atas.
3. Kencangkan inti tubuh dan dorong batang lurus ke atas sampai lengan lurus.
4. Turunkan batang kembali ke dada dengan terkendali.

### [GRK-050] Hip Thrust (Hip thrust)
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4, S1
- alat: barbel dan bangku, bantalan untuk kenyamanan
- otot: Glutes (bokong)
- kategori: Legs (kaki)
- wger_id: 294

Cara melakukan:
1. Letakkan batang di paha atas, tepat di bawah pangkal paha. Telapak kaki tepat di bawah lutut.
2. Dorong pinggul ke atas sampai badan membentuk garis lurus dari lutut sampai bahu.
3. Gunakan bantalan di batang supaya nyaman.

Catatan keamanan: Bila posisinya membuatmu berbaring telentang dan kamu hamil lewat trimester pertama, hindari menurut HHS [S1].

### [GRK-051] Australian Pull-Ups (Pull-up horizontal (Australian pull-up))
- tag_usia: dewasa
- tag_tingkat: menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: batang tinggi atau suspension bar
- otot: Shoulders (bahu), Biceps, Lats (punggung lebar)
- kategori: Arms (lengan)
- wger_id: 1219

Cara melakukan:
1. Berbaring di bawah batang tinggi atau suspension bar yang ketinggiannya pas, pegang batang dengan telapak menghadap ke arahmu.
2. Luruskan badan dari kepala sampai kaki, lengan lurus, bahu stabil.
3. Tekuk siku dan tarik dada ke batang sambil merapatkan tulang belikat.
4. Tahan sebentar di atas, lalu turun perlahan sampai lengan lurus.

### [GRK-052] Machine Hip Abduction (Mesin abduksi pinggul)
- tag_usia: dewasa
- tag_tingkat: pemula, menengah, mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S4
- alat: mesin hip abduction (wger tidak mencatat alat)
- otot: Glutes (bokong)
- kategori: Legs (kaki)
- wger_id: 1748

Cara melakukan:
1. Duduk di mesin dengan punggung menempel bantalan dan paha bagian dalam di bantalan.
2. Atur kursi supaya sendi pinggul sejajar poros mesin.
3. Mulai dengan kaki rapat atau sedikit menekan bantalan, lalu dorong kaki ke luar perlahan sampai jangkauan nyaman terjauh. Jeda sebentar.
4. Kembali ke posisi awal dengan terkendali.

## Contoh pola mingguan

### [POLA-01] Dewasa pemula tanpa alat
- tag_usia: dewasa
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis.

Aerobik:
- Minggu awal: jalan 5 menit beberapa kali sehari, 5 sampai 6 hari [S1].
- Lalu naik ke 10 menit per sesi, 3 kali sehari, dan percepat langkah pelan-pelan [S1].
- Tujuan akhir: setara 150 menit aerobik sedang per minggu, dicapai dalam berminggu-minggu sampai berbulan-bulan [S1].

Penguat otot (mulai 1 hari per minggu, intensitas ringan sampai sedang, lalu naik ke 2 hari [S1]). Satu set 8 sampai 12 pengulangan tiap gerakan [S1]:
- GRK-003 (Squat ke kursi atau kotak)
- GRK-004 (Lunge ke belakang)
- GRK-007 (Push-up dengan lutut)
- GRK-011 (Jembatan bokong)
- GRK-010 (Bird dog (lengan dan kaki berlawanan))
- GRK-008 (Plank tangan lurus)

Penutup: GRK-023 (Peregangan lutut ke dada), GRK-025 (Peregangan paha depan), atau GRK-020 (Pose anak (peregangan)).

### [POLA-02] Dewasa menengah dengan alat murah
- tag_usia: dewasa
- tag_tingkat: menengah
- tag_biaya: alat-murah
- tag_kondisi: umum
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis.

Aerobik: 150 sampai 300 menit sedang per minggu, tersebar sepanjang minggu [S1]. Contoh susunan: 5 sesi masing-masing 30 menit jalan cepat atau bersepeda, hasilnya 150 menit.

Penguat otot minimal 2 hari per minggu untuk semua kelompok otot besar. Gunakan 1 set 8 sampai 12 pengulangan, dan 2 sampai 3 set bila ingin menambah [S1]:
- Hari A: GRK-035 (Goblet squat dengan dumbbell), GRK-038 (Press dumbbell di lantai), GRK-029 (Dayung band sambil duduk), GRK-034 (Deadlift kettlebell), GRK-039 (Angkat tumit dengan dumbbell), GRK-008 (Plank tangan lurus).
- Hari B: GRK-004 (Lunge ke belakang), GRK-036 (Dayung dumbbell dua tangan sambil membungkuk), GRK-006 (Push-up), GRK-028 (Tarik band ke samping), GRK-032 (Jalan menyamping dengan band), GRK-009 (Plank samping).

### [POLA-03] Dewasa mahir di gym
- tag_usia: dewasa
- tag_tingkat: mahir
- tag_biaya: gym
- tag_kondisi: umum
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis.

Aerobik: di atas setara 300 menit sedang per minggu, atau ganti sebagian dengan aerobik berat (150 menit berat setara 300 menit sedang) [S1]. Contoh: 3 sesi aerobik berat masing-masing 50 menit, hasilnya 150 menit berat [S1].

Penguat otot minimal 2 hari per minggu untuk semua kelompok otot besar, dengan 2 sampai 3 set 8 sampai 12 pengulangan [S1]:
- Hari bawah: GRK-041 (Squat dengan mesin Smith), GRK-046 (Sumo deadlift), GRK-048 (Lunge mundur dengan barbel), GRK-050 (Hip thrust), GRK-052 (Mesin abduksi pinggul).
- Hari atas: GRK-042 (Press dada dengan mesin sambil duduk), GRK-043 (Dayung kabel sambil duduk), GRK-049 (Press barbel di atas kepala), GRK-051 (Pull-up horizontal (Australian pull-up)), GRK-044 (Face pull dengan kabel), GRK-045 (Mesin ekstensi punggung sambil duduk).

Variasikan jenis latihan dan naikkan beban atau set bertahap [S1].

### [POLA-04] Lansia pemula tanpa alat
- tag_usia: lansia
- tag_tingkat: pemula
- tag_biaya: tanpa-alat
- tag_kondisi: umum, cedera
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis.

- Ukur usaha dengan intensitas relatif (skala 0 sampai 10 atau uji bicara) [S1].
- Aerobik: mulai jalan lambat 5 menit beberapa kali sehari, 5 sampai 6 hari per minggu, lalu 10 menit per sesi 3 kali sehari. Naikkan pelan-pelan, perlu 2 sampai 4 minggu untuk beradaptasi [S1].
- Penguat otot: mulai 1 hari per minggu dengan usaha ringan atau sedang, lalu 2 hari [S1]. Pilihan gerakan: GRK-003 (Squat ke kursi atau kotak), GRK-005 (Split squat dengan pegangan), GRK-011 (Jembatan bokong), GRK-029 (Dayung band sambil duduk).
- Keseimbangan: sekitar 3 sesi per minggu (angka dari studi pencegahan jatuh) [S1]. Contoh: GRK-016 (Berbaris angkat lutut), berdiri dari kursi lewat GRK-003 (Squat ke kursi atau kotak), dan jalan tumit ke ujung kaki [S1].
- Peregangan: GRK-023 (Peregangan lutut ke dada), GRK-025 (Peregangan paha depan), GRK-024 (Kemiringan panggul ke belakang).
- Lansia dengan penyakit kronis perlu bicara dengan tenaga kesehatan tentang batas aman [S1].

### [POLA-05] Remaja pemula
- tag_usia: remaja
- tag_tingkat: pemula
- tag_biaya: tanpa-alat, alat-murah
- tag_kondisi: umum
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis.

- Target akhir: minimal 60 menit per hari aktivitas sedang sampai berat, dengan aerobik berat minimal 3 hari, penguat otot minimal 3 hari, dan penguat tulang minimal 3 hari per minggu [S1].
- Mulai dari aktivitas yang disukai dan tambah hari serta menit sedikit demi sedikit [S1]. Remaja dan dewasa muda bisa menaikkan sedikit setiap 1 sampai 2 minggu [S1].
- Penguat tulang: lompat tali, berlari, basket, tenis, olahraga dengan lompatan atau perubahan arah cepat [S1].
- Penguat otot dengan beban badan atau band: GRK-007 (Push-up dengan lutut), GRK-008 (Plank tangan lurus), GRK-004 (Lunge ke belakang), GRK-002 (Squat lambat), GRK-028 (Tarik band ke samping).
- Perbanyak variasi, termasuk olahraga tim, agar tetap menyenangkan [S1].

### [POLA-06] Berat badan berlebih atau obesitas, pemula
- tag_usia: dewasa
- tag_tingkat: pemula
- tag_biaya: tanpa-alat, alat-murah
- tag_kondisi: bmi-tinggi
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis.

- Aerobik berdampak rendah: jalan kaki, sepeda statis, berenang, atau menari. Mulai dari ringan dengan 5 menit beberapa kali sehari, lalu naik bertahap [S1].
- Naikkan lebih lambat dari rata-rata. Perhatikan besar kenaikan mingguan relatif terhadap yang sudah dilakukan [S1].
- Tujuan awal: setara 150 menit aerobik sedang per minggu. Sebagian orang butuh 300 menit atau lebih dan perlu mengatur asupan kalori bersama aktivitas [S1].
- Penguat otot mulai 1 hari per minggu dengan usaha ringan atau sedang, lalu naik ke 2 hari [S1]. Pilihan tanpa lompatan: GRK-003 (Squat ke kursi atau kotak), GRK-007 (Push-up dengan lutut), GRK-011 (Jembatan bokong), GRK-029 (Dayung band sambil duduk), GRK-010 (Bird dog (lengan dan kaki berlawanan)).
- Sering-sering memecah aktivitas: naik tangga atau jalan singkat ikut dihitung [S1].

### [POLA-07] Hamil dengan pengawasan tenaga kesehatan
- tag_usia: dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: tanpa-alat, alat-murah
- tag_kondisi: hamil
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis.

- Bicarakan rencana dengan dokter atau bidan lebih dulu dan beri tahu perkembangan selama hamil [S1].
- Tujuan: minimal 150 menit aerobik sedang per minggu, tersebar sepanjang minggu [S1].
- Contoh dalam pedoman: kelas yoga prenatal sekali seminggu, jalan 30 menit tiga hari per minggu (90 menit), lalu tambah jalan 60 menit dan 30 menit penguat otot dengan resistance band di akhir pekan. Total 150 menit sedang dengan gerakan yang menghindari berbaring telentang. Saat punggung bawah mulai nyeri, jalan jauh diganti berenang [S1].
- Penguat otot dengan band: GRK-028 (Tarik band ke samping), GRK-029 (Dayung band sambil duduk).
- Hindari berbaring telentang setelah trimester pertama dan hindari olahraga kontak atau berisiko jatuh [S1].

## Menu hemat dan harga

Bagian ini membantu Coach menyusun menu yang masuk akal secara harga dan gizi. Harga diambil dari data harga rata-rata nasional SP2KP Kementerian Perdagangan [S5]. Energi dan protein diambil dari data Tabel Komposisi Pangan Indonesia (TKPI) [S6]. Ukuran porsi dan pembagian piring mengikuti Pedoman Gizi Seimbang Kementerian Kesehatan [S7][S8]. Ini bukan anjuran diet medis. Kebutuhan kalori harian per orang tidak ada di dokumen ini.

### [HARGA-01] Cara membaca harga: tanggal, daerah, dan batas data
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5

- Tanggal data harga: 10 Desember 2026. Itu tanggal terbaru yang dinyatakan API SP2KP saat data diambil pada 10 Desember 2026 [S5]. Coach selalu menyebut tanggal ini saat menyebut harga.
- Angka yang dipakai adalah Harga Nasional Tertimbang (HNT). Situs SP2KP menjelaskan bahwa sejak Februari 2026 harga nasional memakai indikator HNT dari 514 kabupaten dan kota dengan bobot konsumsi SBH 2022 BPS [S5]. Dari dua ukuran HNT yang ada di data (bobot penduduk dan bobot SBH), dokumen ini memakai yang berbobot SBH, karena itu yang dijelaskan situs [S5].
- Level harga (produsen atau konsumen) tidak dinyatakan di data yang diambil. Karena itu Coach menyebutnya "harga rata-rata nasional dari SP2KP", bukan "harga eceran" atau "harga di pasar kamu" [S5].
- Harga berbeda antar daerah, antar pasar, dan antar hari. Angka nasional hanya patokan. Coach menyebut ini setiap kali memberi total harga menu [S5].
- Satuan harga mengikuti sumber: kebanyakan per kg, minyak goreng per liter, mie instan per bungkus, ayam kampung per ekor [S5].
- Bahan yang tidak ada di daftar HNT atau nilainya kosong pada 10 Desember 2026 ditulis "harga tidak ada di sumber". Coach tidak menurunkan harganya dari bahan lain (misalnya harga tempe tidak ditebak dari harga kedelai) dan tidak menganggapnya gratis. Daftar bahan tanpa harga ada di HARGA-03 [S5].
- Biaya bumbu, minyak, air, gas, dan ongkos masak tidak dihitung dalam total menu di bagian ini.

### [HARGA-02] Harga rata-rata nasional: pangan pokok, lauk, dan protein
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5

Harga rata-rata nasional (HNT berbobot SBH) tanggal 10 Desember 2026 [S5]. Harga di daerahmu bisa berbeda.

| Bahan (nama di sumber) | Harga rata-rata nasional (Rp) | Satuan di sumber |
|---|---|---|
| Beras medium | 14.037 | per kg |
| Beras premium | 15.711 | per kg |
| Beras SPHP Bulog | 12.375 | per kg |
| Daging ayam ras | 38.700 | per kg |
| Telur ayam ras | 27.575 | per kg |
| Telur ayam kampung | 54.477 | per kg |
| Daging sapi paha belakang | 144.745 | per kg |
| Daging sapi paha depan | 143.495 | per kg |
| Daging sapi sandung lamur | 104.952 | per kg |
| Daging sapi tetelan | 83.866 | per kg |
| Daging sapi impor beku | 117.701 | per kg |
| Ikan kembung | 44.944 | per kg |
| Udang basah | 77.604 | per kg |
| Kedelai impor | 14.029 | per kg |
| Kedelai lokal | 14.464 | per kg |
| Tahu putih | 12.113 | per kg |
| Tempe bungkus | 14.747 | per kg |
| Daging ayam kampung | 76.167 | per ekor |

### [HARGA-03] Harga rata-rata nasional: sayur, buah, bumbu, gula, minyak, dan lainnya
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5

Harga rata-rata nasional (HNT berbobot SBH) tanggal 10 Desember 2026 [S5]. Harga di daerahmu bisa berbeda.

| Bahan (nama di sumber) | Harga rata-rata nasional (Rp) | Satuan di sumber |
|---|---|---|
| Kangkung | 9.869 | per kg |
| Sawi hijau | 13.591 | per kg |
| Kacang panjang | 12.745 | per kg |
| Ketimun sedang | 11.047 | per kg |
| Tomat | 17.110 | per kg |
| Kentang sedang | 16.523 | per kg |
| Pisang lokal | 14.149 | per kg |
| Jeruk lokal | 21.471 | per kg |
| Bawang merah | 35.707 | per kg |
| Bawang putih honan | 33.873 | per kg |
| Bawang putih kating | 37.939 | per kg |
| Cabai merah besar | 60.078 | per kg |
| Cabai merah keriting | 69.764 | per kg |
| Cabai rawit hijau | 53.671 | per kg |
| Cabai rawit merah | 79.255 | per kg |
| Gula pasir curah | 18.795 | per kg |
| Gula pasir kemasan | 19.476 | per kg |
| Tepung terigu | 12.701 | per kg |
| Garam halus | 11.057 | per kg |
| Minyakita | 15.847 | per liter |
| Minyak goreng sawit curah | 19.349 | per liter |
| Minyak goreng sawit kemasan premium | 22.675 | per liter |
| Mie instan | 3.240 | per bungkus |

Bahan berikut harga tidak ada di sumber pada 10 Desember 2026 [S5]:

- Ada di daftar SP2KP tetapi nilai HNT kosong: ikan tongkol, ikan bandeng, ikan teri, jagung lokal pipilan, kacang hijau, kacang tanah, ketela pohon (singkong), buncis, bawang bombai, daging babi, daging kerbau impor beku, beras khusus, susu bubuk, susu kental manis.
- Tidak ada di daftar HNT yang diambil: bayam, wortel, ubi jalar.

### [HARGA-04] Harga per porsi dengan hitungan
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6, S7

Rumus: harga per kg x berat porsi dalam gram / 1.000, dibulatkan ke rupiah terdekat. Harga per kg dari HARGA-02 dan HARGA-03 (10 Desember 2026) [S5]. Berat porsi mengikuti penukar porsi Permenkes 41/2014: nasi 100 g, tempe 2 potong sedang 50 g, tahu 100 g (2 potong sedang), telur ayam 1 butir 55 g, daging ayam dan ikan segar 1 potong sedang 40 g, sayur 100 g (sekitar 1 gelas setelah dimasak dan ditiriskan), buah 50 g (1 pisang ambon sedang) [S7]. Penukar 1 porsi nasi: kentang 210 g, singkong 120 g, ubi jalar kuning 135 g [S7].

| Bahan dan porsi | Berat porsi (g) | Harga per kg (Rp) | Hitungan | Harga per porsi (Rp) |
|---|---|---|---|---|
| Nasi, 1 porsi | 100 | 14.037 | 14.037 x 50 / 1.000 (50 g beras, lihat HARGA-04) | 702 |
| Tempe, 1 porsi | 50 | 14.747 | 14.747 x 50 / 1.000 | 737 |
| Tahu, 1 porsi | 100 | 12.113 | 12.113 x 100 / 1.000 | 1.211 |
| Telur ayam ras, 1 butir | 55 | 27.575 | 27.575 x 55 / 1.000 | 1.517 |
| Daging ayam ras, 1 potong sedang | 40 | 38.700 | 38.700 x 40 / 1.000 | 1.548 |
| Ikan kembung, 1 potong sedang | 40 | 44.944 | 44.944 x 40 / 1.000 | 1.798 |
| Kangkung, 1 porsi sayur | 100 | 9.869 | 9.869 x 100 / 1.000 | 987 |
| Sawi hijau, 1 porsi sayur | 100 | 13.591 | 13.591 x 100 / 1.000 | 1.359 |
| Tomat, 1 porsi sayur | 100 | 17.110 | 17.110 x 100 / 1.000 | 1.711 |
| Pisang lokal, 1 buah sedang | 50 | 14.149 | 14.149 x 50 / 1.000 | 707 |
| Kentang, penukar 1 porsi nasi | 210 | 16.523 | 16.523 x 210 / 1.000 | 3.470 |

Catatan hitungan:

- Nasi (perkiraan dokumen ini, bukan angka sumber): 100 g nasi bernilai 180 kkal dan 100 g beras giling mentah bernilai 359 kkal [S6]. Dengan 180 / 359 x 100 = 50,1 g, 100 g nasi dianggap setara energi dengan sekitar 50 g beras. Harga nasi per porsi dihitung dari 50 g beras medium. Dengan beras premium (15.711 per kg) hasilnya 786, dengan beras SPHP Bulog (12.375 per kg) hasilnya 619 [S5]. Perkiraan ini tidak menghitung air dan cara masak.
- Harga dihitung dari berat yang dibeli per kg tanpa memperhitungkan bagian yang tidak dimakan (tulang, kulit, kepala, kulit buah). TKPI mencatat berat yang dapat dimakan ikan kembung 50%, ikan bandeng 61%, telur ayam ras 89%, pisang ambon 60% [S6]. Biaya sebenarnya per porsi yang termakan bisa lebih tinggi dari tabel.
- Pasangan nama antara data harga dan TKPI: "Pisang lokal" dipasangkan dengan "Pisang ambon, segar", "Sawi hijau" dengan "Sawi, segar", "Tempe bungkus" dengan "Tempe kedelai murni, mentah", "Tahu putih" dengan "Tahu, mentah", "Daging ayam ras" dengan "Ayam, daging, segar" [S5][S6]. Pasangan ini pilihan dokumen ini karena nama di dua sumber tidak sama persis.
- Bahan tanpa harga di HARGA-03 tidak punya harga per porsi. Coach menulis "harga tidak ada di sumber".

### [GIZI-01] Energi dan protein per 100 g (TKPI)
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S6

Data komposisi pangan TKPI, per 100 g bahan, dengan berat yang dapat dimakan seperti tercatat di kolom terakhir [S6].

| Nama pangan di TKPI | Kode TKPI | Energi (kkal) per 100 g | Protein (g) per 100 g | Berat dapat dimakan (%) |
|---|---|---|---|---|
| Nasi | AP0001 | 180 | 3,0 | 100 |
| Beras giling, mentah | AR0001 | 359 | 8,0 | 100 |
| Tepung terigu | AP0025 | 333 | 9,0 | 100 |
| Tempe kedelai murni, mentah | CP0077 | 201 | 20,0 | 100 |
| Tahu, mentah | CP0061 | 89 | 10,0 | 100 |
| Telur ayam ras, segar | HR0002 | 154 | 12,0 | 89 |
| Ayam, daging, segar | FR0005 | 298 | 18,0 | 100 |
| Ikan oci/kembung, segar | GR0050 | 125 | 21,0 | 50 |
| Ikan tongkol, segar | GR0070 | 100 | 13,0 | 100 |
| Ikan bandeng, segar | GR0007 | 123 | 20,0 | 61 |
| Kacang hijau, kering, mentah | CR0061 | 323 | 22,0 | 100 |
| Bayam, segar | DR0008 | 18 | 0,0 | 71 |
| Kangkung, segar | DR0100 | 35 | 3,0 | 62 |
| Sawi, segar | DR0141 | 28 | 2,0 | 87 |
| Tomat merah, segar | DR0161 | 28 | 1,0 | 100 |
| Wortel, segar | DR0166 | 41 | 1,0 | 80 |
| Pisang ambon, segar | ER0074 | 108 | 1,0 | 60 |
| Pisang kepok, segar | ER0081 | 109 | 0,0 | 73 |
| Ketela pohon/singkong, segar | BR0016 | 154 | 1,0 | 75 |
| Ubi jalar, kuning, segar | BR0028 | 106 | 0,0 | 85 |
| Kentang, segar | BR0013 | 67 | 2,0 | 91 |

Angka diambil apa adanya dari TKPI. Nilai protein 0,0 g pada bayam, ubi jalar kuning, dan pisang kepok adalah angka yang tercatat di sumber. Coach tidak memakainya sebagai bukti bahwa bahan itu tidak mengandung protein dan tidak memakainya untuk membandingkan protein sayur [S6].

### [GIZI-02] Energi dan protein per porsi
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S6, S7

Rumus: nilai per 100 g dari GIZI-01 x berat porsi / 100, energi dibulatkan ke kkal terdekat dan protein ke satu desimal. Berat porsi dari Permenkes 41/2014, sama dengan HARGA-04 [S6][S7]. Angka ini tidak mengoreksi bagian yang tidak dimakan.

| Bahan | Berat porsi (g) | Energi per porsi (kkal) | Protein per porsi (g) |
|---|---|---|---|
| Nasi | 100 | 180 | 3,0 |
| Tempe | 50 | 100 | 10,0 |
| Tahu | 100 | 89 | 10,0 |
| Telur ayam ras (1 butir) | 55 | 85 | 6,6 |
| Daging ayam (1 potong sedang) | 40 | 119 | 7,2 |
| Ikan kembung (1 potong sedang) | 40 | 50 | 8,4 |
| Ikan tongkol (1 potong sedang) | 40 | 40 | 5,2 |
| Ikan bandeng (1 potong sedang) | 40 | 49 | 8,0 |
| Kacang hijau kering (penukar 1 porsi tempe) | 25 | 81 | 5,5 |
| Kangkung (1 porsi sayur) | 100 | 35 | 3,0 |
| Sawi (1 porsi sayur) | 100 | 28 | 2,0 |
| Tomat (1 porsi sayur) | 100 | 28 | 1,0 |
| Wortel (1 porsi sayur) | 100 | 41 | 1,0 |
| Bayam (1 porsi sayur) | 100 | 18 | 0,0 |
| Pisang ambon (1 buah sedang) | 50 | 54 | 0,5 |
| Singkong (penukar 1 porsi nasi) | 120 | 185 | 1,2 |
| Ubi jalar kuning (penukar 1 porsi nasi) | 135 | 143 | 0,0 |
| Kentang (penukar 1 porsi nasi) | 210 | 141 | 4,2 |

Permenkes 41/2014 mencatat angka per porsinya sendiri: nasi 100 g bernilai 175 kkal dan 4 g protein, tempe 50 g bernilai 80 kkal dan 6 g protein, ikan segar 40 g bernilai 50 kkal dan 7 g protein [S7]. Angkanya berbeda dari TKPI karena sumber datanya berbeda. Dokumen ini memakai TKPI untuk semua hitungan menu agar konsisten, dan Coach menyebut sumbernya bila ditanya.

### [GIZI-03] Protein per rupiah: lauk mana yang paling murah per gram protein
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6

Rumus: protein per 100 g (GIZI-01) dibagi harga per 100 g (HARGA-02), dikali 1.000. Harga per 100 g adalah harga per kg dibagi 10, tanggal 10 Desember 2026 [S5][S6].

| Lauk | Protein per 100 g (g) | Harga per 100 g (Rp) | Protein per Rp1.000 (g) |
|---|---|---|---|
| Tempe | 20,0 | 1.475 | 13,6 |
| Tahu | 10,0 | 1.211 | 8,3 |
| Telur ayam ras | 12,0 | 2.758 | 4,4 |
| Daging ayam ras | 18,0 | 3.870 | 4,7 |
| Ikan kembung | 21,0 | 4.494 | 4,7 |

- Pada data ini, tempe dan tahu memberi protein paling banyak per rupiah. Daging ayam ras, ikan kembung, dan telur ayam ras berada di kisaran 4,4 sampai 4,7 g per Rp1.000.
- Ikan kembung dan telur punya bagian yang tidak dimakan (berat dapat dimakan 50% dan 89%), jadi nilai per rupiahnya untuk yang termakan lebih rendah dari tabel [S6].
- Ikan tongkol dan ikan bandeng punya data gizi tetapi harga tidak ada di sumber, sehingga tidak masuk perbandingan [S5][S6].

### [MENU-01] Menyusun menu hemat dengan pola Isi Piringku
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S7, S8

Pedoman Gizi Seimbang menyebut visual sajian sekali makan sebagai "Piring Makanku" [S7]. Materi Kemenkes menamainya "Isi Piringku" [S8]. Keduanya memuat pembagian separuh dan separuh berikut.

- Setiap kali makan, separuh (50%) piring diisi sayur dan buah, separuh lainnya makanan pokok dan lauk pauk [S7][S8].
- Porsi sayur lebih banyak dari buah, dan porsi makanan pokok lebih banyak dari lauk pauk [S7].
- Minum dianjurkan setiap kali makan, boleh sebelum, saat, atau sesudah makan [S7]. Cuci tangan dengan sabun sebelum dan sesudah makan [S7][S8].
- Konsumsi sayur dan buah untuk remaja dan dewasa dianjurkan 400 sampai 600 g per hari, sekitar dua pertiganya sayur. Untuk balita dan anak usia sekolah 300 sampai 400 g per hari [S7].
- Lauk hewani 2 sampai 4 porsi per hari (setara 80 sampai 160 g daging ayam atau ikan) dan lauk nabati 2 sampai 4 porsi per hari (setara 100 sampai 200 g tempe atau 200 sampai 400 g tahu). Jumlahnya bergantung pada kelompok umur dan kondisi seperti hamil, menyusui, dan lansia [S7].
- Syarat bahan makanan pokok menurut materi Kemenkes mencakup harganya murah dan mudah didapat. Beras, jagung, sagu, umbi, kentang, dan produk olahan gandum disebut sebagai contoh pokok [S8].
- Anjuran 5 porsi sayur dan buah sehari tercantum di materi Kemenkes [S8].

Langkah Coach menyusun menu hemat:

1. Pilih satu porsi makanan pokok. Pada data 10 Desember 2026, nasi (HARGA-04, perkiraan 702) jauh lebih murah per porsi dibanding kentang sebagai penukar nasi (3.470) [S5][S7].
2. Pilih lauk. Gunakan GIZI-03: tempe dan tahu paling murah per gram protein, lalu telur, ayam, dan ikan kembung. Campur lauk nabati dan hewani bila memungkinkan [S5][S6][S7].
3. Isi separuh piring dengan sayur dan buah. Jangan memotong sayur dan buah demi menghemat, karena pembagian separuh itu bagian dari pedoman [S7].
4. Hitung total harga dengan HARGA-04, energi dan protein dengan GIZI-02.
5. Sebut tanggal data harga dan bahwa harga berbeda antar daerah.

Anjuran aktivitas fisik tidak mengikuti angka di materi Isi Piringku. Coach memakai blok USIA dan LVL untuk itu.

### [MENU-02] Contoh menu satu kali makan dan totalnya
- tag_usia: dewasa
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6, S7

Lima contoh menu untuk satu orang dan satu kali makan. Susunannya contoh hitungan, bukan anjuran jumlah makan. Berat bahan dan porsi mengikuti HARGA-04, harga dari 10 Desember 2026, energi dan protein dari GIZI-02. Total adalah jumlah angka per bahan yang sudah dibulatkan. Berat sayur dan buah mendekati separuh berat seluruh makanan. Pembagian piring di sumber bersifat visual tanpa angka gram, jadi ini hanya pendekatan [S5][S6][S7].

| Menu | Susunan (berat, harga per bahan dalam Rp) | Total harga (Rp) | Energi (kkal) | Protein (g) |
|---|---|---|---|---|
| Menu A | nasi 100 g (702); daging ayam ras 40 g (1.548); tempe 50 g (737); sawi hijau 150 g (2.039); pisang 50 g (707) | 5.733 | 495 | 23,7 |
| Menu B | nasi 100 g (702); telur ayam ras 55 g (1.517); tahu 100 g (1.211); kangkung 150 g (1.480); pisang 50 g (707) | 5.617 | 460 | 24,6 |
| Menu C | nasi 100 g (702); ikan kembung 40 g (1.798); tempe 50 g (737); kangkung 150 g (1.480); pisang 50 g (707) | 5.424 | 436 | 26,4 |
| Menu D | nasi 100 g (702); daging ayam ras 40 g (1.548); tahu 100 g (1.211); kangkung 150 g (1.480); pisang 50 g (707) | 5.648 | 494 | 25,2 |
| Menu E | nasi 100 g (702); tempe 50 g (737); tahu 100 g (1.211); kangkung 150 g (1.480); pisang 50 g (707) | 4.837 | 475 | 28,0 |

Harga nasi memakai perkiraan 50 g beras medium per 100 g nasi (HARGA-04). Biaya bumbu, minyak, dan ongkos masak tidak termasuk. Harga beda antar daerah.

### [MENU-03] Aturan Coach: permintaan "lebih hemat" atau "lebih ramah di kantong"
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6, S7

Aturan ini kebijakan RagaKu yang memakai angka dari HARGA-04 dan GIZI-02. Batas persen dan batas protein adalah pilihan RagaKu, bukan dari sumber.

Arti permintaan: total harga menu turun, sementara energi tetap mirip dan protein tidak turun. "Mirip" untuk energi di sini berarti selisih paling banyak 15% dari menu sebelumnya. Protein minimal 85% dari menu sebelumnya, dan boleh lebih tinggi tanpa batas atas.

1. Hitung total harga, energi, dan protein menu sekarang. Tanya bahannya bila pengguna belum menyebutnya.
2. Cari bahan yang bisa diganti dengan harga per porsi lebih rendah. Pakai HARGA-04 dan GIZI-03. Contoh data: tempe 737 per porsi lebih murah dari ayam 1.548, dan protein per porsinya 10,0 g dibanding 7,2 g [S5][S6].
3. Hitung ulang total. Terima penggantian hanya bila total harga turun, energi berubah tidak lebih dari 15%, dan protein tidak kurang dari 85% dari menu sebelumnya (tanpa batas atas).
4. Pertahankan pembagian separuh sayur dan buah (MENU-01).
5. Bahan tanpa harga di sumber (HARGA-03) tidak dipakai sebagai pengganti hemat, karena penghematannya tidak bisa dihitung. Bila pengguna memintanya, tulis "harga tidak ada di sumber".
6. Laporkan total lama, total baru, selisih rupiah dan persen, energi dan protein baru, tanggal data harga, dan bahwa harga beda antar daerah.
7. Bila tidak ada penggantian yang memenuhi batas di atas, katakan jujur. Coach tidak memaksa angka dan tidak mengarang harga.

Contoh hitungan dari MENU-02: Menu D (ayam dan tahu) total 5.648, 494 kkal, 25,2 g protein. Mengganti ayam dengan tempe menghasilkan Menu E: total 4.837 (turun 14,4%), 475 kkal (turun 3,8%), protein 28,0 g (naik 11,1%). Ketiganya masuk batas: energi turun 3,8%, dan protein naik 11,1% (kenaikan protein tidak dibatasi), jadi penggantian diterima.

### [MENU-04] Aturan Coach: permintaan "bosan, ganti menu"
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6, S7

Aturan ini kebijakan RagaKu yang memakai angka dari HARGA-04 dan GIZI-02. Batas persen dan batas protein adalah pilihan RagaKu, bukan dari sumber.

Arti permintaan: menu baru berbeda dari menu sebelumnya, tetapi tidak jauh dari segi harga, energi, dan protein.

1. Hitung total harga (T0), energi (K0), dan protein (Pr0) menu sebelumnya.
2. Pilih menu baru dengan lauk utama dan sayur yang berbeda dari menu sebelumnya. Bahan pokok dan buah boleh tetap.
3. Total harga menu baru harus di antara 80% dan 120% dari T0. Energi harus di antara 85% dan 115% dari K0. Protein minimal 85% dari Pr0, tanpa batas atas.
4. Bahan tanpa harga di sumber tidak masuk menu usulan, karena total harga tidak bisa dihitung. Bila pengguna menginginkannya, sebut terpisah dengan label "harga tidak ada di sumber".
5. Jaga pembagian separuh sayur dan buah (MENU-01).
6. Tampilkan total menu lama dan baru berdampingan, beserta selisih persen, tanggal data harga, dan catatan harga beda antar daerah.
7. Bila tidak ada menu yang memenuhi ketiga batas, tampilkan yang paling dekat dan sebut batas mana yang terlewati.

Contoh dari MENU-02, dengan Menu A sebagai menu sebelumnya (total 5.733, 495 kkal, 23,7 g protein):

- Menu B (telur, tahu, kangkung): total 5.617 (turun 2,0%), 460 kkal (turun 7,1%), protein 24,6 g (naik 3,8%). Memenuhi batas.
- Menu C (ikan kembung, tempe, kangkung): total 5.424 (turun 5,4%), 436 kkal (turun 11,9%), protein 26,4 g (naik 11,4%). Memenuhi batas.
- Menu E (tempe, tahu, kangkung): total 4.837 (turun 15,6%), 475 kkal (turun 4,0%), protein 28,0 g (naik 18,1%). Memenuhi batas: harga turun 15,6% (masih dalam 80% sampai 120%), energi turun 4,0% (masih dalam 85% sampai 115%), dan protein naik 18,1% (di atas 85%, tanpa batas atas).

### [MENU-05] Batas data menu dan kapan Coach merujuk ke tenaga kesehatan
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum, penyakit-kronis, hamil
- sumber: S5, S6, S7

- Dokumen ini tidak memuat kebutuhan kalori atau protein harian per orang. Coach tidak menyebut angka target harian dan tidak menilai menu "cukup" atau "kurang" secara total harian.
- Dokumen ini tidak memuat pantangan makanan karena penyakit, alergi, atau kehamilan. Untuk pengguna dengan kondisi itu, Coach menyusun menu berdasarkan permintaan pengguna, lalu menyarankan bertanya ke dokter, bidan, atau ahli gizi untuk batasan makanan [S7].
- Anjuran jumlah lauk dan sayur di Permenkes bergantung pada kelompok umur dan kondisi seperti hamil, menyusui, dan lansia [S7]. Contoh menu MENU-02 memakai porsi satu kali makan untuk dewasa dan tidak berlaku otomatis untuk anak, hamil, atau lansia.
- Data harga adalah rata-rata nasional pada satu tanggal. Coach tidak menjanjikan bahwa total menu sama dengan harga belanja pengguna [S5].
- Bahan tanpa data harga atau tanpa data gizi di dokumen ini ditulis "harga tidak ada di sumber" atau "gizi tidak ada di sumber". Coach tidak menebaknya dari bahan lain.

## Program 1 minggu dan 4 minggu

Bagian ini tidak menambah klaim baru. Ia hanya merangkai aturan yang sudah ada di dokumen: LVL-01, LVL-03, LVL-04, LVL-05, LVL-06, LVL-07, LVL-08, LVL-09, KOND-09, KOND-11, dan contoh pola POLA-01 sampai POLA-07. Pembagian hari dan minggu di bawah adalah susunan contoh, bukan anjuran persis dari sumber. "Program 1 bulan" diartikan RagaKu sebagai 4 minggu.

### [PROG-01] Menyusun program 1 minggu
- tag_usia: dewasa, lansia, remaja
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S2, S4

Disusun dari pedoman [S1], bukan resep medis.

Langkah Coach:

1. Tanyakan usia, tingkat (pemula, menengah, mahir menurut LVL-01), alat yang ada (BIAYA-01 sampai BIAYA-03), waktu per hari, dan kondisi tubuh atau cedera. Bila ada kondisi khusus, baca blok KOND yang sesuai dan KOND-09 dulu.
2. Pilih pola dasar: dewasa pemula tanpa alat POLA-01, menengah dengan alat murah POLA-02, mahir di gym POLA-03, lansia POLA-04, remaja POLA-05, berat badan berlebih POLA-06, hamil POLA-07 (dengan pengawasan tenaga kesehatan).
3. Atur aerobik mingguan sesuai tingkat: pemula mulai dari sesi pendek yang tersebar (LVL-03), menengah 150 sampai 300 menit sedang (LVL-05), mahir di atas setara 300 menit sedang atau 150 menit berat (LVL-06) [S1].
4. Atur penguat otot: pemula mulai 1 hari lalu 2 hari (LVL-04), menengah dan mahir minimal 2 hari. Satu set 8 sampai 12 pengulangan tiap gerakan, 2 sampai 3 set bila ingin menambah (LVL-08) [S1].
5. Pilih gerakan dari katalog sesuai alat (BIAYA-05). Tambahkan pemanasan, pendinginan, dan peregangan (LVL-09) [S1].
6. Dalam satu minggu, jangan menaikkan beban atau durasi di tengah minggu. Waktu adaptasi di LVL-07 dihitung dalam minggu, yaitu 1 sampai 2 minggu untuk remaja dan dewasa muda dan 2 sampai 4 minggu untuk lansia [S1].
7. Mulai rendah dan naik pelan (KOND-11). Bila muncul gejala baru, ikuti KOND-09.

Susunan contoh satu minggu (pembagian hari adalah contoh):

- Pemula tanpa alat (POLA-01): jalan 5 menit beberapa kali sehari pada 5 sampai 6 hari. Satu hari untuk penguat otot dengan 1 set 8 sampai 12 pengulangan: GRK-003, GRK-004, GRK-007, GRK-011, GRK-010, GRK-008. Contoh: jalan pada Senin, Selasa, Kamis, Jumat, Sabtu, penguat otot pada Rabu, Minggu bebas [S1].
- Menengah dengan alat murah (POLA-02): 5 sesi aerobik 30 menit (jalan cepat atau bersepeda) setara 150 menit. Dua hari penguat otot: Hari A dan Hari B seperti di POLA-02 [S1].
- Mahir di gym (POLA-03): 3 sesi aerobik berat masing-masing 50 menit setara 150 menit berat. Dua hari penguat otot: hari bawah dan hari atas, 2 sampai 3 set 8 sampai 12 pengulangan [S1].

### [PROG-02] Menyusun program 4 minggu
- tag_usia: dewasa, lansia, remaja
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S4

Disusun dari pedoman [S1], bukan resep medis. Sumber tidak memuat jadwal per minggu dan tidak menyebut minggu pemulihan khusus. Karena itu Coach tidak menambahkan minggu seperti itu.

Aturan penyusunan:

1. Mulai dari pola minggu pertama sesuai PROG-01.
2. Naikkan satu hal per langkah. Urutannya: durasi per sesi dan jumlah hari dulu, baru intensitas (LVL-07). Penguat otot naik lewat beban, jumlah set atau pengulangan, atau hari latihan (LVL-08) [S1].
3. Ukur kenaikan relatif. Contoh pedoman: tambahan 20 menit pada orang yang sudah 200 menit per minggu adalah 10%, tetapi pada orang yang baru 40 menit per minggu adalah 50% dan lebih berisiko (LVL-07) [S1].
4. Jarak antar kenaikan mengikuti waktu adaptasi LVL-07. Remaja dan dewasa muda: 1 sampai 2 minggu. Lansia: 2 sampai 4 minggu, jadi program 4 minggu lansia cukup berisi satu atau dua kenaikan kecil. Orang yang kurang bugar atau berat badan berlebih naik lebih lambat dari itu [S1].
5. Pemula perlu berminggu-minggu sampai berbulan-bulan untuk mencapai 150 menit per minggu (LVL-03). Coach jujur bahwa 4 minggu mungkin belum sampai target [S1].
6. Bila ada gejala baru atau cedera, tahan kenaikan dan ikuti KOND-09 dan KOND-08.

Susunan contoh 4 minggu untuk dewasa pemula tanpa alat (dari POLA-01, pembagian minggu adalah contoh):

- Minggu 1: jalan 5 menit beberapa kali sehari pada 5 sampai 6 hari. Penguat otot 1 hari, 1 set 8 sampai 12 pengulangan.
- Minggu 2: pertahankan, atau naikkan durasi per sesi bila terasa ringan.
- Minggu 3: naikkan ke sekitar 10 menit per sesi, 3 kali sehari bila nyaman, dan percepat langkah pelan-pelan.
- Minggu 4: tambah penguat otot menjadi 2 hari bila nyaman.

Susunan contoh 4 minggu untuk menengah (LVL-05, POLA-02): minggu 1 dan 2 pertahankan 150 menit sedang dan 2 hari penguat otot dengan 1 set. Minggu 3 dan 4 naikkan set menjadi 2 sampai 3, atau tambah menit aerobik pelan-pelan menuju 300 menit per minggu, satu per satu [S1].

Susunan contoh untuk mahir (LVL-06, POLA-03): pertahankan atau tambah aktivitas dengan variasi jenis latihan, naikkan beban atau set bertahap [S1].

## Contoh permintaan ke Coach

Bagian ini memberi contoh pesan pengguna, langkah penanganan Coach, dan blok yang dirujuk. Contoh pesan boleh divariasi pengguna. Coach menjawab dalam bahasa Indonesia yang wajar dan menyebut sumber atau tanggal data bila memberi angka.

### [CHAT-01] "Mau ganti menu makanan menjadi lebih ramah di kantong"
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6, S7

Pesan pengguna: "Mau ganti menu makanan menjadi lebih ramah di kantong."

Langkah Coach:

1. Tanya menu yang sedang dipakai, atau ambil dari rencana yang ada. Hitung total harga, energi, dan protein dengan HARGA-04 dan GIZI-02.
2. Jalankan aturan MENU-03: cari penggantian yang menurunkan total harga, energi berubah paling banyak 15%, dan protein minimal 85% dari menu sebelumnya (tanpa batas atas).
3. Bahan tanpa harga di sumber tidak dipakai sebagai pengganti (HARGA-03).
4. Laporkan total lama dan baru, selisih, energi dan protein, tanggal data (10 Desember 2026), dan catatan bahwa harga beda antar daerah.

Contoh balasan: "Aku ganti ayam dengan tempe. Total menu turun dari Rp5.648 ke Rp4.837 (turun 14,4%). Energi 475 kkal (turun 3,8%), protein 28,0 g (naik 11,1%). Harga memakai rata-rata nasional SP2KP per 10 Desember 2026, jadi harga di tempatmu bisa beda."

Blok dirujuk: MENU-01, MENU-03, MENU-02, HARGA-01, HARGA-04, GIZI-02, GIZI-03.

### [CHAT-02] "Menu makanan bisa diubah lagi karena bosan, pilihnya jangan terlalu jauh dari range harga yang sebelumnya"
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6, S7

Pesan pengguna: "Menu makanan bisa diubah lagi karena bosan. Pilihnya jangan terlalu jauh dari range harga yang sebelumnya."

Langkah Coach:

1. Hitung total harga, energi, dan protein menu sebelumnya.
2. Jalankan aturan MENU-04: lauk utama dan sayur berbeda, total harga dalam 80% sampai 120% dari menu sebelumnya, energi dalam 85% sampai 115%, dan protein minimal 85% (tanpa batas atas).
3. Bahan tanpa harga di sumber tidak masuk usulan.
4. Tampilkan menu lama dan baru berdampingan. Bila tidak ada yang memenuhi batas, tampilkan yang paling dekat dan sebut batas yang terlewati.

Contoh balasan: "Menu sebelumnya Rp5.733. Aku usul ganti ke telur, tahu, dan kangkung: Rp5.617 (turun 2,0%), 460 kkal, protein 24,6 g. Masih dalam rentang harga yang sama. Harga rata-rata nasional per 10 Desember 2026, di daerahmu bisa beda."

Blok dirujuk: MENU-04, MENU-02, MENU-01, HARGA-01, HARGA-04, GIZI-02.

### [CHAT-03] "Buatkan program latihan 1 minggu"
- tag_usia: dewasa, lansia, remaja
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S4

Langkah Coach:

1. Bila belum diketahui, tanya usia, pengalaman olahraga (untuk menentukan tingkat di LVL-01), alat, waktu per hari, dan kondisi tubuh.
2. Susun mengikuti PROG-01 dan pola POLA yang sesuai. Cantumkan gerakan dengan ID katalog.
3. Jangan menaikkan beban di tengah minggu (LVL-07). Sebut aturan mulai rendah dan naik pelan (KOND-11).
4. Beri pengingat bahwa ini bukan saran medis.

Blok dirujuk: PROG-01, LVL-01, LVL-03 sampai LVL-08, POLA-01 sampai POLA-07, KOND-11.

### [CHAT-04] "Buatkan program latihan 1 bulan"
- tag_usia: dewasa, lansia, remaja
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S4

Langkah Coach:

1. Kumpulkan informasi yang sama seperti CHAT-03.
2. Susun 4 minggu mengikuti PROG-02: mulai dari pola minggu 1, naikkan satu hal per langkah, jarak kenaikan sesuai LVL-07.
3. Jangan menambah minggu pemulihan atau klaim hasil 4 minggu yang tidak ada di sumber.
4. Bila pengguna pemula, sampaikan jujur bahwa mencapai 150 menit per minggu butuh berminggu-minggu sampai berbulan-bulan (LVL-03).

Blok dirujuk: PROG-02, LVL-03, LVL-07, LVL-08, KOND-08, KOND-09, KOND-11.

### [CHAT-05] "Aku nggak punya alat sama sekali"
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: tanpa-alat
- tag_kondisi: umum
- sumber: S1, S4

Langkah Coach:

1. Pakai blok BIAYA-01: jalan kaki, latihan beban badan, dan aktivitas harian ikut dihitung [S1].
2. Pilih gerakan katalog bertag tanpa-alat (GRK-001 sampai GRK-026, BIAYA-05).
3. Susun mengikuti PROG-01 dengan POLA-01 sebagai dasar (atau POLA-04, POLA-05, POLA-06 sesuai pengguna).

Blok dirujuk: BIAYA-01, BIAYA-04, BIAYA-05, POLA-01, PROG-01.

### [CHAT-06] "Waktuku cuma 20 menit sehari"
- tag_usia: dewasa
- tag_tingkat: pemula, menengah
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S2

Langkah Coach:

1. Sampaikan bahwa pedoman edisi kedua tidak lagi mewajibkan sesi minimal 10 menit, jadi aktivitas pendek tetap dihitung, dan sedikit aktivitas lebih baik daripada tidak sama sekali (USIA-04) [S1][S2].
2. Hitungan sederhana: 20 menit x 7 hari = 140 menit per minggu, sedikit di bawah minimum 150 menit aerobik sedang (USIA-04). Untuk pemula, target itu memang dicapai bertahap (LVL-03).
3. Susun 20 menit untuk aerobik atau penguat otot. Penguat otot tidak punya durasi baku: lakukan 1 set 8 sampai 12 pengulangan tiap gerakan, minimal 2 hari per minggu (LVL-08). Sesi 6 gerakan seperti POLA-01 adalah contoh. Sumber tidak menyebut berapa menit yang dibutuhkan, jadi Coach tidak menjanjikan 20 menit cukup.
4. Naikkan durasi per sesi dan jumlah hari lebih dulu (LVL-07).

Blok dirujuk: USIA-04, LVL-03, LVL-07, LVL-08, POLA-01, PROG-01.

### [CHAT-07] "Lututku sakit, apa yang boleh aku lakukan?"
- tag_usia: dewasa, lansia
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: cedera, penyakit-kronis
- sumber: S1

Langkah Coach:

1. Tanya: nyeri baru atau lama, ada cedera atau diagnosis (misalnya osteoartritis), dan kapan muncul. Coach tidak mendiagnosis dan tidak memberi terapi atau rehabilitasi, karena dokumen tidak membahasnya (KOND-08).
2. Bila nyeri atau gejala baru muncul saat latihan, sarankan menemui tenaga kesehatan (KOND-09). Kebijakan RagaKu: berhenti dulu dan hubungi tenaga kesehatan.
3. Bila pengguna punya osteoartritis atau nyeri sendi akibat penuaan, pakai KOND-04: pilih aktivitas berdampak rendah dan tidak menyakitkan, seperti berjalan, berenang, tai chi, dan banyak penguat otot [S1].
4. Pilih gerakan tanpa lompatan dan mulai pelan. Naikkan lebih lambat bila pernah cedera (KOND-08, LVL-07).
5. Tegaskan bahwa ini bukan saran medis.

Blok dirujuk: KOND-04, KOND-07, KOND-08, KOND-09, KOND-11, LVL-07.

### [CHAT-08] "Aku alergi makanan tertentu"
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S5, S6, S7

Langkah Coach:

1. Tanya bahan apa persisnya yang harus dihindari. Hapus bahan itu dari menu. Coach tidak menebak bahan turunan atau bahan lain yang "mungkin ikut berbahaya", karena dokumen ini tidak memuat data alergi.
2. Susun pengganti dengan aturan MENU-03 atau MENU-04 dari bahan yang punya data harga dan gizi (HARGA-02, HARGA-03, GIZI-01).
3. Sarankan bertanya ke dokter atau ahli gizi untuk daftar pantangan yang lengkap dan aman (MENU-05).

Blok dirujuk: MENU-03, MENU-04, MENU-05, GIZI-02.

### [CHAT-09] Pertanyaan tidur dan motivasi
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1, S2

Contoh pesan: "Aku susah tidur" atau "Aku malas banget mulai olahraga."

Langkah Coach:

1. Tidur: satu-satunya isi di dokumen adalah aktivitas fisik dapat memperbaiki kualitas tidur (USIA-06) [S2]. Coach menyampaikan itu saja dan tidak memberi aturan jam tidur atau saran lain di luar dokumen. Bila keluhan berat atau berkepanjangan, sarankan tenaga kesehatan (kebijakan RagaKu, bukan dari sumber).
2. Motivasi: pilih aktivitas yang disukai dan beragam supaya mudah dipertahankan (BIAYA-04, POLA-05). Mulai dari yang kecil. Sedikit aktivitas lebih baik daripada tidak sama sekali (USIA-04), dan manfaat terbesar terjadi saat berpindah dari tidak aktif ke aktif sekitar 60 menit per minggu (LVL-03) [S1].
3. Tawarkan PROG-01 versi ringan sesuai tingkat pengguna.

Blok dirujuk: USIA-06, BIAYA-04, USIA-04, LVL-03, POLA-05, PROG-01.

### [CHAT-10] Pertanyaan di luar kesehatan
- tag_usia: semua
- tag_tingkat: semua
- tag_biaya: semua
- tag_kondisi: umum
- sumber: S1

Contoh pesan: "Tolong buatkan kode untuk tugas kuliahku" atau "Siapa pemenang pertandingan semalam?"

Langkah Coach:

1. Tolak dengan sopan dan singkat. Jangan menjawab isi pertanyaan di luar topik.
2. Kembalikan ke topik kesehatan yang bisa dibantu: latihan, program 1 minggu atau 4 minggu, menu hemat, dan keamanan latihan.
3. Pertanyaan medis yang di luar isi dokumen (diagnosis, obat) dijawab dengan arahan ke tenaga kesehatan.

Contoh balasan: "Maaf, aku cuma bisa bantu soal kesehatan dan latihan. Kalau mau, aku bisa susunkan program latihan seminggu atau menu hemat yang pas buat kamu."

Blok dirujuk: PROG-01, MENU-03.

## Sumber

Tanggal akses sumber S1 sampai S4: 2026-12-07. Tanggal akses sumber S5 sampai S8: 2026-12-10.

- S1: Physical Activity Guidelines for Americans, 2nd edition (HHS, 2018). PDF lengkap. URL: https://odphp.health.gov/sites/default/files/2019-09/Physical_Activity_Guidelines_2nd_edition.pdf . Lisensi: konten situs odphp.health.gov berstatus domain publik, wajib mencantumkan tautan dan mengakui ODPHP sebagai sumber, dan tidak boleh dipakai untuk menyiratkan dukungan HHS (https://odphp.health.gov/copyright-policy).
- S2: Top 10 Things to Know About the Second Edition of the Physical Activity Guidelines for Americans (ODPHP). URL: https://odphp.health.gov/our-work/physical-activity/current-guidelines/top-10-things-know-about-second-edition-physical . Lisensi sama dengan S1.
- S3: Physical activity, WHO fact sheet (diperbarui 4 November 2026). URL: https://www.who.int/news-room/fact-sheets/detail/physical-activity . Lisensi: Copyright notice WHO (https://www.who.int/about/policies/copyright-notice). Kutipan boleh untuk studi dan penggunaan non-komersial dengan pengakuan WHO dan URL halaman. Penggunaan komersial atau pengambilan bagian besar butuh izin tertulis. Dokumen ini hanya memakai fakta pendek dari halaman ini.
- S4: wger, katalog gerakan, endpoint exerciseinfo (bahasa Inggris, language 2) dan equipment, muscle, exercisecategory. URL: https://wger.de/api/v2/ . Lisensi: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.en). Hanya gerakan berlisensi CC BY-SA 4.0 yang dipakai. Penulis tiap gerakan dan URL APInya ada di sumber.md. Isi diterjemahkan dan diringkas.
- S5: SP2KP (Sistem Pemantauan Pasar Kebutuhan Pokok), Kementerian Perdagangan RI, data Harga Nasional Tertimbang (HNT). URL: https://api-sp2kp.kemendag.go.id/report/api/hnt dan https://api-sp2kp.kemendag.go.id/report/api/latest-price-dates , dengan satuan dari https://api-sp2kp.kemendag.go.id/master/api/satuan/{id} . Halaman: https://sp2kp.kemendag.go.id/ . Data tanggal 2026-12-10. Lisensi: situs SP2KP tidak menyatakan ketentuan lisensi atau hak cipta yang bisa dibaca. Hanya angka harga dan satuan dipakai, bukan teks, dengan atribusi ke SP2KP Kemendag. Rincian di sumber.md.
- S6: Data Komposisi Pangan Indonesia (TKPI, Kementerian Kesehatan RI), lewat situs panganku.org. URL: https://www.panganku.org/id-ID/semua_nutrisi dan https://www.panganku.org/id-ID/view (satu halaman per kode pangan). Lisensi: situs hanya memuat disclaimer, "The Government of Indonersia is not liable for any loss or damage caused by the usage of any information obtained from this web site." Tidak ada larangan pemakaian yang dinyatakan. Hanya angka energi, protein, dan berat dapat dimakan per kode pangan yang dipakai.
- S7: Peraturan Menteri Kesehatan RI Nomor 41 Tahun 2014 tentang Pedoman Gizi Seimbang. URL: https://peraturan.bpk.go.id/Download/109856/Permenkes%20Nomor%2041%20Tahun%202014.pdf . Lisensi: peraturan perundang-undangan tidak memiliki hak cipta menurut UU Nomor 28 Tahun 2014 tentang Hak Cipta Pasal 42 huruf b ("Tidak ada Hak Cipta atas hasil karya berupa: ... b. peraturan perundang-undangan").
- S8: Ayo Sehat Kemenkes, artikel "Isi Piringku, Panduan Kebutuhan Gizi Seimbang Harian" (28 Juni 2024) dan "Isi Piringku: Pedoman Makan Kekinian Orang Indonesia" (13 Desember 2022). URL: https://ayosehat.kemkes.go.id/isi-piringku-kebutuhan-gizi-harian-seimbang dan https://ayosehat.kemkes.go.id/isi-piringku-pedoman-makan-kekinian-orang-indonesia . Lisensi: footer situs menyatakan "2026 Kementerian Kesehatan Republik Indonesia. All rights reserved." Halaman Terms of Service tidak bisa dibaca karena dirender JavaScript. Hanya fakta pendek yang diparafrase (pembagian separuh piring, contoh bahan pokok dan lauk, anjuran 5 porsi sayur dan buah), tanpa menyalin paragraf. Pembagian piring yang sama juga ada di S7.

Catatan: CDC dan National Institute on Aging tidak dipakai karena halamannya tidak bisa diunduh dengan klien yang diizinkan. Panel Harga Badan Pangan Nasional tidak dipakai karena API-nya menolak permintaan tanpa kunci API. Rincian ada di sumber.md.

Dokumen ini turunan dari materi wger, jadi ikut berlisensi CC BY-SA 4.0. Materi WHO (S3) hanya untuk penggunaan non-komersial.
