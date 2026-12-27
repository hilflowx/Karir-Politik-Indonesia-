# PRD — Product Requirements Document

**Nama Produk:** Karier Politik Indonesia  
**Platform:** Aplikasi Web Responsif (HP, Tablet, Desktop)  
**Bahasa Utama:** Bahasa Indonesia (tersedia pilihan pengaturan bahasa)

---

## 1. Visi & Tujuan Produk

Membuat game simulasi kehidupan dan politik Indonesia yang seru, mudah dimengerti pemain awam maupun pelajar, namun tetap mencerminkan realitas kehidupan warga, hukum pemilu, perpajakan, dan dinamika partai di Indonesia.

## 2. Target Pengguna

- Pemain kasual yang menyukai simulasi kehidupan (*life sim*) bergaya pixel 2D hangat.
- Pengguna Indonesia yang ingin menjelajahi alur karier sipil, TNI/Polri, hukum, ASN/BUMN, dunia usaha, dan pemilu daerah/nasional dalam satu permainan.

## 3. Prinsip Desain

- **Mudah Dipahami:** Bahasa sederhana dan langsung ke inti, minim istilah teknis.
- **Mobile-First:** Semua daftar penting (partai, riwayat, peringkat) tampil sebagai kartu rapi di HP tanpa scroll samping atau teks terpotong.
- **Realistis Indonesia:** Mengikuti aturan usia, ambang batas, potongan pajak/BPJS, dan jalur karier nyata.
- **Aman & Konsisten:** Tidak memakai popup bawaan browser (`alert`/`confirm`/`open`); konfirmasi penting (seperti cerai) dilakukan langsung di dalam halaman.

## 4. Fitur Utama

### A. Tahap Kehidupan (0 Tahun → Pensiun / Dinasti)
- Mulai dari bayi, anak, remaja (PAUD, SD, SMP, SMA/SMK, OSIS) dengan aktivitas dan kejadian sesuai usia.
- Usia 18+ membuka dunia kerja, usaha, properti, investasi, pernikahan, program anak, dan pemilu.
- Sistem pewarisan dinasti: saat karier berakhir, pemain dapat menyimpan riwayat dan melanjutkan permainan sebagai anak penerus.

### B. Panggung & Catatan
- Visual pixel 2D karakter yang berubah sesuai usia, jenjang sekolah, dan jabatan politik.
- 6 statistik inti: *Sehat*, *Cerdas*, *Karisma*, *Integritas*, *Populer*, dan *Jaringan*.
- Tombol mengambang **+1 THN** untuk melanjutkan waktu tahun demi tahun.
- Daftar **Catatan Terbaru** dengan tautan langsung **Lihat Semua** ke halaman **Kronologi**.

### C. Aktivitas & Kejadian (Menu Gabungan)
- Satu menu terpadu dengan submenu **Kejadian** dan **Aktivitas** agar pemain tidak kebingungan berpindah tempat.
- Titik penanda merah otomatis muncul bila ada kejadian penting yang menunggu keputusan.

### D. Karier (6 Submenu)
1. **Pendidikan** (sekolah/kampus sesuai usia)
2. **Pekerjaan** (jalur profesional dan swasta)
3. **Usaha** (merintis dan mengelola bisnis)
4. **TNI/Polri**
5. **Hukum & Lembaga** (jaksa, hakim, dll.)
6. **ASN & BUMN**

### E. Politik (5 Submenu)
1. **Peta & Partai** — Peta vektor asli Indonesia **38 provinsi** (mode dukungan & kekuatan partai), serta daftar **19 partai politik** lengkap dengan pencarian, filter *Lolos 4%*, dan kartu responsif.
2. **Pencalonan** — Pemilu legislatif, Pilkada, Pilgub, hingga Pilpres; wajib rekomendasi partai (atau jalur independen Pilkada), aturan usia & syarat realistis (Putusan MK 60/2024, MK 62/2024, dan wajib mundur aparatur/BUMN sesuai MK 114/2025), pilih pasangan (*running mate*), bangun koalisi, dan mini-game Debat / Blusukan.
3. **Jabatan & Anggaran** — Pengelolaan anggaran tahunan (dikunci 1× per tahun).
4. **Jaringan & Rival** — Interaksi dengan rival politik dan tokoh partai.
5. **Istana & Kabinet** — Urusan kabinet dan pemerintahan tingkat nasional.

### F. Harta & Keluarga (4 Submenu)
1. **Pemasukan & Keluar** — Rincian arus kas tahunan transparan (gaji kotor, laba usaha, sewa properti, dividen vs BPJS Kesehatan 1%, BPJS TK 3%, PPh 21, biaya keluarga, cicilan utang, perawatan properti, biaya kuliah) + sisa bersih tahunan (surplus/defisit) dan ringkasan harta pribadi.
2. **Keluarga & Pasangan** — Orang tua & saudara, cari pasangan (kampus, kantor, organisasi, sosial, keluarga besar), PDKT/nikah, akhiri PDKT, **Program Anak**, **Ajukan Cerai** (dengan konfirmasi langsung), dan **Habiskan Waktu Bersama Keluarga** (*Liburan/Kumpul Keluarga*, *Kunjungi Orang Tua*, *Dampingi Anak*).
3. **Properti** — Beli tunai/KPR/kredit rumah, tanah, dan kendaraan, plus daftar aset dimiliki (jual 70%) dan utang/cicilan dalam satu tempat.
4. **Investasi** — Emas, reksa dana, SBN, saham, kripto, grafik mini (*sparkline*), dan paket alokasi otomatis.

### G. Menu Kiri Atas & Sistem
- **Profil Tokoh**
- **Simpan Lokal** (autosave, slot manual, impor, dan ekspor di peramban/perangkat)
- **Riwayat Karier** (tampilan kartu di HP, tabel di desktop)
- **Papan Peringkat Lokal** mingguan & harian (tampilan kartu di HP, tabel di desktop)
- **Toko Koin** (bingkai, paket konsultan, ganti nama dinasti)
- **Pengaturan** (bahasa, tema terang/gelap, suara)
- **Keluar ke Menu Utama**

## 5. Kriteria Keberhasilan (Acceptance Criteria)

- `npm run lint` (`tsc --noEmit`) dan `npm run build` selesai tanpa error.
- Tidak ada teks terpotong, header tembus teks, atau scroll samping paksa pada daftar partai, riwayat, dan peringkat di layar HP (~360–412px).
- Seluruh aksi utama (gabung partai, pencalonan, belanja properti, investasi, program anak, cerai, waktu keluarga, dan simpan dan muat lokal) memperbarui state secara konsisten.

## 6. Di Luar Ruang Lingkup Saat Ini

- Multiplayer waktu nyata antar pemain.
- Pembayaran uang sungguhan (*payment gateway*).
- Sinkronisasi cloud, akun lintas perangkat, dan papan peringkat server.
