# Panduan Sistem Reputasi Mitra Perusahaan

Sistem Reputasi Mitra Perusahaan mencatat tingkat kepercayaan perusahaan-perusahaan resmi di Euro Truck Simulator 2 (ETS2) dan American Truck Simulator (ATS) terhadap Nismara Transport. Reputasi ini bersifat kolektif untuk seluruh perusahaan kita, dengan rentang skor dari 0% sampai 100% untuk setiap brand perusahaan.

Setiap pengiriman kargo yang tiba dengan aman menaikkan reputasi perusahaan pengirim dan penerima. Ketika skor reputasi sebuah perusahaan naik ke tier lebih tinggi, seluruh driver Nismara Transport yang melayani perusahaan tersebut otomatis mendapatkan bonus tambahan NC dan XP.

---

## Cakupan dan Ketersediaan

Sistem ini mencakup seluruh **393 perusahaan resmi** bawaan game dan DLC resmi, terdiri dari **243 perusahaan ETS2** dan **150 perusahaan ATS**. Multi-depot milik brand yang sama (misalnya beberapa cabang gudang atau pabrik dari satu perusahaan) digabung menjadi satu reputasi bersama agar driver tidak bingung memilih cabang.

| Kategori Pengiriman | Tercatat di Reputasi | Keterangan |
| :--- | :--- | :--- |
| Kargo via Nismara Companion | Ya | Otomatis tercatat pada perusahaan pengirim dan penerima |
| Kargo via Trucky | Ya | Menggunakan perhitungan skor dan bonus yang sama |
| Perusahaan Map Mod | Tidak | Hanya perusahaan resmi bawaan game dan DLC resmi |
| Layanan Bus (DLC Coaches) | Tidak | Beroperasi di terminal penumpang, bukan depot kargo |

---

## Tingkatan Reputasi dan Bonus Pengiriman

Semakin tinggi skor reputasi sebuah perusahaan mitra, semakin besar bonus yang diberikan kepada driver saat menyelesaikan pengiriman.

| Tier | Nama Kemitraan | Rentang Skor | Bonus NC & XP | Sensitivitas Penalti |
| :--- | :--- | :--- | :--- | :--- |
| Tier 1 | Mitra Baru | 0% - 19,99% | +0% | 1,0x |
| Tier 2 | Mitra Terdaftar | 20% - 44,99% | +5% | 1,1x |
| Tier 3 | Mitra Dipercaya | 45% - 69,99% | +10% | 1,25x |
| Tier 4 | Mitra Utama | 70% - 89,99% | +15% | 1,5x |
| Tier 5 | Mitra Strategis | 90% - 100% | +20% | 1,8x |

### Cara Perhitungan Bonus

Setiap pengiriman melibatkan dua perusahaan, yaitu perusahaan pengirim (asal) dan perusahaan penerima (tujuan). Skor efektif yang menentukan besar bonus dihitung dari **40% skor perusahaan pengirim + 60% skor perusahaan penerima**.

Contoh: kamu mengantar muatan dari **Kaarfor** (skor 50%) ke **Stokes** (skor 90%). Skor efektif pengirimanmu adalah `(40% x 50%) + (60% x 90%) = 74%`, yang masuk ke **Tier 4 (Mitra Utama)** dengan bonus **+15% NC dan +15% XP**.

Jika hanya salah satu perusahaan yang terdaftar sebagai mitra resmi, perhitungan memakai skor perusahaan yang terdaftar tersebut. Bonus dihitung dari upah kargo dasar dan XP dasar, lalu ditambahkan langsung bersama bonus lain seperti Nismara+, Server Booster, Hardcore, Event, atau Special Contract.

### Syarat Bonus Aktif

Untuk menerima bonus NC dan XP dari reputasi mitra, pengiriman cukup memenuhi dua syarat berikut:

1. Status kecepatan perjalanan tercatat sebagai **Real Miles**.
2. Kerusakan kargo saat pengiriman selesai maksimal **3%**.

Mode Hardcore tidak diwajibkan untuk mendapatkan bonus reputasi maupun untuk menaikkan skor perusahaan.

---

## Cara Menaikkan Reputasi Perusahaan

Setiap pengiriman selesai memberikan kenaikan reputasi ke perusahaan pengirim (bobot 40%) dan perusahaan penerima (bobot 60%). Jika pengirim dan penerima berasal dari brand yang sama, kenaikan dihitung satu kali.

### 1. Pengaruh Jarak Pengiriman

Sistem dirancang adil untuk pengemudi rute jarak jauh. Semakin jauh jarak yang kamu tempuh, semakin besar pengali kenaikan reputasi yang diberikan.

| Jarak Pengiriman | Pengali Kenaikan | Keterangan |
| :--- | :--- | :--- |
| Di bawah 100 km | 0,15x | Kenaikan minimal untuk mencegah pengulangan rute sangat pendek |
| 250 km | 0,57x | Batas minimal jarak untuk menaikkan skor di atas 75% |
| 500 km | 1,00x | Patokan standar kenaikan reputasi |
| 1.000 km | 1,77x | Hampir 2 kali lipat dibanding rute 500 km |
| 2.000 km | 3,12x | Lebih dari 3 kali lipat dibanding rute 500 km |
| 5.000 km | 6,61x | Lebih dari 6,5 kali lipat dibanding rute 500 km |
| Di atas 5.000 km | Terus naik (maks. 10.000 km) | Rute lintas benua tetap mendapat kenaikan lebih besar |

### 2. Kondisi Kargo dan Kendaraan

Penilaian difokuskan pada keamanan barang yang diantar, bukan keausan ban atau komponen truk biasa.

| Kondisi Saat Tiba | Dampak ke Reputasi | Bonus NC & XP | Catatan |
| :--- | :--- | :--- | :--- |
| Kargo 0% + Driving Score S/A + insiden < 3 | Naik 115% | Aktif | Tambahan +15% kenaikan untuk pengiriman mulus |
| Kargo 0% - 3% | Naik 100% | Aktif | Memenuhi syarat penuh di semua tier |
| Kargo 3,1% - 7% | Naik 50% | Tidak aktif | Reputasi tetap naik setengahnya (di bawah skor 75%) |
| Kargo 7,1% - 10% | Netral (0%) | Tidak aktif | Reputasi tidak naik dan tidak turun |
| Kargo 10,1% - 25% | Turun sedang | Tidak aktif | Penalti dasar -1,5% (dikalikan sensitivitas tier) |
| Kargo di atas 25% | Turun berat | Tidak aktif | Penalti dasar -3,5% (dikalikan sensitivitas tier) |
| Truk / Trailer 0% - 20% | Tidak berpengaruh | Mengikuti kargo | Dianggap keausan normal perjalanan |
| Truk / Trailer di atas 20% | Kenaikan dipotong 50% | Mengikuti kargo | Hanya mengurangi kenaikan positif, tidak menjadi penalti |

### 3. Laju Kenaikan dan Syarat Tiap Rentang Skor

Di awal kemitraan, skor naik paling cepat agar perusahaan baru segera bisa memberikan bonus ke seluruh driver. Memasuki tier lebih tinggi, laju kenaikan menjadi lebih bertahap disertai syarat kualitas dan kerja sama tim.

| Rentang Skor | Laju Kenaikan | Syarat Pengiriman Agar Skor Naik |
| :--- | :--- | :--- |
| 0% - 44,99% | 100% (Cepat) | Real Miles, kerusakan kargo <= 7% |
| 45% - 69,99% | 50% (Sedang) | Real Miles, kerusakan kargo <= 7% |
| 70% - 74,99% | 22% (Menengah) | Real Miles, kerusakan kargo <= 7% |
| 75% - 84,99% | 22% (Menengah) | Real Miles, jarak >= 250 km, kargo <= 3% |
| 85% - 89,99% | 8% (Ketat) | Real Miles, jarak >= 250 km, kargo <= 3% |
| 90% - 94,99% | 8% (Ketat) | Syarat di atas + minimal **5 driver berbeda** dalam 30 hari terakhir |
| 95% - 100% | 2,5% (Elite) | Syarat di atas + minimal **5 driver berbeda** dalam 30 hari terakhir |

Jika skor sudah mencapai 89,99% tetapi jumlah driver unik yang melayani perusahaan tersebut dalam 30 hari terakhir kurang dari 5 orang, skor akan tertahan di **89,99%** sampai rekan tim lain ikut mengirim.

---

## Hal yang Menurunkan Reputasi

Denda lalu lintas ringan seperti tilang kecepatan sesaat atau lecet wajar pada truk tidak menurunkan reputasi perusahaan. Penurunan skor hanya terjadi pada kondisi berikut:

### 1. Pelanggaran dan Pembatalan Pengiriman

| Kejadian | Penurunan Dasar | Pihak yang Terdampak |
| :--- | :--- | :--- |
| Kerusakan kargo 10,1% - 25% | -1,5% | Pengirim (65%) dan Penerima (100%) |
| Kerusakan kargo di atas 25% | -3,5% | Pengirim (65%) dan Penerima (100%) |
| Status kecepatan Race Miles | -1,2% | Pengirim (65%) dan Penerima (100%) |
| Membatalkan pekerjaan (Cancel Job) | -2,5% Pengirim / -1,5% Penerima | Pengirim terkena dampak lebih besar karena jadwal muat batal |

Seluruh penurunan di atas dikalikan dengan **Sensitivitas Penalti** sesuai tier perusahaan saat kejadian (1,0x di Tier 1 hingga 1,8x di Tier 5), karena mitra tier atas memiliki ekspektasi layanan yang lebih ketat.

### 2. Penurunan Alami Jika Tidak Dilayani

Perusahaan dengan skor di atas 0% yang dibiarkan tanpa pengiriman lebih dari **7 hari** akan turun secara bertahap setiap hari sampai ada pengiriman baru yang masuk.

| Skor Perusahaan Saat Ini | Penurunan Harian (> 7 Hari Tanpa Pengiriman) |
| :--- | :--- |
| Di bawah 70% | -0,40% per hari |
| 70% - 89,99% | -0,70% per hari |
| 90% - 100% | -1,00% per hari |

Sejak hari ke-5 tanpa pengiriman, website otomatis menampilkan penanda **Perlu Pengiriman** pada kartu perusahaan tersebut agar driver bisa segera mengambil muatan ke sana sebelum skor mulai turun di hari ke-8.

---

## Aturan Rute Bolak-Balik Harian

Tidak ada batas kilometer harian untuk menaikkan reputasi. Driver yang suka menarik muatan jarak jauh setiap hari tetap mendapat kontribusi penuh. Aturan pembatasan hanya berlaku jika rute bolak-balik yang sama persis diulang terus-menerus pada hari yang sama (WIB).

| Pola Pengiriman di Hari yang Sama (WIB) | Efektivitas Kenaikan Reputasi | Contoh |
| :--- | :--- | :--- |
| Pengiriman ke-1 dan ke-2 di pasangan kota yang sama | 100% (Penuh) | Berlin ke Hamburg, lalu Hamburg ke Berlin |
| Pengiriman ke-3 dan seterusnya di pasangan kota yang sama | 15% | Mengulang Berlin <-> Hamburg ke-3 kalinya di perusahaan yang sama |
| Pengiriman ke pasangan kota berbeda untuk perusahaan yang sama | 100% (Penuh) | Berlin ke Munich, Hamburg ke Praha, dan seterusnya |

---

## Sinergi dengan Special Contract

Ketika sebuah perusahaan mitra sedang menjadi target **Special Contract kategori Truck**, pengiriman ke atau dari perusahaan tersebut dapat mempercepat pertumbuhan reputasi tim.

### 1. Boost Kenaikan Reputasi Selama Kontrak

Saat membuat Special Contract baru, manajemen memilih salah satu pengali boost reputasi untuk perusahaan target:

| Pengali Boost Kontrak | Dampak ke Kenaikan Reputasi |
| :--- | :--- |
| 1,0x (Normal) | Kenaikan reputasi mengikuti perhitungan standar |
| 1,5x (Standar Kontrak) | Kenaikan reputasi positif perusahaan target bertambah 50% lebih cepat |
| 2,0x (Event Besar) | Kenaikan reputasi positif perusahaan target bertambah 2 kali lipat |

Boost ini hanya berlaku pada kenaikan positif perusahaan target kontrak (tidak menggandakan penalti) dan tetap mengikuti syarat kualitas di atas 75% serta syarat 5 driver aktif untuk Tier 5.

### 2. Bonus Milestone Penutupan Kontrak

Special Contract Truck juga dapat dilengkapi **Target Milestone Berjenjang** (misalnya Bronze, Silver, dan Gold) berdasarkan **Total Pengiriman**, **Total Jarak Tempuh (KM)**, atau **Kombinasi Keduanya**. Saat kontrak resmi berakhir, perusahaan target otomatis menerima tambahan skor reputasi sesuai tier milestone tertinggi yang berhasil dicapai tim (tetap menghormati syarat 5 driver aktif di atas 90% dan batas maksimal 100%).

Progress milestone dapat dipantau secara langsung di halaman detail **Special Contract**, sementara badge **Special Contract Aktif** muncul otomatis di halaman **Mitra Perusahaan** (`/companies`).

---

## Cara Memantau Reputasi dan Kontribusi

### 1. Website Nismara Transport (`/companies`)

Halaman **Mitra Perusahaan** bisa dibuka langsung dari menu **Jobs** di navigasi atas maupun menu **Armada & Perjalanan** di Dashboard, dan dapat diakses publik tanpa perlu login.

Di halaman ini kamu bisa:

- Memfilter daftar perusahaan berdasarkan game (ETS2 atau ATS), tier kemitraan, dan urutan skor atau jumlah pengiriman.
- Mencari perusahaan berdasarkan nama, kota, atau negara tujuan.
- Membuka halaman detail tiap perusahaan untuk melihat skor terkini, progres syarat 5 driver aktif (30 hari), daftar **Kontributor Terbaik** dan **Kontributor Terburuk** (otomatis hilang dari daftar terburuk begitu kontribusi bersih kembali positif), daftar kota dan cabang, serta 20 aktivitas pengiriman terakhir.
- Melihat kartu **Kontribusi Kamu** secara otomatis saat sedang login, berisi jumlah pengiriman, pengiriman mulus, total jarak, dan total kontribusi reputasimu di perusahaan tersebut.

### 2. Companion Phone di Dalam Game (`F11`)

Saat kamu sedang mengantar muatan yang terhubung dengan perusahaan mitra resmi, kartu **Reputasi Mitra** muncul otomatis di layar Surat Jalan (Dispatch) pada Companion Phone. Kartu ini menampilkan tier kemitraan, skor efektif, potensi bonus NC dan XP, skor perusahaan asal dan tujuan, serta peringatan langsung jika kerusakan kargo melewati 3% atau kecepatan keluar dari batas Real Miles.

### 3. Laporan Pengiriman Selesai

Setiap kali pengiriman selesai dengan bonus mitra aktif, rincian **Bonus Reputasi Mitra** beserta persentasenya tercatat langsung di notifikasi Discord, file Manifest PDF, riwayat transaksi NC, dan halaman detail pengiriman di website.

---

## Pertanyaan yang Sering Diajukan

**Apakah saya harus mengaktifkan mode Hardcore untuk menaikkan reputasi?**
Tidak. Mode standar sudah cukup selama perjalanan berstatus Real Miles dan kargo tiba dengan aman.

**Kenapa pengiriman saya tidak mengubah skor perusahaan?**
Periksa tiga kemungkinan: perusahaan berasal dari map mod (bukan perusahaan bawaan game atau DLC resmi), perjalanan berupa layanan bus (DLC Coaches), atau kerusakan kargo berada di rentang 7,1% - 10% (zona netral).

**Kenapa skor perusahaan berhenti di 89,99% padahal pengiriman saya mulus?**
Untuk naik ke Tier 5 (Mitra Strategis, 90% ke atas), perusahaan membutuhkan minimal 5 driver berbeda dari Nismara Transport dalam 30 hari terakhir. Ajak rekan driver lain mengambil muatan ke atau dari perusahaan tersebut untuk membuka Tier 5 bersama.

**Jika saya merusak kargo 5%, apakah reputasi perusahaan langsung turun?**
Tidak. Kerusakan kargo 3,1% sampai 7% masih menaikkan reputasi sebesar setengahnya, hanya bonus NC dan XP mitra untuk pengiriman itu yang tidak aktif. Reputasi baru turun jika kerusakan kargo melebihi 10%.

**Apakah bonus reputasi mengurangi atau menggantikan bonus lain?**
Tidak. Bonus Reputasi Mitra bersifat tambahan dan tetap berjalan bersama bonus Nismara+, Server Booster, Hardcore, Event Boost, Special Contract, maupun TruckersMP/HaulMP.
