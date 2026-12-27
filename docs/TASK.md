# Daftar Tugas (Task List)

Dokumen ini merangkum pekerjaan yang sudah selesai, pemeliharaan rutin, dan rencana pengembangan lanjutan.

## Selesai

### Navigasi & Tata Letak Utama
- [x] Menggabungkan **Aktivitas** dan **Kejadian** menjadi satu menu utama.
- [x] Menghapus menu hamburger dari bar navigasi bawah.
- [x] Memindahkan tombol **Menu / Keluar** ke pojok kiri atas (Profil, Simpan Lokal, Riwayat, Peringkat, Toko Koin, Pengaturan, Keluar ke Menu Utama) tanpa menu Kronologi di dalamnya.
- [x] Memastikan tombol **Lihat Semua** pada *Catatan Terbaru* membuka Kronologi langsung.
- [x] Mengganti slot ke-5 navigasi bawah menjadi **Harta & Kel**.
- [x] Membuat latar header atas menjadi solid agar teks di belakangnya tidak tembus saat di-scroll.

### Politik & Peta Indonesia
- [x] Menggunakan peta vektor asli Indonesia **38 provinsi** (`@nusawilayah/geo-data`, `d3-geo`, `topojson-client`).
- [x] Menyusun 5 submenu Politik: *Peta & Partai*, *Pencalonan*, *Jabatan & Anggaran*, *Jaringan & Rival*, *Istana & Kabinet*.
- [x] Menerapkan aturan pemilu realistis (Putusan MK 60/2024, MK 62/2024, MK 114/2025, wajib mundur aparatur/BUMN, rekomendasi partai, pasangan calon, anggaran dikunci 1×/tahun).
- [x] Mengubah tabel **Daftar 19 Partai Politik** menjadi kartu responsif tanpa scroll samping/dalam di HP.
- [x] Merapikan posisi kolom pencarian dan tombol filter **Semua** / **Lolos 4%** di layar mobile.
- [x] Menghilangkan jebakan scroll sempit pada daftar koalisi di tampilan mobile.
- [x] Memperbaiki sinkronisasi pergantian Presiden ke halaman **Istana & Kabinet** dan banner **Politik** (menyimpan `worldMeta.presidency` di semua aksi/save/pewaris, langsung melantik pemain saat menang Pilpres, dan menampilkan susunan kabinet, riwayat transisi, serta status pensiun/wafat ketum partai secara dinamis).
- [x] Perbaikan hasil audit: suksesi Wapres Pasal 8 saat presiden aktif pensiun/wafat (termasuk hitungan periode Wapres), penanganan periode ulang pemain tanpa duplikasi nomor urut, penyelarasan syarat mundur MK 114/2025 di pengangkatan kabinet, dan pembatasan pengecualian usia Pilpres khusus Kepala Daerah.

### Karier
- [x] Menyusun 6 submenu Karier: *Pendidikan*, *Pekerjaan*, *Usaha*, *TNI/Polri*, *Hukum & Lembaga*, *ASN & BUMN*.
- [x] Memisahkan tab **Pekerjaan** khusus pekerjaan umum (di luar lembaga/ASN/TNI/Polri) serta menambah **Kerja Sampingan Mahasiswa** yang tampil di atas saat sedang kuliah (S1/S2/S3).
- [x] Memindahkan daftar **Usaha & Perusahaan Saya** ke bagian atas tab **Usaha**, lengkap dengan ringkasan karyawan/modal/laba, aksi kelola usaha (Promosi, Efisiensi, Kualitas), rekrut/kurangi karyawan, dan upgrade skala Kecil → Menengah → Besar (contoh: *Warung → Supermarket → Mall*).

### Harta, Arus Kas & Keluarga
- [x] Membuat halaman terpadu **Harta & Kel** dengan 4 submenu: *Pemasukan & Keluar*, *Keluarga & Pasangan*, *Properti*, *Investasi*.
- [x] Menampilkan rincian lengkap pemasukan vs pengeluaran tahunan (BPJS Kes, BPJS TK, PPh 21, biaya keluarga, cicilan, perawatan, kuliah) beserta surplus/defisit.
- [x] Menyatukan katalog beli properti/tanah/kendaraan dengan daftar aset dimiliki dan utang/cicilan.
- [x] Menambah fitur **Program Anak**.
- [x] Menambah fitur **Ajukan Cerai** dengan konfirmasi langsung (*inline*, tanpa `window.confirm`).
- [x] Menambah fitur **Habiskan Waktu Bersama Keluarga** (*Liburan/Kumpul Keluarga*, *Kunjungi Orang Tua*, *Dampingi Anak*).

### Layar Pendukung & Responsivitas
- [x] Mengubah tampilan **Riwayat Karier** menjadi kartu rapi di mobile (tabel tetap untuk desktop).
- [x] Mengubah tampilan **Papan Peringkat Lokal** menjadi kartu rapi di mobile (tabel tetap untuk desktop).
- [x] Menghapus integrasi Firebase/Google Auth dan beralih penuh ke simpanan lokal (`localStorage`) lewat `src/lib/localStore.ts`.
- [x] Menggunakan peta vektor asli 38 provinsi (`src/lib/indonesiaGeo.ts`) langsung di langkah **Asal Daerah** pada pembuatan karakter.
- [x] Merapikan pembuatan karakter: **Avatar di kiri**, **panel kanan** dengan dua submenu **Nama** dan **Gaya**.
- [ ] Jalankan ulang typecheck, unit test, dan build untuk memverifikasi revisi audit terbaru (menunggu dependensi npm tersedia).
- [x] Menambah kewenangan Presiden pemain di **Istana & Kabinet** (*Kebijakan Presiden* 1×/thn, *Reshuffle* menteri langsung 1×/thn beserta riwayatnya).
- [x] Menambah fluktuasi laba tahunan usaha otomatis beserta lencana kondisi pasar (*Ramai / Viral*, *Tumbuh*, *Stabil*, *Melambat*, *Lesu*).
- [x] Menambah **Grafik Tren Kekayaan Bersih** tahunan (SVG) di submenu **Pemasukan & Keluar**.
- [x] Menambah variasi kejadian acak kehidupan (kompetisi kampus, lembur kerja sampingan, usaha viral, kenaikan harga pemasok, liburan keluarga, dan bazar/gotong royong RT).

---


### Perbaikan Audit Kode, Alur, dan UI
- [x] Selaraskan autosave versi baru dan kunci kompatibilitas lama; pilih data dengan progres terbaru dan sinkronkan kedua kunci.
- [x] Perkuat validasi struktur JSON impor sebelum data diterapkan.
- [x] Batasi log permainan dan action records agar ukuran localStorage terkendali.
- [x] Hapus endpoint skor/transaksi server yang hanya mengolah data kiriman browser dan tidak dapat membuktikan keaslian state; tampilkan skor sebagai kalkulasi lokal.
- [x] Tambahkan klaim hadiah eksplisit di modal akhir karier dan cegah klaim ulang berdasarkan ID karier pada penyimpanan lokal.
- [x] Hubungkan tab Aktivitas ke EventsTab serta gabungkan submenu Keluarga ke Harta & Kel.
- [x] Pindahkan tombol +1 THN ke dock bawah agar tidak menutupi kartu di layar HP.
- [x] Tambahkan semantik dialog pada modal akhir karier dan rapikan strip judul panggung agar tidak terpotong di viewport sempit.
- [x] Batasi pemungutan suara ke tahun pemilu yang dijadwalkan dan cegah pergantian tahun melewati pemilu aktif.
- [x] Samakan pengecualian usia Pilpres di indikator UI dengan aturan engine (jabatan kepala daerah level 4 atau 6).
- [x] Selaraskan dokumentasi, hapus konfigurasi Gemini/ESLint/Firebase yang tidak digunakan, dan jelaskan bahwa simpanan serta papan peringkat bersifat lokal.

## Rencana Berikutnya (Backlog)

- [ ] Uji tampilan nyata di berbagai ukuran layar (360px, 390px, 768px, 1280px) untuk mode terang dan gelap.
- [x] Menambah variasi kejadian acak kehidupan warga Indonesia (keseharian daerah, UMKM, dan dinamika keluarga).
- [x] Menambah filter/pengurutan cepat pada **Daftar 19 Partai** dan panel **Koalisi** (*Elektabilitas*, *Kas*, *Kader*, *Solid*, *Hubungan*, *Peluang*, serta filter *Semua*, *Lolos 4%*, *< 4%*, *Akrab ≥60*, *Belum Gabung*).
- [x] Menambah ringkasan grafik sederhana perubahan harta bersih dari tahun ke tahun di submenu **Pemasukan & Keluar**.
- [x] Menambah unit test otomatis untuk fungsi kalkulasi di `src/lib/gameEngine.ts` (pajak/BPJS, peluang koalisi, program anak, cerai, pemilu, kuliah/gap year, statistik, dan target tahunan) via `npm test`.
- [x] Menambah kartu **Panduan Target Tahunan** dinamis di Panggung beserta pintasan langsung ke tab/submenu terkait.
- [x] Merapikan layar awal mobile agar konten judul, tombol aksi, pratinjau, dan pintasan 2×2 tersusun rapat tanpa ruang kosong di bagian atas.

