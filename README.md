# Karier Politik Indonesia

Game simulasi kehidupan dan karier politik Indonesia berbasis React, TypeScript, dan pixel-art. Permainan dapat dijalankan secara lokal; simpanan dan papan peringkat tersimpan di peramban/perangkat yang sedang digunakan.

## Menjalankan Secara Lokal

**Prasyarat:** Node.js dan npm.

```bash
npm install
npm run dev
```

Server pengembangan berjalan pada port `3000` secara default. Port dapat diubah melalui variabel lingkungan `PORT`. Tidak diperlukan API key, akun, Firebase, maupun layanan cloud.

## Pemeriksaan

```bash
npm run typecheck  # Pemeriksaan tipe TypeScript
npm test           # Unit test engine permainan
npm run build      # Build produksi Vite
```

## Struktur Folder

- `docs/` — Dokumentasi produk, arsitektur, tugas, keamanan penyimpanan lokal, kontribusi, dan panduan build APK.
- `src/assets/images/` — Aset sprite dan ilustrasi permainan.
- `src/components/` — Komponen UI React.
- `src/data/` — Data permainan, provinsi, partai, katalog, dan definisi avatar.
- `src/lib/` — Engine permainan, penyimpanan lokal, kalkulasi skor, format, dan utilitas.
- `server.ts` — Express + Vite middleware saat pengembangan, penyajian file statis saat produksi, dan endpoint kesehatan.

## Build APK Android

Lihat [docs/BUILD_APK.md](docs/BUILD_APK.md) untuk langkah build Android.
