# Arsitektur Aplikasi

Dokumen ini mengikuti implementasi proyek saat ini. Aplikasi tidak menggunakan Firebase, autentikasi Google, database cloud, atau sinkronisasi lintas perangkat.

## 1. Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| Antarmuka | React 19 + TypeScript |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Ikon | `lucide-react` |
| Build | Vite 8 |
| Peta Indonesia | `@nusawilayah/geo-data`, `d3-geo`, `topojson-client` |
| Server pengembangan | Express 4 + `tsx` (`server.ts`, default port 3000) |
| Unit test | Node test runner + `tsx` |
| Penyimpanan | `localStorage` pada peramban/perangkat |

## 2. Struktur Folder Utama

```text
/
├── docs/
├── public/
├── scripts/test-loader.mjs
├── server.ts
├── package.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── types/game.ts
    ├── data/
    ├── lib/
    │   ├── gameEngine.ts
    │   ├── localStore.ts
    │   ├── scoreCalc.ts
    │   ├── format.ts
    │   └── i18n.ts
    └── components/
        ├── tabs/
        ├── PixelStage.tsx
        ├── CharacterCreator.tsx
        └── ...
```

## 3. Alur Data dan Penyimpanan

1. `App.tsx` membuat dan memegang state permainan aktif (`GameState`). Komponen tab menerima state dan callback pembaruan dari komponen utama.
2. `gameEngine.ts` menangani aturan simulasi seperti pergantian tahun, pendidikan, karier, pemilu, properti, investasi, dan keluarga.
3. `localStore.ts` menyimpan data ke `localStorage`. Autosave berada pada `kpi_autosave_v2` dan diselaraskan dengan kunci lama `kpi_active_game_v1` untuk kompatibilitas. Slot manual 1–3 terpisah dari autosave. Profil, riwayat, klaim hadiah, dan papan peringkat lokal menggunakan kunci masing-masing.
4. Saat dua kunci autosave berbeda, aplikasi memilih salinan dengan progres paling jauh (tahun, usia, jumlah aktivitas, lalu jumlah log), kemudian menyelaraskan keduanya.
5. Impor JSON memvalidasi envelope, versi skema, nilai utama, struktur objek inti, serta daftar aset dan riwayat sebelum state dimuat.
6. Riwayat log dibatasi hingga 1.000 entri dan action records hingga 5.000 entri untuk mengendalikan ukuran simpanan.
7. Skor karier dihitung di perangkat dari state dan action records. Klaim hadiah satu kali dicatat secara lokal. Perhitungan dan klaim ini bukan verifikasi anti-kecurangan server; data `localStorage` dapat diubah oleh pengguna perangkat.

## 4. Navigasi dan UI

Navigasi utama berisi lima bagian: **Panggung**, **Aktivitas**, **Karier**, **Politik**, dan **Harta & Kel.** Bagian Harta & Kel memiliki submenu **Pemasukan & Keluar**, **Keluarga & Pasangan**, **Properti**, dan **Investasi**.

Menu utilitas menyediakan **Profil**, **Simpan Lokal**, **Riwayat**, **Papan Lokal**, **Toko Koin**, dan **Pengaturan**. Tombol `+1 THN` berada di dalam dock bawah agar tidak menutupi kartu aktivitas pada layar kecil.

## 5. Server

`server.ts` menjalankan Express dan Vite middleware saat pengembangan. Saat produksi, server menyajikan direktori `dist`. Satu endpoint aplikasi yang tersedia adalah `GET /api/health`. Tidak ada endpoint verifikasi skor atau validasi transaksi properti; aturan transaksi dijalankan oleh engine lokal.

## 6. Batas Keamanan

- Tidak ada akun atau isolasi data antar pengguna. Data lokal hanya tersedia pada peramban/perangkat yang sama.
- Data simpanan ekspor dan isi `localStorage` tidak dapat dianggap tepercaya. Import divalidasi untuk menghindari struktur rusak, tetapi validasi tersebut bukan mekanisme anti-cheat.
- Skor dan hadiah lokal dapat dimanipulasi dengan mengubah data peramban. Jangan menampilkan label “terverifikasi server”.
- Jangan memasukkan API key atau rahasia yang tidak digunakan ke file konfigurasi. Saat ini `PORT` merupakan satu-satunya variabel lingkungan opsional.
