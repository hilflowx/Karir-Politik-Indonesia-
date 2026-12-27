# Dokumentasi — Karier Politik Indonesia

Folder ini berisi dokumentasi game simulasi kehidupan dan politik Indonesia dari usia bayi hingga karier dewasa. Game memiliki peta 38 provinsi, partai politik, jalur pendidikan dan karier, keuangan, keluarga, serta simpanan lokal.

## Daftar Dokumen

| Dokumen | Isi Utama |
| --- | --- |
| [PRD.md](./PRD.md) | Tujuan produk, fitur, aturan simulasi, dan batasan ruang lingkup. |
| [TASK.md](./TASK.md) | Daftar pekerjaan selesai, pemeliharaan, dan backlog. |
| [ARSITEKTUR.md](./ARSITEKTUR.md) | Tech stack, struktur kode, alur data, navigasi, dan penyimpanan lokal. |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Aturan kontribusi dan standar pengujian. |
| [AGENT.md](./AGENT.md) | Panduan kerja AI Coding Agent. |
| [BUILD_APK.md](./BUILD_APK.md) | Panduan membangun APK Debug, APK Release, dan AAB Android. |
| [security_spec.md](./security_spec.md) | Batas kepercayaan dan validasi simpanan lokal. |

## Menjalankan Proyek

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

Server pengembangan menggunakan port `3000` secara default. `PORT` dapat diubah melalui variabel lingkungan. Tidak diperlukan `GEMINI_API_KEY`, `APP_URL`, Firebase, maupun konfigurasi akun.

## Navigasi Utama

1. **Panggung** — Tampilan karakter, statistik, dan catatan terbaru.
2. **Aktivitas** — Kejadian dan pilihan yang sedang menunggu respons.
3. **Karier** — Pendidikan, pekerjaan, usaha, TNI/Polri, hukum/lembaga, ASN/BUMN.
4. **Politik** — Peta/partai, pemilu, jabatan, jaringan, dan kabinet.
5. **Harta & Kel.** — Pemasukan & Keluar, Keluarga & Pasangan, Properti, dan Investasi.

Menu utilitas di bagian atas menyediakan Profil, Simpan Lokal, Riwayat, Papan Lokal, Toko Koin, dan Pengaturan. Data hanya tersimpan di peramban/perangkat yang digunakan.
