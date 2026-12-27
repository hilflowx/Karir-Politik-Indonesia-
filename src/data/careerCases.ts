import { BureaucracyTrackId, Stats } from '../types/game';

export interface CareerCaseChoice {
  id: string;
  label: string;
  summary: string;
  effectHint: string;
  statDelta: Partial<Stats>;
  cashDelta?: number;
  dirtyFundDelta?: number;
  ottRiskDelta?: number;
  approvalDelta?: number;
}

export interface CareerCaseItem {
  id: string;
  track: BureaucracyTrackId;
  badge: string;
  title: string;
  description: string;
  choices: [CareerCaseChoice, CareerCaseChoice];
}

export const CAREER_CASES_BY_TRACK: Record<BureaucracyTrackId, CareerCaseItem[]> = {
  tni_polri: [
    {
      id: 'tp_razia',
      track: 'tni_polri',
      badge: 'Operasi Gabungan',
      title: 'Razia Kendaraan & Pelanggaran Atribut Dinas',
      description:
        'Dalam operasi gabungan penertiban lalu lintas, tim menemukan kendaraan sipil memakai pelat dan atribut dinas palsu milik kenalan seorang pejabat.',
      choices: [
        {
          id: 'tp_razia_firm',
          label: 'Tindak tegas & tilang sesuai aturan',
          summary: 'Menjaga wibawa hukum dan disiplin di mata masyarakat.',
          effectHint: 'Integritas +5 · Populer +3 · Kepuasan +4',
          statDelta: { integritas: 5, popularitas: 3 },
          approvalDelta: 4,
        },
        {
          id: 'tp_razia_soft',
          label: 'Beri peringatan ringan demi menjaga relasi',
          summary: 'Hubungan dengan elite terjaga, tetapi kritik publik bisa muncul.',
          effectHint: 'Jaringan +3 · Integritas -3',
          statDelta: { jaringan: 3, integritas: -3 },
        },
      ],
    },
    {
      id: 'tp_vvip',
      track: 'tni_polri',
      badge: 'Pengamanan VVIP',
      title: 'Pengamanan Objek Vital & Kunjungan Pejabat',
      description:
        'Kamu ditunjuk memimpin pengamanan rute dan lokasi acara besar yang melibatkan warga serta tamu penting.',
      choices: [
        {
          id: 'tp_vvip_sop',
          label: 'Jalankan SOP penuh & buka jalur darurat warga',
          summary: 'Acara aman tanpa menghambat aktivitas ambulans dan masyarakat.',
          effectHint: 'Kecerdasan +3 · Integritas +3 · Populer +2',
          statDelta: { kecerdasan: 3, integritas: 3, popularitas: 2 },
          approvalDelta: 3,
        },
        {
          id: 'tp_vvip_lock',
          label: 'Tutup total akses jalan demi steril mutlak',
          summary: 'Pengamanan sangat rapat, namun memicu keluhan macet warga.',
          effectHint: 'Jaringan +3 · Populer -2',
          statDelta: { jaringan: 3, popularitas: -2 },
          approvalDelta: -2,
        },
      ],
    },
    {
      id: 'tp_propam',
      track: 'tni_polri',
      badge: 'Disiplin Internal',
      title: 'Laporan Pungli oleh Anggota di Lapangan',
      description:
        'Warga melaporkan adanya oknum anggota yang meminta pungutan liar saat pemeriksaan kelengkapan usaha.',
      choices: [
        {
          id: 'tp_propam_process',
          label: 'Proses lewat Propam / Polisi Militer secara terbuka',
          summary: 'Kepercayaan publik terhadap institusi langsung naik tajam.',
          effectHint: 'Integritas +6 · Kepuasan +6 · Risiko OTT -3',
          statDelta: { integritas: 6, popularitas: 2 },
          approvalDelta: 6,
          ottRiskDelta: -3,
        },
        {
          id: 'tp_propam_internal',
          label: 'Cukup teguran lisan & mutasi diam-diam',
          summary: 'Mencegah sorotan luar sesaat, namun integritas tim melemah.',
          effectHint: 'Jaringan +2 · Integritas -4',
          statDelta: { jaringan: 2, integritas: -4 },
        },
      ],
    },
    {
      id: 'tp_cyber',
      track: 'tni_polri',
      badge: 'Penyidikan',
      title: 'Pengungkapan Kasus Penipuan Online / Judi Daring',
      description:
        'Tim melacak sindikat penipuan daring lintas kota yang merugikan banyak pekerja dan pelajar.',
      choices: [
        {
          id: 'tp_cyber_thorough',
          label: 'Lengkapi bukti digital & rilis konferensi pers resmi',
          summary: 'Pelaku terjerat pasal kuat dan edukasi publik tersampaikan.',
          effectHint: 'Kecerdasan +3 · Populer +4 · Integritas +3 · Bonus Rp 10 jt',
          cashDelta: 10,
          statDelta: { kecerdasan: 3, popularitas: 4, integritas: 3 },
          approvalDelta: 4,
        },
        {
          id: 'tp_cyber_fast',
          label: 'Tangkap cepat hanya pelaku lapangan untuk kejar target',
          summary: 'Laporan selesai cepat, tapi dalang utama belum tersentuh.',
          effectHint: 'Jaringan +2 · Kecerdasan +1',
          statDelta: { jaringan: 2, kecerdasan: 1 },
        },
      ],
    },
  ],
  tni_akmil: [
    {
      id: 'akmil_perbatasan',
      track: 'tni_akmil',
      badge: 'Operasi Perbatasan',
      title: 'Pengamanan Pos Perbatasan & Jalur Logistik',
      description:
        'Satuanmu bertugas menjaga keamanan perbatasan negara sambil mencegah penyelundupan barang ilegal yang merugikan warga lokal.',
      choices: [
        {
          id: 'akmil_perbatasan_firm',
          label: 'Perketat patroli & gandeng tokoh adat setempat',
          summary: 'Keamanan terjaga dan hubungan TNI dengan rakyat makin erat.',
          effectHint: 'Integritas +5 · Populer +4 · Kepuasan +4',
          statDelta: { integritas: 5, popularitas: 4 },
          approvalDelta: 4,
        },
        {
          id: 'akmil_perbatasan_ops',
          label: 'Fokus operasi militer tertutup tanpa sosialisasi',
          summary: 'Tugas selesai cepat, namun warga sekitar sempat cemas.',
          effectHint: 'Jaringan +3 · Kecerdasan +2 · Populer -1',
          statDelta: { jaringan: 3, kecerdasan: 2, popularitas: -1 },
        },
      ],
    },
    {
      id: 'akmil_bencana',
      track: 'tni_akmil',
      badge: 'Operasi Kemanusiaan',
      title: 'Evakuasi Bencana Banjir & Tanah Longsor',
      description:
        'Hujan deras memutus jembatan penghubung desa. Kamu diminta memimpin tim zeni membuka akses darurat.',
      choices: [
        {
          id: 'akmil_bencana_allout',
          label: 'Dirikan dapur umum & jembatan darurat secepatnya',
          summary: 'Ratusan warga terselamatkan dan citra TNI dipuji publik.',
          effectHint: 'Populer +6 · Integritas +4 · Kesehatan +2',
          statDelta: { popularitas: 6, integritas: 4, kesehatan: 2 },
          approvalDelta: 5,
        },
        {
          id: 'akmil_bencana_wait',
          label: 'Tunggu arahan logistik penuh dari markas pusat',
          summary: 'Prosedur sangat aman, tetapi bantuan tiba lebih lambat.',
          effectHint: 'Kecerdasan +2 · Populer -2',
          statDelta: { kecerdasan: 2, popularitas: -2 },
        },
      ],
    },
  ],
  tni_bintara: [
    {
      id: 'tb_teritorial',
      track: 'tni_bintara',
      badge: 'Pembinaan Teritorial',
      title: 'Karya Bakti & Gotong Royong Irigasi Desa',
      description:
        'Warga petani mengeluhkan saluran irigasi tersumbat menjelang musim tanam.',
      choices: [
        {
          id: 'tb_teritorial_help',
          label: 'Pimpin kerja bakti bersama Babinsa & pemuda desa',
          summary: 'Sawah kembali terairi dan masyarakat sangat menghargai kehadiran TNI.',
          effectHint: 'Populer +5 · Integritas +3 · Kesehatan +2',
          statDelta: { popularitas: 5, integritas: 3, kesehatan: 2 },
          approvalDelta: 4,
        },
        {
          id: 'tb_teritorial_report',
          label: 'Catat sebagai laporan teknis untuk dinas terkait',
          summary: 'Tanggung jawab administratif rapi meski tindakan lapangan tertunda.',
          effectHint: 'Kecerdasan +2 · Jaringan +1',
          statDelta: { kecerdasan: 2, jaringan: 1 },
        },
      ],
    },
  ],
  tni_ad_akmil: [
    {
      id: 'ad_perbatasan',
      track: 'tni_ad_akmil',
      badge: 'Operasi Darat',
      title: 'Pengamanan Pos Perbatasan & Jalur Logistik',
      description: 'Satuan TNI AD menjaga pos perbatasan sambil mencegah penyelundupan barang ilegal.',
      choices: [
        {
          id: 'ad_perbatasan_firm',
          label: 'Perketat patroli & gandeng tokoh adat setempat',
          summary: 'Kedaulatan terjaga dan hubungan TNI AD dengan rakyat menguat.',
          effectHint: 'Integritas +5 · Populer +4 · Kepuasan +4',
          statDelta: { integritas: 5, popularitas: 4 },
          approvalDelta: 4,
        },
        {
          id: 'ad_perbatasan_ops',
          label: 'Jalankan operasi tertutup sesuai perintah cepat',
          summary: 'Tugas tuntas singkat, namun sosialisasi ke warga minim.',
          effectHint: 'Jaringan +3 · Kecerdasan +2',
          statDelta: { jaringan: 3, kecerdasan: 2 },
        },
      ],
    },
  ],
  tni_ad_bintara: [
    {
      id: 'adb_babinsa',
      track: 'tni_ad_bintara',
      badge: 'Teritorial AD',
      title: 'Karya Bakti Perbaikan Irigasi Desa',
      description: 'Warga petani mengeluhkan saluran irigasi tersumbat menjelang musim tanam.',
      choices: [
        {
          id: 'adb_help',
          label: 'Pimpin gotong royong Babinsa bersama warga desa',
          summary: 'Sawah kembali terairi dan kepercayaan warga meningkat.',
          effectHint: 'Populer +5 · Integritas +3 · Kesehatan +2',
          statDelta: { popularitas: 5, integritas: 3, kesehatan: 2 },
          approvalDelta: 4,
        },
        {
          id: 'adb_report',
          label: 'Kirim laporan teknis ke dinas pengairan daerah',
          summary: 'Administrasi rapi meski perbaikan fisik tertunda.',
          effectHint: 'Kecerdasan +2 · Jaringan +1',
          statDelta: { kecerdasan: 2, jaringan: 1 },
        },
      ],
    },
  ],
  tni_al_aal: [
    {
      id: 'al_patroli',
      track: 'tni_al_aal',
      badge: 'Patroli Maritim',
      title: 'Penindakan Kapal Ikan Asing Ilegal di Natuna',
      description: 'Radar KRI mendeteksi armada penangkap ikan tanpa izin memasuki perairan ZEE Indonesia.',
      choices: [
        {
          id: 'al_arrest',
          label: 'Laksanakan prosedur penghentian & proses hukum laut',
          summary: 'Kedaulatan maritim terjaga dan stok ikan nelayan lokal aman.',
          effectHint: 'Integritas +6 · Populer +5 · Kepuasan +5',
          statDelta: { integritas: 6, popularitas: 5 },
          approvalDelta: 5,
        },
        {
          id: 'al_escort',
          label: 'Usir keluar ZEE tanpa penahanan berkepanjangan',
          summary: 'Gesekan diplomatik terhindar namun efek jera lebih kecil.',
          effectHint: 'Kecerdasan +3 · Jaringan +2',
          statDelta: { kecerdasan: 3, jaringan: 2 },
        },
      ],
    },
  ],
  tni_al_bintara: [
    {
      id: 'alb_sar',
      track: 'tni_al_bintara',
      badge: 'SAR Laut',
      title: 'Evakuasi Kapal Nelayan Mogok di Tengah Gelombang',
      description: 'Tim KRI/Marinir menerima sinyal darurat dari kapal nelayan yang kehilangan mesin.',
      choices: [
        {
          id: 'alb_rescue',
          label: 'Gerak cepat evakuasi awak kapal & tarik ke pelabuhan',
          summary: 'Seluruh nelayan selamat dan reputasi TNI AL dipuji warga pesisir.',
          effectHint: 'Populer +6 · Integritas +4 · Kesehatan +1',
          statDelta: { popularitas: 6, integritas: 4, kesehatan: 1 },
          approvalDelta: 5,
        },
        {
          id: 'alb_relay',
          label: 'Koordinasi ulang menunggu bantuan kapal tunda',
          summary: 'Risiko lebih terkendali namun penyelamatan sedikit lebih lama.',
          effectHint: 'Kecerdasan +3 · Integritas +1',
          statDelta: { kecerdasan: 3, integritas: 1 },
        },
      ],
    },
  ],
  tni_au_aau: [
    {
      id: 'au_intercept',
      track: 'tni_au_aau',
      badge: 'Pertahanan Udara',
      title: 'Identifikasi Pesawat Tak Dikenal di Ruang Udara RI',
      description: 'Satuan radar melaporkan penerbangan tanpa izin melintas di wilayah udara strategis.',
      choices: [
        {
          id: 'au_scramble',
          label: 'Kerahkan pencegatan standar & kawal pendaratan resmi',
          summary: 'Keamanan udara nasional terbukti tangguh dan profesional.',
          effectHint: 'Kecerdasan +5 · Integritas +5 · Populer +4',
          statDelta: { kecerdasan: 5, integritas: 5, popularitas: 4 },
          approvalDelta: 4,
        },
        {
          id: 'au_track',
          label: 'Pantau penuh lewat radar & kirim nota ke otoritas sipil',
          summary: 'Prosedur diplomatis terjaga tanpa biaya operasional besar.',
          effectHint: 'Kecerdasan +4 · Jaringan +2',
          statDelta: { kecerdasan: 4, jaringan: 2 },
        },
      ],
    },
  ],
  tni_au_bintara: [
    {
      id: 'aub_lanud',
      track: 'tni_au_bintara',
      badge: 'Kesiapan Radar',
      title: 'Pemeliharaan Sistem Radar & Distribusi Bantuan Udara',
      description: 'Jelang musim hujan, skuadron membutuhkan kesiapan radar penuh untuk misi kemanusiaan.',
      choices: [
        {
          id: 'aub_check',
          label: 'Lakukan kalibrasi menyeluruh & uji siaga bersama tim',
          summary: 'Pangkalan udara siap 100% mendukung pengiriman bantuan bencana.',
          effectHint: 'Kecerdasan +4 · Integritas +4 · Kepuasan +3',
          statDelta: { kecerdasan: 4, integritas: 4 },
          approvalDelta: 3,
        },
        {
          id: 'aub_fast',
          label: 'Periksa komponen inti agar jadwal terbang tepat waktu',
          summary: 'Efisien namun butuh pengecekan lanjutan pekan depan.',
          effectHint: 'Jaringan +2 · Kecerdasan +2',
          statDelta: { jaringan: 2, kecerdasan: 2 },
        },
      ],
    },
  ],
  polri_akpol: [
    {
      id: 'akpol_cyber',
      track: 'polri_akpol',
      badge: 'Penyidikan',
      title: 'Pengungkapan Sindikat Penipuan Daring Lintas Kota',
      description:
        'Tim melacak sindikat penipuan daring yang merugikan banyak pekerja, mahasiswa, dan pelaku UMKM.',
      choices: [
        {
          id: 'akpol_cyber_thorough',
          label: 'Lengkapi bukti digital & rilis konferensi pers resmi',
          summary: 'Dalang utama terjerat pasal kuat dan edukasi publik tersampaikan.',
          effectHint: 'Kecerdasan +4 · Populer +4 · Integritas +4 · Bonus Rp 12 jt',
          cashDelta: 12,
          statDelta: { kecerdasan: 4, popularitas: 4, integritas: 4 },
          approvalDelta: 4,
        },
        {
          id: 'akpol_cyber_fast',
          label: 'Tangkap cepat pelaku lapangan untuk kejar target',
          summary: 'Laporan tuntas cepat, namun jaringan besar belum terungkap.',
          effectHint: 'Jaringan +3 · Kecerdasan +1',
          statDelta: { jaringan: 3, kecerdasan: 1 },
        },
      ],
    },
    {
      id: 'akpol_propam',
      track: 'polri_akpol',
      badge: 'Disiplin Internal',
      title: 'Laporan Pungutan Liar Oknum di Pos Pelayanan',
      description:
        'Warga melaporkan adanya pungli dalam pelayanan perizinan dan pelanggaran lalu lintas.',
      choices: [
        {
          id: 'akpol_propam_firm',
          label: 'Tindak tegas melalui Propam secara transparan',
          summary: 'Kepercayaan masyarakat kepada Polri meningkat tajam.',
          effectHint: 'Integritas +6 · Kepuasan +6 · Risiko OTT -3',
          statDelta: { integritas: 6, popularitas: 3 },
          approvalDelta: 6,
          ottRiskDelta: -3,
        },
        {
          id: 'akpol_propam_quiet',
          label: 'Tegur secara lisan & mutasi diam-diam',
          summary: 'Menghindari sorotan sesaat, tetapi integritas tim menurun.',
          effectHint: 'Jaringan +2 · Integritas -4',
          statDelta: { jaringan: 2, integritas: -4 },
        },
      ],
    },
  ],
  polri_bintara: [
    {
      id: 'pb_lantas',
      track: 'polri_bintara',
      badge: 'Layanan Masyarakat',
      title: 'Penertiban Lalu Lintas & Pengaduan Warga',
      description:
        'Seorang warga melaporkan kemacetan parah akibat parkir liar di depan pasar dan sekolah.',
      choices: [
        {
          id: 'pb_lantas_dialog',
          label: 'Tertibkan secara humanis & atur ulang arus lalu lintas',
          summary: 'Warga merasa terbantu tanpa gesekan di lapangan.',
          effectHint: 'Populer +4 · Integritas +3 · Kepuasan +3',
          statDelta: { popularitas: 4, integritas: 3 },
          approvalDelta: 3,
        },
        {
          id: 'pb_lantas_strict',
          label: 'Langsung tilang seluruh pelanggar di tempat',
          summary: 'Jalan cepat lancar, namun sebagian pedagang sempat protes.',
          effectHint: 'Integritas +2 · Jaringan +1 · Populer -1',
          statDelta: { integritas: 2, jaringan: 1, popularitas: -1 },
        },
      ],
    },
  ],
  kejaksaan: [
    {
      id: 'kj_bansos',
      track: 'kejaksaan',
      badge: 'Pidana Korupsi',
      title: 'Penyidikan Dugaan Korupsi Dana Bansos',
      description:
        'Audit menemukan pemotongan paket sembako warga oleh oknum pengelola. Tekanan agar kasus diperlunak mulai terasa.',
      choices: [
        {
          id: 'kj_bansos_max',
          label: 'Tuntut maksimal & kejar penyitaan aset pelaku',
          summary: 'Uang rakyat kembali ke kas negara dan reputasi jaksa melesat.',
          effectHint: 'Integritas +7 · Populer +4 · Kepuasan +6',
          statDelta: { integritas: 7, popularitas: 4 },
          approvalDelta: 6,
          ottRiskDelta: -4,
        },
        {
          id: 'kj_bansos_soft',
          label: 'Cukup pengembalian sebagian tanpa tuntutan berat',
          summary: 'Perkara cepat selesai, namun masyarakat menilai kurang adil.',
          effectHint: 'Jaringan +3 · Integritas -5',
          statDelta: { jaringan: 3, integritas: -5 },
        },
      ],
    },
    {
      id: 'kj_jmd',
      track: 'kejaksaan',
      badge: 'Pelayanan Hukum',
      title: 'Program Jaksa Masuk Desa & Penyuluhan Warga',
      description:
        'Kepala desa mengundang jaksa memberi penyuluhan agar pengelolaan dana desa bebas dari kesalahan administrasi.',
      choices: [
        {
          id: 'kj_jmd_visit',
          label: 'Turun langsung & buka konsultasi hukum gratis',
          summary: 'Warga merasa terlindungi dan pencegahan korupsi makin kuat.',
          effectHint: 'Populer +4 · Integritas +4 · Jaringan +3',
          statDelta: { popularitas: 4, integritas: 4, jaringan: 3 },
          approvalDelta: 5,
        },
        {
          id: 'kj_jmd_online',
          label: 'Kirim panduan tertulis lewat grup perangkat desa',
          summary: 'Hemat waktu dan tenaga, meski dampaknya lebih terbatas.',
          effectHint: 'Kecerdasan +2 · Integritas +1',
          statDelta: { kecerdasan: 2, integritas: 1 },
        },
      ],
    },
    {
      id: 'kj_jpn',
      track: 'kejaksaan',
      badge: 'Jaksa Pengacara Negara',
      title: 'Gugatan Perdata Aset Tanah Negara',
      description:
        'Pemerintah daerah digugat atas status lahan fasilitas umum yang diklaim pihak swasta.',
      choices: [
        {
          id: 'kj_jpn_defend',
          label: 'Bela aset publik dengan bukti arsip & BPN lengkap',
          summary: 'Fasilitas umum tetap aman dan keahlian hukummu diakui.',
          effectHint: 'Kecerdasan +4 · Integritas +4 · Bonus Rp 12 jt',
          cashDelta: 12,
          statDelta: { kecerdasan: 4, integritas: 4 },
        },
        {
          id: 'kj_jpn_mediate',
          label: 'Ajak mediasi tukar guling untuk hindari sidang panjang',
          summary: 'Sengketa cepat damai dengan kompromi kedua belah pihak.',
          effectHint: 'Jaringan +4 · Karisma +2',
          statDelta: { jaringan: 4, karisma: 2 },
        },
      ],
    },
  ],
  yudikatif: [
    {
      id: 'yd_lahan',
      track: 'yudikatif',
      badge: 'Persidangan',
      title: 'Sidang Sengketa Lahan Warga vs Korporasi',
      description:
        'Kedua pihak membawa saksi kuat dan kasusnya disorot media lokal. Publik menanti putusan adil.',
      choices: [
        {
          id: 'yd_lahan_obj',
          label: 'Putus murni berdasarkan bukti sah & rasa keadilan',
          summary: 'Marwah peradilan tetap terjaga dan bebas intervensi.',
          effectHint: 'Integritas +7 · Kecerdasan +3 · Kepuasan +5',
          statDelta: { integritas: 7, kecerdasan: 3 },
          approvalDelta: 5,
          ottRiskDelta: -4,
        },
        {
          id: 'yd_lahan_comp',
          label: 'Dorong perdamaian cepat di luar pertimbangan penuh',
          summary: 'Perkara cepat tutup, tetapi muncul pertanyaan soal ketegasan.',
          effectHint: 'Jaringan +3 · Integritas -2',
          statDelta: { jaringan: 3, integritas: -2 },
        },
      ],
    },
    {
      id: 'yd_viral',
      track: 'yudikatif',
      badge: 'Independensi',
      title: 'Tekanan Opini Publik pada Perkara Viral',
      description:
        'Warganet ramai menuntut hukuman tertentu sebelum fakta persidangan selesai dibuktikan.',
      choices: [
        {
          id: 'yd_viral_law',
          label: 'Berpegang teguh pada alat bukti & kode etik hakim',
          summary: 'Profesionalisme tinggi dihormati praktisi hukum.',
          effectHint: 'Integritas +6 · Kecerdasan +4',
          statDelta: { integritas: 6, kecerdasan: 4 },
        },
        {
          id: 'yd_viral_wave',
          label: 'Ikuti sentimen ramai agar citra cepat membaik',
          summary: 'Pujian singkat di sosmed, tetapi merusak preseden hukum.',
          effectHint: 'Populer +4 · Integritas -4',
          statDelta: { popularitas: 4, integritas: -4 },
        },
      ],
    },
  ],
  mahkamah_agung: [
    {
      id: 'ma_kasasi',
      track: 'mahkamah_agung',
      badge: 'Kasasi',
      title: 'Pemeriksaan Berkas Kasasi Sengketa Lahan',
      description:
        'Putusan tingkat sebelumnya dipersoalkan karena adanya dugaan kekeliruan penerapan hukum pada bukti kepemilikan.',
      choices: [
        {
          id: 'ma_kasasi_obj',
          label: 'Telaah penuh alat bukti & koreksi penerapan hukum',
          summary: 'Putusan MA menjadi preseden kuat bagi pengadilan di seluruh Indonesia.',
          effectHint: 'Integritas +7 · Kecerdasan +4 · Kepuasan +5',
          statDelta: { integritas: 7, kecerdasan: 4 },
          approvalDelta: 5,
          ottRiskDelta: -4,
        },
        {
          id: 'ma_kasasi_fast',
          label: 'Tolak kasasi cepat untuk menekan tunggakan perkara',
          summary: 'Statistik penyelesaian rapi, namun keadilan substantif kurang teruji.',
          effectHint: 'Jaringan +3 · Integritas -2',
          statDelta: { jaringan: 3, integritas: -2 },
        },
      ],
    },
  ],
  mahkamah_konstitusi: [
    {
      id: 'mk_jr',
      track: 'mahkamah_konstitusi',
      badge: 'Uji Materi',
      title: 'Permohonan Judicial Review Pasal UU Pemilu',
      description:
        'Sejumlah akademisi mengajukan uji materi atas aturan batas syarat pencalonan yang dinilai bertentangan dengan UUD 1945.',
      choices: [
        {
          id: 'mk_jr_const',
          label: 'Putus murni berlandaskan UUD 1945 & kemanfaatan publik',
          summary: 'Marwah MK sebagai penjaga konstitusi menguat tajam di mata rakyat.',
          effectHint: 'Integritas +8 · Kecerdasan +4 · Populer +4',
          statDelta: { integritas: 8, kecerdasan: 4, popularitas: 4 },
          approvalDelta: 6,
          ottRiskDelta: -4,
        },
        {
          id: 'mk_jr_defer',
          label: 'Serahkan sepenuhnya ke pembuat UU (open legal policy)',
          summary: 'Menghindari ketegangan politik, namun sebagian pemohon kecewa.',
          effectHint: 'Jaringan +4 · Kecerdasan +2',
          statDelta: { jaringan: 4, kecerdasan: 2 },
        },
      ],
    },
  ],
  komisi_yudisial: [
    {
      id: 'ky_etik',
      track: 'komisi_yudisial',
      badge: 'Kode Etik',
      title: 'Laporan Dugaan Pelanggaran Etik Hakim',
      description:
        'Warga melaporkan adanya pertemuan tertutup antara pihak berperkara dan majelis hakim di luar ruang sidang.',
      choices: [
        {
          id: 'ky_etik_strict',
          label: 'Periksa saksi & rekomendasikan sanksi tegas sesuai etik',
          summary: 'Kepercayaan publik terhadap pengawasan peradilan meningkat.',
          effectHint: 'Integritas +7 · Kepuasan +5 · Risiko OTT -3',
          statDelta: { integritas: 7, popularitas: 2 },
          approvalDelta: 5,
          ottRiskDelta: -3,
        },
        {
          id: 'ky_etik_soft',
          label: 'Cukup kirim surat imbauan pembinaan internal',
          summary: 'Konflik mereda cepat namun daya jera rendah.',
          effectHint: 'Jaringan +3 · Integritas -2',
          statDelta: { jaringan: 3, integritas: -2 },
        },
      ],
    },
  ],
  bin: [
    {
      id: 'bin_hoax',
      track: 'bin',
      badge: 'Deteksi Dini',
      title: 'Pemetaan Hoaks & Potensi Konflik Sosial',
      description:
        'Analisis menemukan kampanye disinformasi terorganisir yang bisa memicu gesekan warga di daerah rawan.',
      choices: [
        {
          id: 'bin_silent',
          label: 'Laporkan & koordinasi senyap ke aparat pengamanan',
          summary: 'Risiko konflik berhasil diredam sebelum meluas.',
          effectHint: 'Kecerdasan +5 · Jaringan +4 · Integritas +2',
          statDelta: { kecerdasan: 5, jaringan: 4, integritas: 2 },
        },
        {
          id: 'bin_alert',
          label: 'Rilis peringatan umum lebih awal ke media',
          summary: 'Publik lebih waspada, namun sumber intelijen berisiko terbaca.',
          effectHint: 'Populer +3 · Kecerdasan +2 · Jaringan -1',
          statDelta: { popularitas: 3, kecerdasan: 2, jaringan: -1 },
        },
      ],
    },
    {
      id: 'bin_data',
      track: 'bin',
      badge: 'Keamanan Negara',
      title: 'Audit Kebocoran Data Strategis',
      description:
        'Terdeteksi celah akses dokumen internal pada salah satu server lintas instansi.',
      choices: [
        {
          id: 'bin_lockdown',
          label: 'Perketat enkripsi & audit seluruh pengguna tanpa kecuali',
          summary: 'Sistem negara kembali aman dari peretasan.',
          effectHint: 'Kecerdasan +4 · Integritas +5',
          statDelta: { kecerdasan: 4, integritas: 5 },
        },
        {
          id: 'bin_patch',
          label: 'Tambal cepat agar operasional instansi tidak berhenti',
          summary: 'Layanan tetap lancar, meski butuh pemantauan lanjutan.',
          effectHint: 'Jaringan +3 · Kecerdasan +2',
          statDelta: { jaringan: 3, kecerdasan: 2 },
        },
      ],
    },
  ],
  lembaga: [
    {
      id: 'lmb_money',
      track: 'lembaga',
      badge: 'Pengawasan',
      title: 'Temuan Dugaan Politik Uang di Daerah',
      description:
        'Tim lapangan mengumpulkan bukti awal pembagian amplop menjelang pemungutan suara.',
      choices: [
        {
          id: 'lmb_investigate',
          label: 'Usut tuntas & umumkan temuan sesuai fakta hukum',
          summary: 'Kredibilitas lembaga pengawas dan kepercayaan publik meroket.',
          effectHint: 'Integritas +7 · Populer +4 · Kepuasan +6',
          statDelta: { integritas: 7, popularitas: 4 },
          approvalDelta: 6,
          ottRiskDelta: -4,
        },
        {
          id: 'lmb_warn',
          label: 'Berikan surat imbauan pencegahan terlebih dulu',
          summary: 'Tensi politik tetap dingin, tetapi dinilai kurang menggigit.',
          effectHint: 'Jaringan +3 · Integritas -2',
          statDelta: { jaringan: 3, integritas: -2 },
        },
      ],
    },
    {
      id: 'lmb_ombud',
      track: 'lembaga',
      badge: 'Maladministrasi',
      title: 'Aduan Warga: Izin Usaha Dipersulit Berbulan-bulan',
      description:
        'Pelaku UMKM melapor berkas izinnya tertahan tanpa kejelasan dari dinas setempat.',
      choices: [
        {
          id: 'lmb_summon',
          label: 'Panggil kepala dinas & wajibkan jadwal penyelesaian terbuka',
          summary: 'Pelayanan publik membaik dan pelaku usaha merasa dibela.',
          effectHint: 'Integritas +5 · Populer +4 · Kepuasan +5',
          statDelta: { integritas: 5, popularitas: 4 },
          approvalDelta: 5,
        },
        {
          id: 'lmb_letter',
          label: 'Kirim surat klarifikasi standar dan tunggu balasan',
          summary: 'Prosedur aman tetapi warga harus menunggu lebih lama.',
          effectHint: 'Integritas +2 · Kecerdasan +1',
          statDelta: { integritas: 2, kecerdasan: 1 },
        },
      ],
    },
  ],
  kpk: [
    {
      id: 'kpk_ott',
      track: 'kpk',
      badge: 'Penindakan',
      title: 'Operasi Tangkap Tangan (OTT) Proyek Infrastruktur',
      description:
        'Sadap resmi menunjukkan indikasi serah terima fee proyek bernilai miliaran rupiah di sebuah hotel.',
      choices: [
        {
          id: 'kpk_ott_go',
          label: 'Lakukan OTT sesuai bukti sah & rilis transparan',
          summary: 'Kerugian negara berhasil dicegah dan publik memberi dukungan besar.',
          effectHint: 'Integritas +8 · Populer +6 · Kepuasan +7 · Bonus Rp 15 jt',
          cashDelta: 15,
          statDelta: { integritas: 8, popularitas: 6 },
          approvalDelta: 7,
          ottRiskDelta: -5,
        },
        {
          id: 'kpk_ott_wait',
          label: 'Tunda penindakan untuk pengembangan perkara lebih luas',
          summary: 'Berpotensi menyasar aktor lebih besar, namun barang bukti rawan hilang.',
          effectHint: 'Kecerdasan +4 · Jaringan +2',
          statDelta: { kecerdasan: 4, jaringan: 2 },
        },
      ],
    },
  ],
  bpk: [
    {
      id: 'bpk_opini',
      track: 'bpk',
      badge: 'Audit Negara',
      title: 'Penentuan Opini Laporan Keuangan Kementerian',
      description:
        'Tim audit menemukan selisih pertanggungjawaban dana perjalanan dinas menjelang pengumuman opini WTP/WDP.',
      choices: [
        {
          id: 'bpk_opini_firm',
          label: 'Tulis temuan apa adanya & wajibkan pengembalian kas',
          summary: 'Kredibilitas BPK terjaga penuh dan uang negara terselamatkan.',
          effectHint: 'Integritas +7 · Kecerdasan +3 · Kepuasan +4',
          statDelta: { integritas: 7, kecerdasan: 3 },
          approvalDelta: 4,
          ottRiskDelta: -4,
        },
        {
          id: 'bpk_opini_grace',
          label: 'Beri waktu perbaikan administratif sebelum opini terbit',
          summary: 'Relasi kerja tetap baik namun ketegasan audit dipertanyakan.',
          effectHint: 'Jaringan +3 · Integritas -2',
          statDelta: { jaringan: 3, integritas: -2 },
        },
      ],
    },
  ],
  bawaslu: [
    {
      id: 'bws_money',
      track: 'bawaslu',
      badge: 'Pengawasan Pemilu',
      title: 'Temuan Dugaan Politik Uang di Masa Tenang',
      description:
        'Pengawas kelurahan melaporkan pembagian paket sembako dan amplop menjelang hari pemungutan suara.',
      choices: [
        {
          id: 'bws_process',
          label: 'Proses lewat Sentra Gakkumdu sesuai bukti sah',
          summary: 'Pemilu jujur dan adil semakin dipercaya pemilih.',
          effectHint: 'Integritas +7 · Populer +4 · Kepuasan +6',
          statDelta: { integritas: 7, popularitas: 4 },
          approvalDelta: 6,
          ottRiskDelta: -4,
        },
        {
          id: 'bws_warn',
          label: 'Terbitkan imbauan pencegahan terbuka',
          summary: 'Situasi tetap kondusif, meski publik menilai kurang tegas.',
          effectHint: 'Jaringan +3 · Integritas -2',
          statDelta: { jaringan: 3, integritas: -2 },
        },
      ],
    },
  ],
  ombudsman: [
    {
      id: 'omb_izin',
      track: 'ombudsman',
      badge: 'Maladministrasi',
      title: 'Aduan Warga: Berkas Izin UMKM Tertahan',
      description:
        'Pelaku usaha kecil mengadu permohonan izinnya tidak kunjung diproses tanpa alasan tertulis.',
      choices: [
        {
          id: 'omb_summon',
          label: 'Panggil kepala dinas & tetapkan batas waktu resmi',
          summary: 'Pelayanan publik membaik dan pelaku usaha merasa terlindungi.',
          effectHint: 'Integritas +6 · Populer +4 · Kepuasan +6',
          statDelta: { integritas: 6, popularitas: 4 },
          approvalDelta: 6,
        },
        {
          id: 'omb_letter',
          label: 'Kirim surat klarifikasi standar ke instansi terkait',
          summary: 'Sesuai prosedur, namun penyelesaian berjalan lebih lambat.',
          effectHint: 'Integritas +2 · Kecerdasan +2',
          statDelta: { integritas: 2, kecerdasan: 2 },
        },
      ],
    },
  ],
  pns_daerah: [
    {
      id: 'asn_ktp',
      track: 'pns_daerah',
      badge: 'Layanan Publik',
      title: 'Antrean Panjang Layanan KTP & Perizinan',
      description:
        'Warga mengeluhkan layanan kantor yang lambat akibat pencatatan masih manual.',
      choices: [
        {
          id: 'asn_digital',
          label: 'Dorong layanan antrean daring & SOP waktu jelas',
          summary: 'Layanan jauh lebih cepat dan warga puas.',
          effectHint: 'Kecerdasan +4 · Integritas +3 · Kepuasan +6 · Bonus Rp 8 jt',
          cashDelta: 8,
          statDelta: { kecerdasan: 4, integritas: 3, popularitas: 2 },
          approvalDelta: 6,
        },
        {
          id: 'asn_extra',
          label: 'Tambah kursi & jam lembur loket manual',
          summary: 'Antrean sedikit berkurang meski akar masalah belum tuntas.',
          effectHint: 'Jaringan +2 · Integritas +2',
          statDelta: { jaringan: 2, integritas: 2 },
        },
      ],
    },
    {
      id: 'asn_pungli',
      track: 'pns_daerah',
      badge: 'Saber Pungli',
      title: 'Indikasi Pungutan Liar di Loket Bawah',
      description:
        'Kamu mendapati staf meminta "biaya percepatan" di luar tarif resmi kepada warga.',
      choices: [
        {
          id: 'asn_report_insp',
          label: 'Laporkan ke Inspektorat & terapkan pembayaran nontunai',
          summary: 'Pungli berhenti total dan instansi makin dipercaya.',
          effectHint: 'Integritas +6 · Kepuasan +5 · Risiko OTT -3',
          statDelta: { integritas: 6 },
          approvalDelta: 5,
          ottRiskDelta: -3,
        },
        {
          id: 'asn_quiet',
          label: 'Tegur pelan agar tidak ramai di media',
          summary: 'Masalah mereda sesaat namun berisiko terulang.',
          effectHint: 'Jaringan +2 · Integritas -3',
          statDelta: { jaringan: 2, integritas: -3 },
        },
      ],
    },
    {
      id: 'asn_road',
      track: 'pns_daerah',
      badge: 'Anggaran Daerah',
      title: 'Perbaikan Jalan Desa & Serapan APBD',
      description:
        'Akhir tahun anggaran mendekat, sementara warga menanti perbaikan jalan rusak.',
      choices: [
        {
          id: 'asn_ecatalog',
          label: 'Gunakan e-katalog transparan & awasi mutu aspal',
          summary: 'Jalan awet dan aman dari temuan audit BPK.',
          effectHint: 'Integritas +5 · Populer +3 · Kepuasan +5',
          statDelta: { integritas: 5, popularitas: 3 },
          approvalDelta: 5,
        },
        {
          id: 'asn_rush',
          label: 'Percepat pengerjaan tanpa audit mutu lengkap',
          summary: 'Anggaran terserap cepat tetapi kualitas jalan rentan rusak.',
          effectHint: 'Jaringan +3 · Integritas -3 · Kepuasan -2',
          statDelta: { jaringan: 3, integritas: -3 },
          approvalDelta: -2,
        },
      ],
    },
  ],
  bumn: [
    {
      id: 'bumn_audit_v',
      track: 'bumn',
      badge: 'Tata Kelola',
      title: 'Evaluasi Vendor & Efisiensi Anak Usaha',
      description:
        'Kontrak vendor besar jatuh tempo. Audit menemukan harga lama lebih tinggi dari standar pasar.',
      choices: [
        {
          id: 'bumn_open_bid',
          label: 'Buka tender ulang transparan untuk efisiensi biaya',
          summary: 'Laba BUMN menguat dan reputasi profesionalmu naik.',
          effectHint: 'Kecerdasan +4 · Integritas +5 · Bonus Rp 18 jt',
          cashDelta: 18,
          statDelta: { kecerdasan: 4, integritas: 5 },
          ottRiskDelta: -3,
        },
        {
          id: 'bumn_renew_old',
          label: 'Perpanjang vendor lama agar operasional tidak terganggu',
          summary: 'Hubungan bisnis aman, tapi efisiensi terlewat.',
          effectHint: 'Jaringan +3 · Integritas -2',
          statDelta: { jaringan: 3, integritas: -2 },
        },
      ],
    },
    {
      id: 'bumn_service',
      track: 'bumn',
      badge: 'Pelanggan Publik',
      title: 'Gangguan Layanan Nasional & Keluhan Pelanggan',
      description:
        'Gangguan teknis membuat layanan BUMN terhenti beberapa jam dan ramai dikeluhkan warga.',
      choices: [
        {
          id: 'bumn_compensate',
          label: 'Minta maaf terbuka, perbaiki cepat & beri kompensasi',
          summary: 'Kepercayaan pelanggan pulih cepat dan citra perusahaan naik.',
          effectHint: 'Populer +5 · Integritas +4 · Kepuasan +5',
          statDelta: { popularitas: 5, integritas: 4 },
          approvalDelta: 5,
        },
        {
          id: 'bumn_standard',
          label: 'Rilis pemberitahuan singkat sampai jaringan pulih',
          summary: 'Hemat biaya tetapi keluhan pelanggan bertahan lebih lama.',
          effectHint: 'Kecerdasan +2 · Populer -2',
          statDelta: { kecerdasan: 2, popularitas: -2 },
        },
      ],
    },
  ],
  asn_kementerian: [
    {
      id: 'akm_reg',
      track: 'asn_kementerian',
      badge: 'Kebijakan Pusat',
      title: 'Penyusunan Aturan Layanan Satu Pintu Nasional',
      description: 'Beberapa kementerian masih memiliki aturan tumpang tindih yang memperlambat izin usaha.',
      choices: [
        {
          id: 'akm_harm',
          label: 'Pangkas aturan duplikatif & integrasikan portal digital',
          summary: 'Reformasi birokrasi dipuji pelaku usaha dan masyarakat luas.',
          effectHint: 'Kecerdasan +5 · Integritas +4 · Kepuasan +6',
          statDelta: { kecerdasan: 5, integritas: 4 },
          approvalDelta: 6,
        },
        {
          id: 'akm_pilot',
          label: 'Uji coba terbatas di 3 provinsi terlebih dulu',
          summary: 'Minim risiko teknis namun dampak nasional lebih lambat.',
          effectHint: 'Kecerdasan +3 · Jaringan +2',
          statDelta: { kecerdasan: 3, jaringan: 2 },
        },
      ],
    },
  ],
  asn_pppk: [
    {
      id: 'pppk_layanan',
      track: 'asn_pppk',
      badge: 'Teknis Publik',
      title: 'Optimalisasi Layanan Masyarakat di Unit Pelaksana',
      description: 'Jumlah pengajuan layanan meningkat tajam sementara tenaga teknis terbatas.',
      choices: [
        {
          id: 'pppk_sop',
          label: 'Susun jadwal piket rapi & alur pemeriksaan cepat',
          summary: 'Target layanan tercapai penuh dan evaluasi kontrak sangat baik.',
          effectHint: 'Integritas +4 · Kecerdasan +3 · Bonus Rp 6 jt',
          cashDelta: 6,
          statDelta: { integritas: 4, kecerdasan: 3 },
          approvalDelta: 4,
        },
        {
          id: 'pppk_std',
          label: 'Kerjakan sesuai antrean harian tanpa perubahan sistem',
          summary: 'Tetap tertib meski waktu tunggu warga bertambah.',
          effectHint: 'Integritas +2 · Kesehatan +1',
          statDelta: { integritas: 2, kesehatan: 1 },
        },
      ],
    },
  ],
  asn_kemenkeu: [
    {
      id: 'keu_audit',
      track: 'asn_kemenkeu',
      badge: 'Penerimaan Negara',
      title: 'Temuan Selisih Laporan Pajak Perusahaan Besar',
      description: 'Sistem mendeteksi ketidaksesuaian pelaporan transaksi impor dan omzet wajib pajak besar.',
      choices: [
        {
          id: 'keu_firm',
          label: 'Lakukan pemeriksaan objektif & tagih sesuai aturan',
          summary: 'Penerimaan negara terselamatkan dan integritas Kemenkeu terjaga.',
          effectHint: 'Integritas +7 · Kecerdasan +4 · Bonus Rp 14 jt',
          cashDelta: 14,
          statDelta: { integritas: 7, kecerdasan: 4 },
          ottRiskDelta: -4,
        },
        {
          id: 'keu_counsel',
          label: 'Beri surat imbauan pembetulan sukarela terlebih dulu',
          summary: 'Kepatuhan jangka panjang terjaga namun potensi selisih tertunda.',
          effectHint: 'Jaringan +3 · Kecerdasan +2',
          statDelta: { jaringan: 3, kecerdasan: 2 },
        },
      ],
    },
  ],
  asn_diplomat: [
    {
      id: 'dip_wni',
      track: 'asn_diplomat',
      badge: 'Perlindungan WNI',
      title: 'Pendampingan & Evakuasi WNI di Negara Sahabat',
      description: 'Situasi keamanan memanas di salah satu negara penempatan dan puluhan WNI meminta bantuan.',
      choices: [
        {
          id: 'dip_evac',
          label: 'Buka posko 24 jam & koordinasi evakuasi lewat KBRI',
          summary: 'Seluruh WNI aman dan diplomasi kemanusiaan RI mendapat apresiasi.',
          effectHint: 'Populer +6 · Integritas +5 · Jaringan +3',
          statDelta: { popularitas: 6, integritas: 5, jaringan: 3 },
          approvalDelta: 5,
        },
        {
          id: 'dip_adv',
          label: 'Terbitkan imbauan kewaspadaan & pantau situasi resmi',
          summary: 'Langkah terukur sambil menunggu perkembangan keamanan.',
          effectHint: 'Kecerdasan +3 · Jaringan +2',
          statDelta: { kecerdasan: 3, jaringan: 2 },
        },
      ],
    },
  ],
  asn_guru_nakes: [
    {
      id: 'gn_akses',
      track: 'asn_guru_nakes',
      badge: 'Pelayanan Dasar',
      title: 'Peningkatan Mutu Sekolah & Layanan Puskesmas',
      description: 'Warga di daerah pinggiran membutuhkan tambahan jam layanan edukasi dan pemeriksaan gratis.',
      choices: [
        {
          id: 'gn_pro',
          label: 'Inisiasi program jemput bola & kelas literasi gratis',
          summary: 'Kesehatan dan hasil belajar warga meningkat nyata.',
          effectHint: 'Populer +6 · Integritas +5 · Kepuasan +6',
          statDelta: { popularitas: 6, integritas: 5 },
          approvalDelta: 6,
        },
        {
          id: 'gn_plan',
          label: 'Ajukan proposal tambahan anggaran untuk tahun depan',
          summary: 'Terencana baik tetapi manfaat belum dirasakan tahun ini.',
          effectHint: 'Kecerdasan +3 · Jaringan +2',
          statDelta: { kecerdasan: 3, jaringan: 2 },
        },
      ],
    },
  ],
  bumn_bank: [
    {
      id: 'bb_kur',
      track: 'bumn_bank',
      badge: 'Keuangan & KUR',
      title: 'Penyaluran Kredit Usaha Rakyat (KUR) untuk UMKM',
      description: 'Target penyaluran kredit UMKM naik sementara risiko kredit macet harus tetap terkendali.',
      choices: [
        {
          id: 'bb_score',
          label: 'Terapkan pendampingan usaha & skoring risiko transparan',
          summary: 'UMKM tumbuh pesat dan rasio kredit sehat.',
          effectHint: 'Kecerdasan +4 · Integritas +4 · Bonus Rp 18 jt',
          cashDelta: 18,
          statDelta: { kecerdasan: 4, integritas: 4 },
          approvalDelta: 4,
        },
        {
          id: 'bb_tight',
          label: 'Perketat agunan agar laba bank tetap maksimal',
          summary: 'Risiko rendah tetapi banyak usaha kecil belum terjangkau.',
          effectHint: 'Kecerdasan +3 · Populer -1',
          statDelta: { kecerdasan: 3, popularitas: -1 },
        },
      ],
    },
  ],
  bumn_energi: [
    {
      id: 'be_transisi',
      track: 'bumn_energi',
      badge: 'Transisi Energi',
      title: 'Percepatan Listrik Daerah & Energi Terbarukan',
      description: 'Beberapa pulau terluar masih bergantung pada pembangkit diesel mahal.',
      choices: [
        {
          id: 'be_solar',
          label: 'Bangun PLTS komunal & jaringan listrik bersih bertahap',
          summary: 'Biaya energi turun dan mendukung target emisi rendah.',
          effectHint: 'Integritas +5 · Populer +5 · Bonus Rp 20 jt',
          cashDelta: 20,
          statDelta: { integritas: 5, popularitas: 5 },
          approvalDelta: 5,
        },
        {
          id: 'be_diesel',
          label: 'Optimalkan pasokan BBM agar listrik menyala cepat',
          summary: 'Keandalan jangka pendek terjaga namun biaya subsidi tinggi.',
          effectHint: 'Jaringan +3 · Kecerdasan +2',
          statDelta: { jaringan: 3, kecerdasan: 2 },
        },
      ],
    },
  ],
  bumn_telko: [
    {
      id: 'bt_signal',
      track: 'bumn_telko',
      badge: 'Digitalisasi',
      title: 'Perluasan Jaringan 4G/5G ke Wilayah 3T',
      description: 'Sekolah dan puskesmas di wilayah terpencil kesulitan mengakses layanan digital.',
      choices: [
        {
          id: 'bt_expand',
          label: 'Prioritaskan BTS desa & tarif internet pendidikan',
          summary: 'Konektivitas nasional merata dan citra Telkom Group menguat.',
          effectHint: 'Populer +5 · Integritas +4 · Bonus Rp 16 jt',
          cashDelta: 16,
          statDelta: { popularitas: 5, integritas: 4 },
          approvalDelta: 5,
        },
        {
          id: 'bt_urban',
          label: 'Fokus upgrade kapasitas kota besar untuk margin laba',
          summary: 'Kinerja finansial naik namun kesenjangan digital tersisa.',
          effectHint: 'Kecerdasan +3 · Jaringan +2',
          statDelta: { kecerdasan: 3, jaringan: 2 },
        },
      ],
    },
  ],
  bumn_infra: [
    {
      id: 'bi_log',
      track: 'bumn_infra',
      badge: 'Logistik & Tol',
      title: 'Penanganan Kemacetan Arus Mudik & Bongkar Muat',
      description: 'Lonjakan penumpang dan logistik berisiko menghambat distribusi barang pokok.',
      choices: [
        {
          id: 'bi_int',
          label: 'Terapkan tiket digital & integrasi pelabuhan-tol-kereta',
          summary: 'Biaya logistik turun dan perjalanan warga jauh lebih lancar.',
          effectHint: 'Populer +5 · Kecerdasan +4 · Kepuasan +6',
          statDelta: { popularitas: 5, kecerdasan: 4 },
          approvalDelta: 6,
        },
        {
          id: 'bi_temp',
          label: 'Tambah petugas lapangan sementara selama jam puncak',
          summary: 'Membantu sesaat meski efisiensi jangka panjang belum naik.',
          effectHint: 'Jaringan +2 · Integritas +2',
          statDelta: { jaringan: 2, integritas: 2 },
        },
      ],
    },
  ],
  bumn_industri: [
    {
      id: 'bind_tkdn',
      track: 'bumn_industri',
      badge: 'Industri Strategis',
      title: 'Peningkatan TKDN Produksi Baja & Alutsista Lokal',
      description: 'Proyek nasional menuntut kemandirian pasokan baja dan komponen manufaktur dalam negeri.',
      choices: [
        {
          id: 'bind_local',
          label: 'Gencarkan riset material & gandeng pemasok lokal',
          summary: 'Industri dalam negeri menguat dan ketergantungan impor turun.',
          effectHint: 'Kecerdasan +5 · Integritas +4 · Bonus Rp 16 jt',
          cashDelta: 16,
          statDelta: { kecerdasan: 5, integritas: 4 },
        },
        {
          id: 'bind_imp',
          label: 'Campur bahan baku impor agar jadwal pengiriman cepat',
          summary: 'Proyek selesai tepat waktu namun nilai tambah lokal berkurang.',
          effectHint: 'Jaringan +3 · Kecerdasan +2',
          statDelta: { jaringan: 3, kecerdasan: 2 },
        },
      ],
    },
  ],
  bumn_pangan: [
    {
      id: 'bp_stok',
      track: 'bumn_pangan',
      badge: 'Ketahanan Pangan',
      title: 'Stabilisasi Harga Beras & Distribusi Pupuk Subsidi',
      description: 'Musim kemarau membuat harga pangan naik dan petani menanti penyaluran pupuk.',
      choices: [
        {
          id: 'bp_op',
          label: 'Gelar operasi pasar transparan & distribusi pupuk tepat sasaran',
          summary: 'Harga pangan terkendali dan petani merasa sangat terbantu.',
          effectHint: 'Populer +6 · Integritas +5 · Kepuasan +6',
          statDelta: { popularitas: 6, integritas: 5 },
          approvalDelta: 6,
        },
        {
          id: 'bp_hold',
          label: 'Tahan cadangan gudang sambil menunggu panen raya',
          summary: 'Stok tetap aman meski warga menanggung harga tinggi sementara.',
          effectHint: 'Kecerdasan +3 · Populer -2',
          statDelta: { kecerdasan: 3, popularitas: -2 },
        },
      ],
    },
  ],
  bumn_wisata: [
    {
      id: 'bw_dest',
      track: 'bumn_wisata',
      badge: 'Pariwisata & Kawasan',
      title: 'Revitalisasi Destinasi & Pemberdayaan Warga Lokal',
      description: 'Investor asing melirik kawasan wisata baru, namun UMKM sekitar takut tersingkir.',
      choices: [
        {
          id: 'bw_mix',
          label: 'Wajibkan ruang usaha UMKM lokal & standar ramah lingkungan',
          summary: 'Wisatawan meningkat sekaligus ekonomi warga setempat tumbuh.',
          effectHint: 'Populer +5 · Integritas +4 · Bonus Rp 14 jt',
          cashDelta: 14,
          statDelta: { popularitas: 5, integritas: 4 },
          approvalDelta: 5,
        },
        {
          id: 'bw_fast',
          label: 'Berikan konsesi penuh demi percepatan investasi fisik',
          summary: 'Pembangunan cepat namun manfaat bagi warga sekitar terbatas.',
          effectHint: 'Jaringan +4 · Populer -1',
          statDelta: { jaringan: 4, popularitas: -1 },
        },
      ],
    },
  ],
};
