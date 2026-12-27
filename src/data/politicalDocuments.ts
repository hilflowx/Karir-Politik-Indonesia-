import { GameState } from '../types/game';

export interface PoliticalDocField {
  id: string;
  label: string;
  value: string;
  isFlaw?: boolean;
  flawNote?: string;
}

export interface PoliticalDocCase {
  id: string;
  docCode: string;
  docNumber: string;
  title: string;
  issuer: string;
  tierLabel: string;
  fields: PoliticalDocField[];
  isValid: boolean;
  cleanVerdict: string;
  flawVerdict: string;
}

interface DocTemplate {
  key: string;
  docCode: string;
  title: string;
  issuer: string;
  tierLabel: string;
  validFields: Array<{ id: string; label: string; value: string }>;
  flawVariants: Array<{
    fieldId: string;
    badValue: string;
    note: string;
  }>;
  cleanVerdict: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function getMinistryDocPrefix(title: string): { code: string; unit: string; topic: string; budget: string; lawRef: string } {
  const k = title.toLowerCase();
  if (k.includes('keuangan')) {
    return { code: 'DIPA-KEMENKEU', unit: 'Ditjen Anggaran', topic: 'Penyaluran TKD & Subsidi Energi', budget: 'Rp 14,8 T (Sesuai Pagu)', lawRef: 'UU APBN & PMK Berlaku' };
  }
  if (k.includes('dalam negeri')) {
    return { code: 'SK-KEMENDAGRI', unit: 'Ditjen Bina Keuda', topic: 'Evaluasi Raperda APBD Provinsi', budget: 'Rp 620 M (DIPA Aktif)', lawRef: 'UU Pemda No. 23/2014' };
  }
  if (k.includes('kesehatan')) {
    return { code: 'KEPMENKES', unit: 'Ditjen Pelayanan Kesehatan', topic: 'Pengadaan Alkes RS Rujukan 3T', budget: 'Rp 2,1 T (E-Katalog LKPP)', lawRef: 'UU Kesehatan Terbaru' };
  }
  if (k.includes('pendidikan')) {
    return { code: 'PERMENDIK', unit: 'Setjen Pendidikan', topic: 'Renovasi Sekolah & Beasiswa KIP', budget: 'Rp 3,4 T (Mandatory 20%)', lawRef: 'UU Sisdiknas & Juknis' };
  }
  if (k.includes('infrastruktur') || k.includes('pekerjaan umum') || k.includes('perhubungan')) {
    return { code: 'DIPA-INFRA', unit: 'Ditjen Bina Marga / Hub', topic: 'Paket Tol, Bendungan & Irigasi', budget: 'Rp 9,2 T (Skema MYC/KPBU)', lawRef: 'Perpres PSN & Audit BPKP' };
  }
  if (k.includes('esdm') || k.includes('energi')) {
    return { code: 'KEPMEN-ESDM', unit: 'Ditjen Migas & EBTKE', topic: 'Izin Transisi PLTS & Kuota BBM', budget: 'Rp 4,6 T (PNBP & APBN)', lawRef: 'Perpres Energi Nasional' };
  }
  if (k.includes('komunikasi') || k.includes('digital')) {
    return { code: 'PERMEN-KOMDIGI', unit: 'BAKTI / Ditjen Aptika', topic: 'Pembangunan BTS 4G & Pusat Data', budget: 'Rp 1,9 T (Lelang Terbuka)', lawRef: 'UU PDP & Kontrak Aktif' };
  }
  if (k.includes('pertanian') || k.includes('pangan')) {
    return { code: 'KEPMENTAN', unit: 'Ditjen PSP & Ketahanan Pangan', topic: 'Penyaluran Pupuk Subsidi & Beras', budget: 'Rp 5,3 T (RDKK Terverifikasi)', lawRef: 'Kepmen Kuota Pupuk' };
  }
  if (k.includes('pertahanan')) {
    return { code: 'KEPMENHAN', unit: 'Baranahan Kemhan', topic: 'Modernisasi & Perawatan Alutsista', budget: 'Rp 8,5 T (G-to-G Resmi)', lawRef: 'Renstra Pertahanan Negara' };
  }
  if (k.includes('luar negeri')) {
    return { code: 'NOTA-KEMLU', unit: 'Ditjen Protokol & Perdagangan', topic: 'Ratifikasi MoU Dagang & Perlindungan WNI', budget: 'Rp 410 M (DIPA Perwakilan)', lawRef: 'Konvensi Wina & UU LN' };
  }
  if (k.includes('hukum') || k.includes('kumham') || k.includes('jaksa')) {
    return { code: 'PERMENKUM', unit: 'Ditjen PP & Administrasi Hukum', topic: 'Harmonisasi RUU & Layanan Imigrasi', budget: 'Rp 880 M (DIPA Aktif)', lawRef: 'UU P3 & Paraf Biro Hukum' };
  }
  if (k.includes('bumn') || k.includes('ekonomi')) {
    return { code: 'SURAT-EKON', unit: 'Kedeputian Koordinasi BUMN', topic: 'PMN & Restrukturisasi Karya/Bank', budget: 'Rp 6,0 T (Persetujuan DPR)', lawRef: 'UU BUMN & Kajian Valuasi' };
  }
  if (k.includes('pariwisata') || k.includes('parekraf')) {
    return { code: 'KEPMENPAR', unit: 'Ditjen Destinasi & Ekonomi Kreatif', topic: 'Promosi 5 Destinasi Super Prioritas', budget: 'Rp 740 M (E-Katalog Resmi)', lawRef: 'Rencana Induk Pariwisata' };
  }
  return { code: 'KEPMEN', unit: 'Sekretariat Jenderal', topic: `Eksekusi Program Strategis ${title || 'Kementerian'}`, budget: 'Rp 1,4 T (Sesuai DIPA)', lawRef: 'Paraf Irjen & Biro Hukum' };
}

function getTemplatesForState(state: GameState): DocTemplate[] {
  const lvl = Math.max(1, Math.min(9, state.career.politicalLevel));
  const minTitle = state.career.ministerialTitle?.trim() || 'Menteri Kabinet';

  if (lvl === 1) {
    return [
      {
        key: 'kader_absensi',
        docCode: 'REKAP-RT',
        title: 'Daftar Hadir & Iuran Ranting',
        issuer: 'Sekretaris Ranting',
        tierLabel: 'Kader Partai',
        validFields: [
          { id: 'unit', label: 'Wilayah', value: `${state.regencyName} · 4 RT` },
          { id: 'nilai', label: 'Total Iuran', value: 'Rp 3,2 jt (cocok kuitansi)' },
          { id: 'peserta', label: 'Anggota Aktif', value: '48 simpatisan terverifikasi' },
          { id: 'pengesahan', label: 'Tanda Tangan', value: 'Ketua & Bendahara Ranting' },
        ],
        flawVariants: [
          { fieldId: 'nilai', badValue: 'Rp 3,2 jt (selisih Rp 900 rb tanpa nota)', note: 'Ada selisih kas iuran tanpa bukti kuitansi.' },
          { fieldId: 'peserta', badValue: '48 nama (14 duplikat NIK)', note: 'Data simpatisan memuat identitas ganda.' },
        ],
        cleanVerdict: 'Rekap iuran dan data simpatisan ranting sah serta rapi.',
      },
      {
        key: 'kader_bakti',
        docCode: 'PROP-WARGA',
        title: 'Proposal Kerja Bakti & Sembako',
        issuer: 'Koordinator Lapangan',
        tierLabel: 'Kader Partai',
        validFields: [
          { id: 'lokasi', label: 'Titik Kegiatan', value: 'Balai Warga & Masjid Lingkungan' },
          { id: 'anggaran', label: 'Kebutuhan Dana', value: 'Rp 2,5 jt (swadaya + kas)' },
          { id: 'surat', label: 'Surat Pengantar', value: 'Sudah diketahui Ketua RT/RW' },
          { id: 'jadwal', label: 'Waktu', value: `Minggu pagi · Thn ${state.year}` },
        ],
        flawVariants: [
          { fieldId: 'surat', badValue: 'Belum ada paraf Ketua RT/RW', note: 'Kegiatan warga belum mendapat pengantar RT/RW.' },
          { fieldId: 'anggaran', badValue: 'Rp 9,8 jt (harga paket 3x pasaran)', note: 'Biaya paket sembako digelembungkan tidak wajar.' },
        ],
        cleanVerdict: 'Proposal kegiatan warga lengkap dan siap dijalankan.',
      },
      {
        key: 'kader_kaderisasi',
        docCode: 'FORM-KADER',
        title: 'Formulir Pendaftaran Kader Baru',
        issuer: 'Tim Rekrutmen Ranting',
        tierLabel: 'Kader Partai',
        validFields: [
          { id: 'jumlah', label: 'Pendaftar', value: '18 warga usia ≥18 tahun' },
          { id: 'dokumen', label: 'Kelengkapan', value: 'KTP & surat pernyataan lengkap' },
          { id: 'status', label: 'Keanggotaan', value: 'Tidak ganda dengan partai lain' },
          { id: 'mentor', label: 'Pembina', value: 'Ditandatangani Sekretaris PAC' },
        ],
        flawVariants: [
          { fieldId: 'jumlah', badValue: '18 warga (5 masih di bawah 17 thn)', note: 'Calon kader belum memenuhi batas usia pemilih/anggota.' },
          { fieldId: 'status', badValue: '3 nama masih tercatat aktif di parpol lain', note: 'Ditemukan keanggotaan ganda lintas partai.' },
        ],
        cleanVerdict: 'Seluruh berkas kader baru sah dan memenuhi AD/ART.',
      },
    ];
  }

  if (lvl === 2) {
    return [
      {
        key: 'dpc_lpj',
        docCode: 'LPJ-DPC',
        title: 'LPJ Dana Konsolidasi Cabang',
        issuer: 'Bendahara DPC',
        tierLabel: 'Pengurus DPC',
        validFields: [
          { id: 'pagu', label: 'Realisasi', value: 'Rp 84 jt dari pagu Rp 85 jt' },
          { id: 'bukti', label: 'Faktur Sewa', value: 'Semua kuitansi bermaterai sah' },
          { id: 'verif', label: 'Verifikasi', value: 'Sudah diperiksa tim internal' },
          { id: 'tanggal', label: 'Periode', value: `Semester I / ${state.year}` },
        ],
        flawVariants: [
          { fieldId: 'bukti', badValue: '12 nota fiktif tanpa cap vendor', note: 'Terdapat nota pengeluaran fiktif tanpa stempel vendor.' },
          { fieldId: 'pagu', badValue: 'Rp 118 jt (melebihi pagu Rp 85 jt)', note: 'Pengeluaran melampaui pagu tanpa berita acara revisi.' },
        ],
        cleanVerdict: 'LPJ cabang transparan dan siap dikirim ke DPP.',
      },
      {
        key: 'dpc_sk',
        docCode: 'SK-PAC',
        title: 'SK Pengurus Kecamatan (PAC)',
        issuer: 'Bidang Organisasi DPC',
        tierLabel: 'Pengurus DPC',
        validFields: [
          { id: 'kuota', label: 'Keterwakilan', value: 'Struktur lengkap + kuota 30% perempuan' },
          { id: 'dasar', label: 'Hasil Muscam', value: 'Berita acara musyawarah sah' },
          { id: 'masa', label: 'Masa Bakti', value: `${state.year}–${state.year + 5}` },
          { id: 'sengketa', label: 'Status Konflik', value: 'Tidak ada dualisme pengurus' },
        ],
        flawVariants: [
          { fieldId: 'sengketa', badValue: 'Ada 2 SK tandingan belum islah', note: 'Pengesahan SK berpotensi memicu dualisme cabang.' },
          { fieldId: 'dasar', badValue: 'Tanpa berita acara Muscam', note: 'Penunjukan dilakukan sepihak tanpa musyawarah.' },
        ],
        cleanVerdict: 'SK pengurus kecamatan sah sesuai hasil Muscam.',
      },
      {
        key: 'dpc_saksi',
        docCode: 'BA-SAKSI',
        title: 'Daftar Verifikasi Saksi TPS',
        issuer: 'Badan Saksi DPC',
        tierLabel: 'Pengurus DPC',
        validFields: [
          { id: 'tps', label: 'Cakupan', value: '140 TPS (100% terisi)' },
          { id: 'pelatihan', label: 'Bimtek', value: 'Seluruh saksi lulus simulasi C1' },
          { id: 'honor', label: 'Honorarium', value: 'Transfer nontunai sesuai daftar' },
          { id: 'ttd', label: 'Mandat', value: 'Surat mandat bernomor seri resmi' },
        ],
        flawVariants: [
          { fieldId: 'honor', badValue: 'Tunai borongan ke 1 perantara', note: 'Penyaluran honor tanpa bukti terima rawan dipotong.' },
          { fieldId: 'pelatihan', badValue: '60% saksi belum pernah ikut bimtek', note: 'Saksi belum terlatih mengamankan formulir suara.' },
        ],
        cleanVerdict: 'Barisan saksi TPS siap bertugas dan akuntabel.',
      },
    ];
  }

  if (lvl === 3 || lvl === 5) {
    const isProv = lvl === 5;
    const scope = isProv ? 'Provinsi' : 'Kab/Kota';
    return [
      {
        key: `dprd_apbd_${lvl}`,
        docCode: `RAPERDA-APBD`,
        title: `Rancangan Perda APBD ${scope}`,
        issuer: `Banggar DPRD ${scope}`,
        tierLabel: isProv ? 'DPRD Prov' : 'DPRD Kab',
        validFields: [
          { id: 'defisit', label: 'Batas Defisit', value: '2,1% (dalam batas UU)' },
          { id: 'dik', label: 'Pos Pendidikan', value: '20,8% (memenuhi mandatory)' },
          { id: 'pokir', label: 'Usulan Pokir', value: 'Masuk SIPD & hasil reses sah' },
          { id: 'harmon', label: 'Harmonisasi', value: 'Sesuai prioritas RPJMD' },
        ],
        flawVariants: [
          { fieldId: 'pokir', badValue: 'Rp 18 M titipan proyek non-reses', note: 'Ada pos pokir siluman yang tidak berasal dari reses.' },
          { fieldId: 'dik', badValue: '15,2% (di bawah wajib 20%)', note: 'Alokasi pendidikan melanggar ketentuan konstitusi.' },
        ],
        cleanVerdict: `Raperda APBD ${scope} layak disetujui untuk disahkan.`,
      },
      {
        key: `dprd_perda_${lvl}`,
        docCode: 'NASKAH-PERDA',
        title: `Naskah Akademik Perda ${scope}`,
        issuer: 'Bapemperda',
        tierLabel: isProv ? 'DPRD Prov' : 'DPRD Kab',
        validFields: [
          { id: 'uji', label: 'Uji Publik', value: 'Melibatkan akademisi & UMKM lokal' },
          { id: 'konflik', label: 'Hierarki Hukum', value: 'Selaras dengan UU & PP di atasnya' },
          { id: 'dampak', label: 'Kajian Biaya', value: 'Tidak membebani retribusi warga kecil' },
          { id: 'paraf', label: 'Legal Drafting', value: 'Sudah diverifikasi Biro Hukum' },
        ],
        flawVariants: [
          { fieldId: 'konflik', badValue: 'Bertentangan dengan UU Cipta Kerja', note: 'Pasal berisiko dibatalkan saat evaluasi pusat.' },
          { fieldId: 'uji', badValue: 'Tidak pernah ada konsultasi publik', note: 'Perda disusun tertutup tanpa partisipasi warga.' },
        ],
        cleanVerdict: `Naskah akademik Perda ${scope} memenuhi syarat legislasi.`,
      },
      {
        key: `dprd_reses_${lvl}`,
        docCode: 'LAP-RESES',
        title: 'Laporan Pertanggungjawaban Reses',
        issuer: 'Sekretariat Dewan',
        tierLabel: isProv ? 'DPRD Prov' : 'DPRD Kab',
        validFields: [
          { id: 'titik', label: 'Titik Kunjungan', value: '6 lokasi dapil terdokumentasi' },
          { id: 'biaya', label: 'SPJ Konsumsi', value: 'Sesuai standar biaya daerah (SBU)' },
          { id: 'aspirasi', label: 'Daftar Usulan', value: 'Tersinkron ke sistem e-Musrenbang' },
          { id: 'absensi', label: 'Bukti Hadir', value: 'Daftar hadir & foto geotag valid' },
        ],
        flawVariants: [
          { fieldId: 'absensi', badValue: 'Foto lokasi duplikat dari tahun lalu', note: 'Dokumentasi reses diduga tidak dilaksanakan.' },
          { fieldId: 'biaya', badValue: 'Klaim katering 2,5x melebihi SBU', note: 'Mark-up biaya konsumsi melanggar standar biaya.' },
        ],
        cleanVerdict: 'Laporan reses valid dan aspirasi warga siap dikawal.',
      },
    ];
  }

  if (lvl === 4 || lvl === 6) {
    const isProv = lvl === 6;
    const scope = isProv ? 'Provinsi' : state.regencyName.startsWith('Kota') ? 'Kota' : 'Kabupaten';
    return [
      {
        key: `kepda_dpa_${lvl}`,
        docCode: 'DPA-PROYEK',
        title: `DPA Proyek Infrastruktur ${scope}`,
        issuer: isProv ? 'Bappeda & Dinas PU Prov' : 'Dinas PUPR Daerah',
        tierLabel: isProv ? 'Gubernur' : 'Kepala Daerah',
        validFields: [
          { id: 'lelang', label: 'Metode Lelang', value: 'Tender terbuka via LPSE / e-Katalog' },
          { id: 'pagu', label: 'HPS / Nilai', value: isProv ? 'Rp 128 M (sesuai survei pasar)' : 'Rp 24 M (sesuai survei pasar)' },
          { id: 'amdal', label: 'Kajian Lahan', value: 'Clear & clean · UKL/UPL lengkap' },
          { id: 'paraf', label: 'Pengawasan', value: 'Sudah direviu Inspektorat' },
        ],
        flawVariants: [
          { fieldId: 'lelang', badValue: 'Penunjukan langsung ke kerabat pejabat', note: 'Melanggar aturan pengadaan dan sarat benturan kepentingan.' },
          { fieldId: 'pagu', badValue: isProv ? 'Rp 189 M (48% di atas HPS wajar)' : 'Rp 39 M (62% di atas HPS wajar)', note: 'Terindikasi mark-up anggaran proyek fisik.' },
        ],
        cleanVerdict: `DPA proyek ${scope} aman, sesuai pagu dan bebas temuan.`,
      },
      {
        key: `kepda_rpjmd_${lvl}`,
        docCode: 'DOK-RPJMD',
        title: `Evaluasi RPJMD & APBD ${scope}`,
        issuer: isProv ? 'Sekda Provinsi' : 'Bappeda Daerah',
        tierLabel: isProv ? 'Gubernur' : 'Kepala Daerah',
        validFields: [
          { id: 'target', label: 'Indikator Kinerja', value: 'Selaras target penurunan kemiskinan' },
          { id: 'silpa', label: 'Sisa Anggaran', value: 'SiLPA terkendali di bawah 5%' },
          { id: 'gaji', label: 'Belanja Pegawai', value: 'Di bawah batas 30% APBD' },
          { id: 'audit', label: 'Opini BPK', value: 'Menindaklanjuti seluruh rekomendasi' },
        ],
        flawVariants: [
          { fieldId: 'gaji', badValue: '46% APBD (belanja modal tergerus)', note: 'Belanja birokrasi terlalu gemuk, layanan publik terancam.' },
          { fieldId: 'audit', badValue: 'Temuan lama belum dikembalikan ke kas', note: 'Rekomendasi audit BPK diabaikan selama 2 tahun.' },
        ],
        cleanVerdict: `Arah fiskal RPJMD ${scope} sehat dan seimbang.`,
      },
      {
        key: `kepda_izin_${lvl}`,
        docCode: isProv ? 'SK-UMP' : 'IZIN-RTRW',
        title: isProv ? 'SK Penetapan Upah Minimum Provinsi' : 'Izin Tata Ruang & Kawasan Usaha',
        issuer: isProv ? 'Dewan Pengupahan Prov' : 'Dinas PTSP & Tata Ruang',
        tierLabel: isProv ? 'Gubernur' : 'Kepala Daerah',
        validFields: [
          { id: 'aturan', label: 'Dasar Regulasi', value: 'Sesuai formula PP & RTRW aktif' },
          { id: 'konsul', label: 'Kesepakatan', value: 'Melibatkan buruh, pengusaha & pakar' },
          { id: 'dampak', label: 'Kajian Dampak', value: 'Lahan aman dari zona resapan air' },
          { id: 'status', label: 'Legalitas', value: 'Paraf lengkap Sekda & Kabag Hukum' },
        ],
        flawVariants: [
          { fieldId: 'dampak', badValue: 'Menabrak zona hijau & sempadan sungai', note: 'Berpotensi memicu banjir dan gugatan warga.' },
          { fieldId: 'aturan', badValue: 'Menyimpang dari formula regulasi nasional', note: 'SK rawan digugat ke PTUN atau dibatalkan pusat.' },
        ],
        cleanVerdict: 'Dokumen penetapan sesuai aturan hukum dan aspirasi.',
      },
    ];
  }

  if (lvl === 7) {
    const isDpd = state.worldMeta?.governance?.legislatureChamber === 'dpd_ri';
    return [
      {
        key: 'sen_ruu',
        docCode: isDpd ? 'USUL-DAK' : 'DRAF-RUU',
        title: isDpd ? 'Usulan Alokasi DAK Daerah Tertinggal' : 'Draf RUU & Daftar Inventarisasi Masalah',
        issuer: isDpd ? 'Komite IV DPD RI' : 'Baleg / Komisi DPR RI',
        tierLabel: isDpd ? 'DPD RI' : 'DPR RI',
        validFields: [
          { id: 'naskah', label: 'Naskah Akademik', value: 'Lengkap dengan riset dampak sosial' },
          { id: 'publik', label: 'RDPU Publik', value: 'Masukan masyarakat & daerah tercatat' },
          { id: 'pasal', label: 'Kesesuaian UUD', value: 'Tidak bertentangan dengan UUD 1945' },
          { id: 'kuorum', label: 'Pengesahan', value: 'Rapat panja memenuhi kuorum' },
        ],
        flawVariants: [
          { fieldId: 'publik', badValue: 'Disusun terburu-buru tanpa RDPU', note: 'Minim partisipasi bermakna, rawan uji materi di MK.' },
          { fieldId: 'pasal', badValue: 'Memuat pasal selundupan menguntungkan kartel', note: 'Ditemukan norma titipan yang merugikan kepentingan umum.' },
        ],
        cleanVerdict: isDpd ? 'Usulan DAK adil dan berbasis data daerah.' : 'Draf RUU memenuhi syarat formal & substansi.',
      },
      {
        key: 'sen_apbn',
        docCode: 'POSTUR-APBN',
        title: 'Pembahasan Postur RUU APBN',
        issuer: 'Banggar Nasional',
        tierLabel: isDpd ? 'DPD RI' : 'DPR RI',
        validFields: [
          { id: 'defisit', label: 'Defisit Fiskal', value: '2,4% PDB (batas aman ≤3%)' },
          { id: 'subsidi', label: 'Target Subsidi', value: 'Berbasis DTKS / penerima tepat sasaran' },
          { id: 'tkd', label: 'Transfer Daerah', value: 'Naik proporsional ke daerah 3T' },
          { id: 'asumsi', label: 'Asumsi Makro', value: 'Realistis sesuai outlook BI & Kemenkeu' },
        ],
        flawVariants: [
          { fieldId: 'defisit', badValue: '3,7% PDB (melanggar batas UU)', note: 'Defisit APBN melebihi ambang aman 3% PDB.' },
          { fieldId: 'subsidi', badValue: 'Salah sasaran ke korporasi besar', note: 'Anggaran perlindungan sosial bocor dari rakyat kecil.' },
        ],
        cleanVerdict: 'Postur APBN pruden dan berpihak pada publik.',
      },
      {
        key: 'sen_kunker',
        docCode: 'BA-PANJA',
        title: 'Rekomendasi Panja Pengawasan',
        issuer: 'Sekretariat Komisi',
        tierLabel: isDpd ? 'DPD RI' : 'DPR RI',
        validFields: [
          { id: 'temuan', label: 'Bukti Lapangan', value: 'Data BPK & laporan warga terlampir' },
          { id: 'tindak', label: 'Rekomendasi', value: 'Tenggat evaluasi jelas 90 hari' },
          { id: 'biaya', label: 'SPPD Kunker', value: 'At-cost sesuai standar Kemenkeu' },
          { id: 'paraf', label: 'Persetujuan', value: 'Ditandatangani lintas fraksi' },
        ],
        flawVariants: [
          { fieldId: 'biaya', badValue: 'Klaim kunjungan fiktif tanpa boarding pass', note: 'Laporan perjalanan dinas terindikasi fiktif.' },
          { fieldId: 'temuan', badValue: 'Temuan kerugian negara dihapus dari draf', note: 'Isi kesimpulan rapat sengaja dilemahkan.' },
        ],
        cleanVerdict: 'Rekomendasi pengawasan kuat dan berbasis bukti.',
      },
    ];
  }

  if (lvl === 8) {
    const m = getMinistryDocPrefix(minTitle);
    return [
      {
        key: 'men_dipa',
        docCode: m.code,
        title: `Revisi DIPA & Program ${minTitle}`,
        issuer: m.unit,
        tierLabel: 'Menteri',
        validFields: [
          { id: 'kegiatan', label: 'Program Utama', value: m.topic },
          { id: 'anggaran', label: 'Pagu Anggaran', value: m.budget },
          { id: 'hukum', label: 'Dasar Hukum', value: m.lawRef },
          { id: 'audit', label: 'Reviu APIP/Irjen', value: 'Sudah lulus reviu tanpa catatan merah' },
        ],
        flawVariants: [
          { fieldId: 'anggaran', badValue: 'Pembengkakan 34% di luar pagu DIPA', note: 'Ada selisih pagu besar tanpa persetujuan Kemenkeu/DPR.' },
          { fieldId: 'audit', badValue: 'Melewati reviu Irjen (langsung minta tanda tangan)', note: 'Dokumen berisiko melanggar prosedur pengawasan internal.' },
        ],
        cleanVerdict: `Dokumen DIPA ${minTitle} sah dan siap dieksekusi.`,
      },
      {
        key: 'men_reg',
        docCode: 'RANC-PERMEN',
        title: `Draf Kepmen / Permen ${minTitle}`,
        issuer: 'Biro Hukum Kementerian',
        tierLabel: 'Menteri',
        validFields: [
          { id: 'substansi', label: 'Substansi Aturan', value: 'Menurunkan biaya birokrasi & layanan' },
          { id: 'harmon', label: 'Harmonisasi', value: 'Sudah diselaraskan Kemenkumham' },
          { id: 'dampak', label: 'Uji Dampak', value: 'Tidak memicu lonjakan harga publik' },
          { id: 'paraf', label: 'Paraf Pejabat', value: 'Sekjen & Dirjen terkait lengkap' },
        ],
        flawVariants: [
          { fieldId: 'harmon', badValue: 'Belum harmonisasi & bentrok dengan Perpres', note: 'Regulasi berpotensi digugat dan dibatalkan MA.' },
          { fieldId: 'dampak', badValue: 'Klausul monopoli untuk 1 pemasok', note: 'Berpotensi melanggar hukum persaingan usaha (KPPU).' },
        ],
        cleanVerdict: `Draf peraturan ${minTitle} rapi dan sesuai hierarki hukum.`,
      },
      {
        key: 'men_tender',
        docCode: 'BA-EKATALOG',
        title: 'Berita Acara Pengadaan / Subsidi Strategis',
        issuer: 'Unit Kerja Pengadaan (UKPBJ)',
        tierLabel: 'Menteri',
        validFields: [
          { id: 'vendor', label: 'Seleksi Vendor', value: '3 penawar lolos audit teknis LKPP' },
          { id: 'harga', label: 'Negosiasi Harga', value: 'Hemat 6% di bawah HPS' },
          { id: 'tkdn', label: 'Syarat TKDN', value: 'Memenuhi batas komponen dalam negeri' },
          { id: 'jaminan', label: 'Jaminan Kontrak', value: 'Bank garansi 5% aktif terverifikasi' },
        ],
        flawVariants: [
          { fieldId: 'vendor', badValue: 'Vendor baru dibentuk 2 minggu sebelum lelang', note: 'Pemenang tender tidak memiliki rekam jejak memadai.' },
          { fieldId: 'jaminan', badValue: 'Tanpa bank garansi (pencairan DP 50%)', note: 'Uang muka terlalu besar tanpa jaminan risiko gagal bayar.' },
        ],
        cleanVerdict: 'Pengadaan strategis akuntabel dan sesuai aturan LKPP.',
      },
    ];
  }

  // Level 9 — Presiden RI
  return [
    {
      key: 'pres_perpres',
      docCode: 'DRAF-PERPRES',
      title: 'Rancangan Peraturan Presiden (Perpres)',
      issuer: 'Kementerian Sekretariat Negara',
      tierLabel: 'Presiden RI',
      validFields: [
        { id: 'mandat', label: 'Mandat UU', value: 'Turunan sah dari UU yang berlaku' },
        { id: 'paraf', label: 'Paraf Menko', value: 'Menko terkait & Menkeu menyetujui' },
        { id: 'fiskal', label: 'Dampak Fiskal', value: 'Tertampung penuh di APBN berjalan' },
        { id: 'publik', label: 'Uji Publik', value: 'Dukungan kajian Bappenas lengkap' },
      ],
      flawVariants: [
        { fieldId: 'fiskal', badValue: 'Beban Rp 95 T belum punya pos pendanaan', note: 'Menekan defisit APBN tanpa kepastian sumber dana.' },
        { fieldId: 'paraf', badValue: 'Ditolak secara teknis oleh Kemenkeu & Bappenas', note: 'Draf belum mencapai kesepahaman lintas kementerian.' },
      ],
      cleanVerdict: 'Perpres siap ditandatangani dan langsung diundangkan.',
    },
    {
      key: 'pres_rpjmn',
      docCode: 'DOK-RPJMN',
      title: 'Dokumen Proyek Strategis Nasional (PSN)',
      issuer: 'Bappenas & KPPIP',
      tierLabel: 'Presiden RI',
      validFields: [
        { id: 'lokasi', label: 'Sebaran Daerah', value: 'Seimbang Jawa & luar Jawa (3T)' },
        { id: 'skema', label: 'Pembiayaan', value: 'KPBU / investasi terverifikasi' },
        { id: 'lingk', label: 'Kajian Lingkungan', value: 'AMDAL & ganti rugi warga tuntas' },
        { id: 'benefit', label: 'Dampak Ekonomi', value: 'Menyerap tenaga kerja lokal tinggi' },
      ],
      flawVariants: [
        { fieldId: 'lingk', badValue: 'Sengketa lahan warga belum diselesaikan', note: 'Berpotensi memicu konflik sosial dan penolakan publik.' },
        { fieldId: 'skema', badValue: 'Pinjaman berbunga tinggi tanpa jaminan IRR', note: 'Proyek rawan mangkrak dan membebani APBN.' },
      ],
      cleanVerdict: 'Daftar PSN layak dikukuhkan untuk mendorong pertumbuhan.',
    },
    {
      key: 'pres_keppres',
      docCode: 'KEPPRES',
      title: 'Keppres Pengangkatan Pejabat & Anggaran',
      issuer: 'KSP & Setkab',
      tierLabel: 'Presiden RI',
      validFields: [
        { id: 'rekam', label: 'Penelusuran Rekam', value: 'Bebas catatan PPATK, KPK & BIN' },
        { id: 'syarat', label: 'Kualifikasi', value: 'Memenuhi batas usia & integritas UU' },
        { id: 'lhkpn', label: 'Status LHKPN', value: 'Patuh lapor 5 tahun terakhir' },
        { id: 'koalisi', label: 'Koordinasi', value: 'Terkonfirmasi harmonis dengan kabinet' },
      ],
      flawVariants: [
        { fieldId: 'rekam', badValue: 'Ada catatan transaksi janggal dari PPATK', note: 'Pengangkatan berisiko memicu skandal besar kabinet.' },
        { fieldId: 'lhkpn', badValue: 'Tidak pernah lapor harta selama 4 tahun', note: 'Melanggar standar transparansi pejabat negara.' },
      ],
      cleanVerdict: 'Keppres aman dan pejabat yang diusulkan berintegritas.',
    },
  ];
}

export function getYearlyPoliticalDocs(state: GameState): PoliticalDocCase[] {
  const templates = getTemplatesForState(state);
  if (templates.length === 0) return [];
  const minTitle = state.career.ministerialTitle?.trim() || '';
  const baseSeed = hashSeed(`${state.year}:${state.career.politicalLevel}:${minTitle}:${state.regencyName}`);
  const startIdx = baseSeed % templates.length;
  const pickCount = Math.min(2, templates.length);
  const picked: PoliticalDocCase[] = [];

  for (let i = 0; i < pickCount; i++) {
    const tpl = templates[(startIdx + i) % templates.length];
    const caseSeed = hashSeed(`${baseSeed}:slot:${i}:${tpl.key}`);
    const isFlawed = i === 1 ? (caseSeed % 100) < 75 : (caseSeed % 100) < 42;
    const flaw = isFlawed && tpl.flawVariants.length > 0
      ? tpl.flawVariants[caseSeed % tpl.flawVariants.length]
      : null;

    const fields: PoliticalDocField[] = tpl.validFields.map((f) => {
      if (flaw && f.id === flaw.fieldId) {
        return {
          id: f.id,
          label: f.label,
          value: flaw.badValue,
          isFlaw: true,
          flawNote: flaw.note,
        };
      }
      return { ...f, isFlaw: false };
    });

    const seq = String((caseSeed % 890) + 100);
    picked.push({
      id: `pdoc_${state.year}_l${state.career.politicalLevel}_${tpl.key}_${i}`,
      docCode: tpl.docCode,
      docNumber: `${seq}/${tpl.docCode}/${state.year}`,
      title: tpl.title,
      issuer: tpl.issuer,
      tierLabel: tpl.tierLabel,
      fields,
      isValid: !flaw,
      cleanVerdict: tpl.cleanVerdict,
      flawVerdict: flaw ? flaw.note : tpl.cleanVerdict,
    });
  }

  return picked;
}
