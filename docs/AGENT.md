# Panduan AI Agent & Kumpulan Skill

Dokumen ini menjadi pegangan utama bagi AI coding agent (maupun pengembang) saat merencanakan, membangun, memperbaiki tampilan, dan meninjau kode di proyek **Karier Politik Indonesia**.

---

## 1. Sumber Skill yang Diadopsi

Aturan kerja di proyek ini dirangkum dan dipadukan dari 4 referensi skill berikut:

1. **Ponytail** — *Tulis kode sesedikit mungkin, hindari over-engineering*
   - Sumber: https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail/SKILL.md
   - Filosofi: *"The best code is the code you never wrote."*
   - Prinsip inti:
     - Terapkan **YAGNI** (*You Aren't Gonna Need It*): jangan membuat abstraksi, opsi, atau fitur cadangan yang belum diminta.
     - Manfaatkan fungsi, komponen, dan paket yang sudah ada di repo sebelum menulis ulang atau memasang library baru.
     - Tetap **utamakan keselamatan**: jangan pernah memangkas validasi, *error handling*, keamanan, atau aksesibilitas.
     - Level ketegasan: `lite` (ringan), `full` (standar), `ultra` (sangat ketat).

2. **UI/UX Pro Max Skill** — *Kualitas visual, responsivitas, dan kenyamanan pakai*
   - Sumber: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
   - Fokus: panduan desain UI/UX lintas platform (React, Tailwind CSS, mobile & desktop), mencakup gaya visual, palet warna, pasangan tipografi, aksesibilitas, ikon, animasi, dan tata letak responsif.
   - Prinsip penerapan di proyek ini:
     - **Mobile-first**: kartu bersih di HP tanpa *horizontal scroll* atau teks terpotong.
     - **Kontras tinggi & konsisten**: wajib rapi di mode terang maupun mode gelap.
     - **Header solid & ruang bernapas**: tidak ada teks tembus di balik sticky header, dan tombol `+1 THN` tidak menutupi tombol aksi penting.
     - **Target sentuh aman**: minimal `36–44px` dengan label singkat yang mudah dipindai.

3. **Matt Pocock Skills** — *Alur rekayasa perangkat lunak praktis & tajam*
   - Sumber: https://github.com/mattpocock/skills
   - Skill & pola utama yang diadopsi:
     - **`ask-matt`**: menilai situasi saat ini (ide baru, bug, sesi panjang) dan memilih urutan langkah kerja yang paling tepat.
     - **`grill-me` / `grill-with-docs`**: menguji rencana, desain, atau arsitektur secara kritis sebelum menulis kode agar asumsi salah tertangkap sejak awal.
     - **`handoff`**: merangkum konteks penting saat sesi kerja panjang ke dokumen serah terima terstruktur.
     - **`code-review` & `research`**: selalu periksa file nyata di repo dan lakukan riset sebelum menebak perilaku pustaka atau aturan domain.
     - **`teach`**: menjelaskan perubahan dan keputusan teknis dengan bahasa sederhana yang mudah dipahami.

4. **Superpowers** — *Disiplin eksekusi agen dari ide hingga verifikasi*
   - Sumber: https://github.com/obra/superpowers
   - Aturan utama: **aktifkan/baca skill yang relevan sebelum merespons atau mengubah kode**.
   - Siklus kerja wajib:
     1. **Brainstorming** — pahami kebutuhan pengguna, batasan, dan *edge case*.
     2. **Planning** — susun langkah kerja singkat, terurut, dan bisa diverifikasi.
     3. **Execution / TDD** — ubah kode secara terarah sesuai rencana; tambahkan pengecekan/tes untuk logika kritis bila tersedia.
     4. **Systematic Debugging** — cari akar masalah berdasarkan bukti (grep, baca file, cek error log/screenshot), bukan menebak-nebak.
     5. **Review & Completion** — tinjau ulang hasil kerja dan verifikasi build/lint sebelum menyatakan selesai.

---

## 2. Aturan Prioritas di Proyek Ini

Saat bekerja pada repositori **Karier Politik Indonesia**, agent wajib mengikuti urutan prioritas berikut:

1. **Keselamatan & Kompatibilitas Data**: jangan rusak simpanan `localStorage` maupun validasi impor di `src/lib/localStore.ts`, dan jangan pernah menaruh rahasia/API key di klien.
2. **Keakuratan Domain Indonesia**: jaga agar aturan pemilu, pajak/BPJS, 38 provinsi, dan 19 partai tetap konsisten dengan [PRD.md](./PRD.md).
3. **Sederhana & Tidak Berlebihan (Ponytail)**: sunting bagian yang perlu saja; pakai helper yang sudah ada di `src/lib/gameEngine.ts` dan komponen di `src/components/`.
4. **Rapi di Mobile (UI/UX Pro Max)**: cek semua daftar/tabel baru agar tidak menyebabkan scroll samping di layar HP, dan gunakan konfirmasi *inline* (dilarang `window.alert`/`window.confirm`/`window.open`).
5. **Terverifikasi (Superpowers + Matt Pocock)**: selalu jalankan pemeriksaan nyata sebelum melapor selesai.

---

## 3. Alur Kerja Standar Agent

1. **Cek Konteks & Skill**: baca dokumen relevan di `docs/`, periksa struktur file yang terdampak, dan jangan mengasumsikan isi file tanpa membacanya.
2. **Audit Singkat (Grill/Debug)**: jika ada bug atau screenshot dari pengguna, sebutkan akar masalahnya (mis. tabel terlalu lebar, header transparan, tombol terpotong) dan cek apakah komponen lain punya masalah serupa.
3. **Implementasi Minimal & Bersih**: ubah logika di `src/lib/gameEngine.ts` dan tampilan di komponen terkait dengan Tailwind CSS v4.
4. **Verifikasi Wajib**:
   - Jalankan `npm run lint` (`tsc --noEmit`).
   - Jalankan `npm run build` (`vite build`).
   - Jika ada perubahan penyimpanan, periksa validasi dan batas kepercayaan pada `src/lib/localStore.ts` serta `docs/security_spec.md`.
5. **Ringkasan Singkat**: sampaikan hasil dalam Bahasa Indonesia sederhana (apa yang diubah dan hasil pengecekan), tanpa membanjiri pengguna dengan jargon teknis yang tidak perlu.

---

## 4. Checklist Sebelum Selesai

- [ ] Perubahan sesuai permintaan pengguna (tidak ada fitur tambahan yang tidak diminta — *YAGNI*).
- [ ] Tidak ada tabel sempit / horizontal scroll paksa / header tembus teks di layar HP.
- [ ] Mode terang dan gelap sama-sama terbaca jelas.
- [ ] Tidak memakai `window.alert`, `window.confirm`, atau `window.open`.
- [ ] `npm run lint` dan `npm run build` lulus tanpa error.
- [ ] Dokumen di `docs/TASK.md` atau `docs/ARSITEKTUR.md` diperbarui jika struktur/fitur utama berubah.

---

## 5. Batasan Wajib Avatar Berusia (Jangan Diubah)

Aturan ini dikunci atas permintaan pengguna dan **tidak boleh dihapus atau dimatikan** saat refactoring maupun pembaruan fitur berikutnya:

1. **Wajah Mengikuti Usia Karakter**: Renderer komposit avatar (`src/components/avatar/compositeAvatar.ts`) wajib menampilkan perubahan usia bertahap berdasarkan `age`:
   - **Muda (<40 thn)**: wajah dan rambut dasar sesuai identitas karakter (`peci`, `hijab`, `udeng_young`, `papua_afro`, `papua_ikal`, dll.).
   - **Matang (40–54 thn)**: wajah dewasa matang (`mature_kumis` / `pejabat_senior`, `mature_hijab` / `mature_cepuk`, atau garis matang + uban tipis pelipis untuk gaya *Ikal Afro*, *Udeng Batik*, *peci*, *kacamata*, dan seragam bertopi).
   - **Tua / Senior (55–69 thn)**: wajah senior beruban dengan ciri khas tetap dipakai (`senior_grey`, `senior_peci`, `senior_kacamata`, `senior_hijab`, `senior_cepuk`, `papua_afro_senior` / `papua_ikal_senior` dengan ikat kepala tenun, dan `udeng_elder`).
   - **Sangat Tua / Lansia (70+ thn)**: wajah sangat tua berambut putih dengan ciri khas tetap dipakai (`elder_white`, `elder_peci`, `elder_hijab`, `papua_afro_elder` / `papua_ikal_elder` dengan ikat kepala tenun emas, dan `udeng_elder`).
2. **Identitas Tetap Konsisten**: Pergantian tahap usia **tidak boleh mengubah** jenis kelamin, status hijab, aksesori (`peci`/`udeng`/`kacamata`), tekstur rambut *Ikal Afro* + ikat tenun, maupun warna kulit pilihan karakter.
3. **Cache Key Wajib Menyertakan Tahap Usia**: `getCompositeCacheKey` wajib menyertakan hasil `getAvatarAgeStage(age)` agar perubahan wajah langsung tampil saat usia melewati batas tahap.
4. **Tanpa Label Etnis di Pemilihan Karakter**: Kartu gaya dan opsi rambut di pemilihan karakter memakai nama netral berdasarkan pakaian/gaya rambut, dan perubahan warna kulit hanya diterapkan pada karakter yang sedang dipilih saja.
