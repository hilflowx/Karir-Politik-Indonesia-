# Panduan Kontribusi (Contributing)

Terima kasih sudah ikut menjaga dan mengembangkan **Karier Politik Indonesia**. Ikuti panduan singkat ini agar kode tetap rapi, aman, dan nyaman dipakai di layar HP maupun desktop.

---

## 1. Alur Kerja Umum

1. Pahami masalah atau kebutuhan di [PRD.md](./PRD.md) dan [TASK.md](./TASK.md).
2. Buat perubahan sekecil dan sejelas mungkin pada file yang memang terkait (hindari merombak kode yang sudah berjalan baik tanpa alasan jelas).
3. Pastikan aturan bisnis game diletakkan di `src/lib/gameEngine.ts`, bukan tersebar di dalam komponen JSX.
4. Uji tampilan pada layar HP sempit (~360px) dan desktop lebar, baik **mode terang** maupun **mode gelap**.
5. Jalankan pemeriksaan wajib sebelum mengirim perubahan:
   ```bash
   npm run lint
   npm run build
   ```

## 2. Standar Kode

- **TypeScript Ketat:** Hindari `any`; gunakan tipe dari `src/types/game.ts`.
- **Komponen Fungsional:** Gunakan React hooks standar dan import selalu di bagian atas file.
- **Tailwind CSS v4:** Gunakan utilitas Tailwind (tanpa CSS inline berlebihan atau file CSS terpisah).
- **Kompatibilitas Save Lama:** Jangan menghapus atau mengganti nama properti penting di `GameState` tanpa nilai *fallback* aman saat memuat save lama.
- **Bahasa UI Sederhana:** Gunakan Bahasa Indonesia yang jelas, singkat, dan mudah dimengerti pemain awam.

## 3. Aturan UI Mobile-First

- **Hindari tabel lebar di HP:** Untuk daftar banyak kolom (partai, riwayat, peringkat), tampilkan **kartu** di mobile (`md:hidden`) dan tabel hanya di layar besar (`hidden md:block`) atau grid kartu responsif.
- **Hindari scroll dalam berlapis:** Jangan mengunci daftar utama di dalam `max-h` kecil dengan `overflow-x-auto` yang memotong tombol aksi.
- **Header atas solid:** Pastikan bar sticky menggunakan warna latar solid agar teks yang ter-scroll tidak tembus.
- **Target sentuh nyaman:** Tombol aksi utama sebaiknya memiliki tinggi minimal `36–44px`.
- **Tanpa dialog browser:** Jangan memakai `window.alert`, `window.confirm`, atau `window.open`; gunakan konfirmasi *inline* atau modal aplikasi.

## 4. Keamanan

- Jangan pernah menaruh API key atau rahasia server di kode klien atau repositori.
- Perlakukan `localStorage` dan file impor sebagai data yang dapat dimanipulasi; validasi struktur sebelum memasukkannya ke state aktif.

## 5. Format Commit yang Disarankan

Gunakan awalan singkat agar riwayat perubahan mudah dibaca:
- `feat:` fitur baru (mis. `feat: tambah fitur program anak dan waktu keluarga`)
- `fix:` perbaikan bug/tampilan (mis. `fix: ubah tabel partai jadi kartu rapi di mobile`)
- `docs:` pembaruan dokumentasi (mis. `docs: tambah folder docs lengkap`)
- `refactor:` perapian kode tanpa mengubah perilaku
