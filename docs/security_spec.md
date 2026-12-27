# Spesifikasi Keamanan — Karier Politik Indonesia

## 1. Model Penyimpanan

Aplikasi saat ini berjalan tanpa autentikasi dan tanpa database cloud. Profil, permainan, slot manual, riwayat, status klaim hadiah, dan papan peringkat disimpan melalui `localStorage` pada peramban/perangkat pengguna. Data tidak tersinkron otomatis ke perangkat lain.

## 2. Batas Kepercayaan

1. `localStorage` sepenuhnya berada di sisi klien dan dapat dibaca atau diubah oleh pemilik perangkat maupun skrip yang berjalan pada origin yang sama.
2. Skor karier, papan peringkat lokal, dan penanda klaim hadiah adalah fitur lokal. Ketiganya bukan bukti skor yang terverifikasi atau terlindungi dari manipulasi.
3. Endpoint server hanya menyediakan health check. Tidak ada API untuk mengesahkan skor atau transaksi permainan.
4. Validasi impor bertujuan menolak file rusak, struktur salah, nilai tidak masuk akal, atau versi skema yang tidak kompatibel. Validasi tidak dapat membuktikan bahwa state berasal dari permainan yang sah.

## 3. Invarian Validasi Impor

- Envelope ekspor harus memiliki nama aplikasi yang benar dan versi skema yang didukung.
- ID, nama karakter, status, tahun, dan usia wajib valid.
- Statistik inti harus berupa angka terbatas pada rentang 0–100.
- Tingkat karier harus berupa bilangan bulat 0–9.
- Struktur pendidikan, keluarga, dan daftar inti (aset, utang, usaha, partai, efek tertunda, log, serta action records) harus berupa objek/array dengan tipe yang sesuai.
- Data pemilu aktif harus berupa objek atau `null`.
- File gagal validasi tidak boleh diterapkan ke state aktif.

## 4. Batas Fitur

Jangan menyebut papan peringkat atau skor sebagai “nasional”, “server-verified”, atau anti-cheat selama sistem tetap menggunakan penyimpanan dan kalkulasi lokal. Verifikasi anti-cheat yang sesungguhnya memerlukan sesi permainan dan sumber state otoritatif yang dikelola server, bukan hanya angka atau ringkasan yang dikirim browser.
