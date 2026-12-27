export type RoleGovernanceKey =
  | 'dprd_kab'
  | 'bupati'
  | 'walikota'
  | 'dprd_prov'
  | 'gubernur'
  | 'dpr_ri'
  | 'dpd_ri'
  | 'menteri'
  | 'presiden';

export interface GovProgramItem {
  id: string;
  title: string;
  category: 'pembangunan' | 'bansos' | 'pendidikan' | 'koordinasi';
  summary: string;
  authorityBasis: string;
  effectHint: string;
  approvalDelta: number;
  popularitasDelta: number;
  ecoDelta: number;
  integritasDelta: number;
  jaringanDelta: number;
  ottRiskDelta: number;
  costHint: string;
  /** Optional negative modalEkonomi cost? We use ecoDelta net impact for simplicity */
}

export interface CommissionDef {
  id: string;
  code: string;
  name: string;
  scope: string;
  partners: string;
}

export interface LegislativeActionDef {
  id: string;
  title: string;
  summary: string;
  effectHint: string;
  approvalDelta: number;
  popularitasDelta: number;
  jaringanDelta: number;
  integritasDelta: number;
  ecoDelta: number;
}

export interface SummitAgendaDef {
  id: string;
  track: 'sherpa' | 'finance' | 'umum';
  trackLabel: string;
  title: string;
  summary: string;
  declarationPoint: string;
  effectHint: string;
  approvalDelta: number;
  popularitasDelta: number;
  ecoDelta: number;
  jaringanDelta: number;
  integritasDelta: number;
  boostedCountries: string[];
  relationBoost: number;
}

export interface InternationalSummitDef {
  id: string;
  name: string;
  shortName: string;
  statusNote: string;
  focus: string;
  summary: string;
  effectHint: string;
  approvalDelta: number;
  popularitasDelta: number;
  ecoDelta: number;
  jaringanDelta: number;
  boostedCountries: string[];
  relationBoost: number;
  agendas: SummitAgendaDef[];
}

export interface BilateralCountryDef {
  id: string;
  name: string;
  region: 'ASEAN' | 'Asia Timur' | 'Timur Tengah' | 'Pasifik' | 'Eropa' | 'Amerika' | 'Asia Selatan';
  flagCode: string;
  baseRelation: number;
  focus: string;
}

export interface BilateralActionDef {
  id: 'kunjungan' | 'dagang' | 'pendidikan' | 'kemanusiaan';
  title: string;
  summary: string;
  effectHint: string;
  relationDelta: number;
  approvalDelta: number;
  ecoDelta: number;
  jaringanDelta: number;
  popularitasDelta: number;
}

export const ROLE_GOVERNANCE_META: Record<
  RoleGovernanceKey,
  {
    title: string;
    subtitle: string;
    legalRef: string;
    isExecutive: boolean;
    isLegislative: boolean;
  }
> = {
  dprd_kab: {
    title: 'Ruang Kerja DPRD Kab/Kota',
    subtitle: 'Legislasi Perda lokal, pengawasan APBD kabupaten/kota, dan reses warga.',
    legalRef: 'UU No. 23/2014 tentang Pemerintahan Daerah',
    isExecutive: false,
    isLegislative: true,
  },
  bupati: {
    title: 'Ruang Kerja Bupati',
    subtitle: 'Pembangunan infrastruktur kabupaten, irigasi pertanian, SD/SMP, dan bansos lokal.',
    legalRef: 'UU No. 23/2014 · Urusan Konkuren Kab/Kota',
    isExecutive: true,
    isLegislative: false,
  },
  walikota: {
    title: 'Ruang Kerja Wali Kota',
    subtitle: 'Penataan jalan kota, drainase, pasar rakyat, SD/SMP, dan perlindungan sosial warga kota.',
    legalRef: 'UU No. 23/2014 · Urusan Konkuren Kab/Kota',
    isExecutive: true,
    isLegislative: false,
  },
  dprd_prov: {
    title: 'Ruang Kerja DPRD Provinsi',
    subtitle: 'Pembahasan Perda provinsi, pengawasan SMA/SMK & RSUD provinsi, serta APBD regional.',
    legalRef: 'UU No. 23/2014 tentang Pemerintahan Daerah',
    isExecutive: false,
    isLegislative: true,
  },
  gubernur: {
    title: 'Ruang Kerja Gubernur',
    subtitle: 'Jalan provinsi, bendungan regional, SMA/SMK/SLB gratis, bansos lintas daerah, serta pembinaan bupati/wali kota.',
    legalRef: 'UU No. 23/2014 · Kepala Daerah & Wakil Pemerintah Pusat',
    isExecutive: true,
    isLegislative: false,
  },
  dpr_ri: {
    title: 'Ruang Kerja DPR RI (13 Komisi)',
    subtitle: 'Legislasi Undang-Undang nasional, pengawasan kementerian mitra, dan penetapan APBN.',
    legalRef: 'Penetapan Komisi DPR RI Periode 2024–2029',
    isExecutive: false,
    isLegislative: true,
  },
  dpd_ri: {
    title: 'Ruang Kerja DPD RI (4 Komite)',
    subtitle: 'Perjuangan otonomi daerah, dana transfer pusat-daerah, dan aspirasi provinsi.',
    legalRef: 'Alat Kelengkapan Komite I–IV DPD RI',
    isExecutive: false,
    isLegislative: true,
  },
  menteri: {
    title: 'Ruang Kerja Menteri Kabinet',
    subtitle: 'Eksekusi program prioritas kementerian, deregulasi layanan publik, dan raker dengan DPR RI.',
    legalRef: 'Kabinet Pemerintahan RI',
    isExecutive: true,
    isLegislative: false,
  },
  presiden: {
    title: 'Ruang Kerja Presiden RI',
    subtitle: 'Proyek strategis nasional, bantuan sosial nasional, sekolah gratis, serta diplomasi KTT dunia.',
    legalRef: 'UUD 1945 & Keppres Program Strategis Nasional',
    isExecutive: true,
    isLegislative: false,
  },
};

export const ROLE_PROGRAMS: Record<Exclude<RoleGovernanceKey, 'dprd_kab' | 'dprd_prov' | 'dpr_ri' | 'dpd_ri'>, GovProgramItem[]> = {
  bupati: [
    {
      id: 'bup_jalan',
      title: 'Pembangunan Jalan Kabupaten & Jembatan Kecamatan',
      category: 'pembangunan',
      summary: 'Meningkatkan akses penghubung ibu kota kabupaten ke kecamatan dan desa penghasil pangan.',
      authorityBasis: 'Wewenang Jalan Kabupaten (UU 23/2014)',
      effectHint: 'Kepuasan +6 · Populer +4 · Modal Ekon. +3',
      approvalDelta: 6,
      popularitasDelta: 4,
      ecoDelta: 3,
      integritasDelta: 0,
      jaringanDelta: 1,
      ottRiskDelta: 1,
      costHint: 'APBD Kab.',
    },
    {
      id: 'bup_irigasi',
      title: 'Irigasi Tersier & Rehabilitasi Saluran Pertanian',
      category: 'pembangunan',
      summary: 'Memperbaiki saluran irigasi desa dan embung kecil agar panen petani meningkat sepanjang tahun.',
      authorityBasis: 'Urusan Pertanian & SDA Lokal',
      effectHint: 'Kepuasan +5 · Modal Ekon. +4 · Populer +3',
      approvalDelta: 5,
      popularitasDelta: 3,
      ecoDelta: 4,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 0,
      costHint: 'APBD Kab.',
    },
    {
      id: 'bup_sd_smp',
      title: 'Sekolah Gratis SD/SMP & Bantuan Seragam',
      category: 'pendidikan',
      summary: 'Membebaskan biaya pendidikan dasar, renovasi ruang kelas, dan bantuan seragam bagi siswa kurang mampu.',
      authorityBasis: 'Wewenang Pendidikan Dasar (SD/SMP)',
      effectHint: 'Kepuasan +7 · Populer +5 · Integritas +2',
      approvalDelta: 7,
      popularitasDelta: 5,
      ecoDelta: 1,
      integritasDelta: 2,
      jaringanDelta: 0,
      ottRiskDelta: -1,
      costHint: 'Dana Pendidikan',
    },
    {
      id: 'bup_bansos',
      title: 'Bansos Sembako & Validasi DTKS Desa',
      category: 'bansos',
      summary: 'Penyaluran paket sembako tepat sasaran, pendataan ulang warga rentan, dan insentif kader posyandu.',
      authorityBasis: 'Layanan Sosial Kab/Kota',
      effectHint: 'Kepuasan +6 · Populer +6 · Integritas +1',
      approvalDelta: 6,
      popularitasDelta: 6,
      ecoDelta: 0,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 0,
      costHint: 'Belanja Bansos',
    },
    {
      id: 'bup_puskesmas',
      title: 'Puskesmas Pembantu & Air Bersih Desa',
      category: 'pembangunan',
      summary: 'Perluasan layanan kesehatan tingkat desa, sanitasi layak, dan sambungan air bersih warga.',
      authorityBasis: 'Urusan Wajib Pelayanan Dasar',
      effectHint: 'Kepuasan +5 · Populer +4 · Modal Ekon. +2',
      approvalDelta: 5,
      popularitasDelta: 4,
      ecoDelta: 2,
      integritasDelta: 1,
      jaringanDelta: 0,
      ottRiskDelta: 0,
      costHint: 'DAK / APBD',
    },
  ],
  walikota: [
    {
      id: 'wk_jalan_drainase',
      title: 'Perbaikan Jalan Kota & Drainase Anti-Banjir',
      category: 'pembangunan',
      summary: 'Memuluskan ruas jalan perkotaan, normalisasi saluran air, serta penataan trotoar ramah pejalan kaki.',
      authorityBasis: 'Wewenang Jalan Kota (UU 23/2014)',
      effectHint: 'Kepuasan +6 · Populer +4 · Modal Ekon. +3',
      approvalDelta: 6,
      popularitasDelta: 4,
      ecoDelta: 3,
      integritasDelta: 0,
      jaringanDelta: 1,
      ottRiskDelta: 1,
      costHint: 'APBD Kota',
    },
    {
      id: 'wk_pasar_taman',
      title: 'Revitalisasi Pasar Rakyat & Ruang Terbuka Hijau',
      category: 'pembangunan',
      summary: 'Menata kios pedagang kecil agar bersih dan nyaman serta menambah taman kota untuk keluarga.',
      authorityBasis: 'Penataan Perkotaan & UMKM',
      effectHint: 'Kepuasan +5 · Modal Ekon. +4 · Populer +4',
      approvalDelta: 5,
      popularitasDelta: 4,
      ecoDelta: 4,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 0,
      costHint: 'APBD Kota',
    },
    {
      id: 'wk_sd_smp',
      title: 'SD/SMP Gratis & Transportasi Pelajar',
      category: 'pendidikan',
      summary: 'Pendidikan dasar bebas biaya, bantuan perlengkapan sekolah, dan subsidi angkutan bagi pelajar.',
      authorityBasis: 'Wewenang Pendidikan Dasar (SD/SMP)',
      effectHint: 'Kepuasan +7 · Populer +5 · Integritas +2',
      approvalDelta: 7,
      popularitasDelta: 5,
      ecoDelta: 1,
      integritasDelta: 2,
      jaringanDelta: 0,
      ottRiskDelta: -1,
      costHint: 'Dana Pendidikan',
    },
    {
      id: 'wk_bansos',
      title: 'Bantuan Sosial Warga Rentan & Lansia Kota',
      category: 'bansos',
      summary: 'Bantuan pangan, santunan lansia, dan dukungan ekonomi bagi keluarga pekerja sektor informal.',
      authorityBasis: 'Layanan Sosial Kab/Kota',
      effectHint: 'Kepuasan +6 · Populer +6 · Integritas +1',
      approvalDelta: 6,
      popularitasDelta: 6,
      ecoDelta: 0,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 0,
      costHint: 'Belanja Bansos',
    },
    {
      id: 'wk_sanitasi',
      title: 'Pengelolaan Sampah Terpadu & Air Bersih',
      category: 'pembangunan',
      summary: 'Membangun TPST modern dan memperluas jaringan air minum perpipaan ke kawasan padat penduduk.',
      authorityBasis: 'Urusan Wajib Pelayanan Dasar',
      effectHint: 'Kepuasan +5 · Modal Ekon. +2 · Integritas +2',
      approvalDelta: 5,
      popularitasDelta: 3,
      ecoDelta: 2,
      integritasDelta: 2,
      jaringanDelta: 1,
      ottRiskDelta: -1,
      costHint: 'APBD Kota',
    },
  ],
  gubernur: [
    {
      id: 'gub_jalan_prov',
      title: 'Pembangunan Jalan Provinsi Lintas Kab/Kota',
      category: 'pembangunan',
      summary: 'Menghubungkan pusat kabupaten/kota dan kawasan industri untuk menekan biaya distribusi regional.',
      authorityBasis: 'Wewenang Jalan Provinsi (UU 23/2014)',
      effectHint: 'Kepuasan +6 · Modal Ekon. +5 · Jaringan +2',
      approvalDelta: 6,
      popularitasDelta: 4,
      ecoDelta: 5,
      integritasDelta: 0,
      jaringanDelta: 2,
      ottRiskDelta: 1,
      costHint: 'APBD Prov.',
    },
    {
      id: 'gub_bendungan',
      title: 'Bendungan Regional & Irigasi Lintas Daerah',
      category: 'pembangunan',
      summary: 'Mengendalikan banjir antar-kabupaten sekaligus menjamin pasokan air irigasi dan air baku provinsi.',
      authorityBasis: 'Pengelolaan SDA Lintas Kab/Kota',
      effectHint: 'Kepuasan +6 · Modal Ekon. +5 · Populer +4',
      approvalDelta: 6,
      popularitasDelta: 4,
      ecoDelta: 5,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 1,
      costHint: 'APBD / Sinergi Pusat',
    },
    {
      id: 'gub_sma_gratis',
      title: 'SMA/SMK & SLB Gratis + Beasiswa Provinsi',
      category: 'pendidikan',
      summary: 'Pembebasan SPP pendidikan menengah & khusus, penguatan lab SMK vokasi, dan beasiswa mahasiswa daerah.',
      authorityBasis: 'Wewenang Pendidikan Menengah & Khusus',
      effectHint: 'Kepuasan +7 · Populer +6 · Integritas +2',
      approvalDelta: 7,
      popularitasDelta: 6,
      ecoDelta: 2,
      integritasDelta: 2,
      jaringanDelta: 1,
      ottRiskDelta: -1,
      costHint: 'Dana Pendidikan',
    },
    {
      id: 'gub_bansos_prov',
      title: 'Jaring Pengaman Sosial Lintas Kab/Kota & Panti',
      category: 'bansos',
      summary: 'Bansos regional bagi kelompok rentan lintas daerah, penguatan panti sosial, dan logistik bencana.',
      authorityBasis: 'Urusan Sosial Skala Provinsi',
      effectHint: 'Kepuasan +6 · Populer +5 · Integritas +1',
      approvalDelta: 6,
      popularitasDelta: 5,
      ecoDelta: 1,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 0,
      costHint: 'Belanja Bansos',
    },
    {
      id: 'gub_rakor_daerah',
      title: 'Rakor Pembinaan Bupati & Wali Kota',
      category: 'koordinasi',
      summary: 'Menyelaraskan proyek daerah dan pengawasan anggaran se-provinsi sebagai Wakil Pemerintah Pusat.',
      authorityBasis: 'Peran Ganda Gubernur (UU 23/2014)',
      effectHint: 'Jaringan +5 · Integritas +3 · Kepuasan +3',
      approvalDelta: 3,
      popularitasDelta: 2,
      ecoDelta: 2,
      integritasDelta: 3,
      jaringanDelta: 5,
      ottRiskDelta: -2,
      costHint: 'Koordinasi',
    },
  ],
  menteri: [
    {
      id: 'men_proyek',
      title: 'Eksekusi Proyek Strategis Kementerian',
      category: 'pembangunan',
      summary: 'Mempercepat pembangunan layanan dan infrastruktur utama sesuai portofolio kementerian Anda.',
      authorityBasis: 'Mandat Kabinet Presiden',
      effectHint: 'Kepuasan +6 · Modal Ekon. +4 · Jaringan +2',
      approvalDelta: 6,
      popularitasDelta: 4,
      ecoDelta: 4,
      integritasDelta: 1,
      jaringanDelta: 2,
      ottRiskDelta: 1,
      costHint: 'DIPA Kemen.',
    },
    {
      id: 'men_bansos_sektor',
      title: 'Penyaluran Bantuan & Subsidi Sektoral',
      category: 'bansos',
      summary: 'Program bantuan tepat sasaran lintas provinsi untuk meringankan beban masyarakat dan pelaku usaha kecil.',
      authorityBasis: 'Program Prioritas Nasional',
      effectHint: 'Kepuasan +6 · Populer +5 · Integritas +1',
      approvalDelta: 6,
      popularitasDelta: 5,
      ecoDelta: 2,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 0,
      costHint: 'APBN Sektor',
    },
    {
      id: 'men_deregulasi',
      title: 'Digitalisasi & Deregulasi Perizinan',
      category: 'koordinasi',
      summary: 'Memangkas birokrasi berbelit dan membuka pelaporan publik agar pelayanan kementerian transparan.',
      authorityBasis: 'Reformasi Birokrasi',
      effectHint: 'Integritas +5 · Risiko OTT -4 · Modal Ekon. +3',
      approvalDelta: 4,
      popularitasDelta: 3,
      ecoDelta: 3,
      integritasDelta: 5,
      jaringanDelta: 1,
      ottRiskDelta: -4,
      costHint: 'Internal',
    },
  ],
  presiden: [
    {
      id: 'pres_tol_pelabuhan',
      title: 'Jalan Tol Trans & Pelabuhan Hub Nasional',
      category: 'pembangunan',
      summary: 'Membangun koridor tol lintas pulau, pelabuhan logistik, dan bandara perintis untuk menurunkan biaya kirim.',
      authorityBasis: 'Proyek Strategis Nasional (PSN)',
      effectHint: 'Modal Ekon. +7 · Kepuasan +5 · Populer +4',
      approvalDelta: 5,
      popularitasDelta: 4,
      ecoDelta: 7,
      integritasDelta: 0,
      jaringanDelta: 3,
      ottRiskDelta: 1,
      costHint: 'APBN / KPBU',
    },
    {
      id: 'pres_bendungan_irigasi',
      title: 'Bendungan Nasional & Irigasi Lumbung Pangan',
      category: 'pembangunan',
      summary: 'Menuntaskan bendungan raksasa dan modernisasi irigasi nasional demi ketahanan pangan dan air baku.',
      authorityBasis: 'Program Ketahanan Pangan Nasional',
      effectHint: 'Kepuasan +6 · Modal Ekon. +5 · Populer +4',
      approvalDelta: 6,
      popularitasDelta: 4,
      ecoDelta: 5,
      integritasDelta: 1,
      jaringanDelta: 2,
      ottRiskDelta: 0,
      costHint: 'APBN',
    },
    {
      id: 'pres_sekolah_gratis',
      title: 'Wajib Belajar Gratis & Beasiswa Nasional',
      category: 'pendidikan',
      summary: 'Memperluas akses sekolah bebas biaya, renovasi sekolah daerah 3T, dan kuota beasiswa kuliah nasional.',
      authorityBasis: 'Prioritas Anggaran Pendidikan 20%',
      effectHint: 'Kepuasan +8 · Populer +6 · Integritas +3',
      approvalDelta: 8,
      popularitasDelta: 6,
      ecoDelta: 2,
      integritasDelta: 3,
      jaringanDelta: 1,
      ottRiskDelta: -1,
      costHint: 'APBN Pendidikan',
    },
    {
      id: 'pres_bansos_nasional',
      title: 'Program Makan Bergizi & Bansos Nasional',
      category: 'bansos',
      summary: 'Meningkatkan gizi pelajar, bantuan tunai keluarga rentan, dan subsidi pangan pokok seluruh provinsi.',
      authorityBasis: 'Perlindungan Sosial Nasional',
      effectHint: 'Kepuasan +8 · Populer +7 · Modal Ekon. +2',
      approvalDelta: 8,
      popularitasDelta: 7,
      ecoDelta: 2,
      integritasDelta: 1,
      jaringanDelta: 2,
      ottRiskDelta: 1,
      costHint: 'APBN Bansos',
    },
    {
      id: 'pres_hilirisasi',
      title: 'Hilirisasi Industri & Transisi Energi Bersih',
      category: 'pembangunan',
      summary: 'Membangun kawasan pengolahan mineral, pembangkit surya/panas bumi, dan internet cepat wilayah 3T.',
      authorityBasis: 'Strategi Transformasi Ekonomi',
      effectHint: 'Modal Ekon. +7 · Jaringan +3 · Kepuasan +4',
      approvalDelta: 4,
      popularitasDelta: 3,
      ecoDelta: 7,
      integritasDelta: 2,
      jaringanDelta: 3,
      ottRiskDelta: 0,
      costHint: 'APBN / Investasi',
    },
    {
      id: 'pres_perumahan',
      title: 'Perumahan Rakyat Bersubsidi & Kesehatan Nasional',
      category: 'bansos',
      summary: 'Percepatan hunian terjangkau bagi pekerja muda dan perluasan fasilitas kesehatan rujukan lintas pulau.',
      authorityBasis: 'Program Kesejahteraan Nasional',
      effectHint: 'Kepuasan +7 · Populer +5 · Modal Ekon. +3',
      approvalDelta: 7,
      popularitasDelta: 5,
      ecoDelta: 3,
      integritasDelta: 1,
      jaringanDelta: 1,
      ottRiskDelta: 0,
      costHint: 'APBN',
    },
  ],
};

/** 13 Komisi Resmi DPR RI Periode 2024–2029 */
export const DPR_RI_COMMISSIONS: CommissionDef[] = [
  { id: 'dpr_k1', code: 'Komisi I', name: 'Pertahanan, Luar Negeri & Informatika', scope: 'Pertahanan, diplomasi, komunikasi digital & intelijen', partners: 'Kemenlu, Kemenhan, Komdigi, TNI, BIN, BSSN' },
  { id: 'dpr_k2', code: 'Komisi II', name: 'Dalam Negeri, Pertanahan & Aparatur', scope: 'Pemerintahan daerah, pemilu, agraria & ASN', partners: 'Kemendagri, PANRB, ATR/BPN, KPU, Bawaslu, Otorita IKN' },
  { id: 'dpr_k3', code: 'Komisi III', name: 'Penegakan Hukum', scope: 'Peradilan, pemberantasan korupsi & kepolisian', partners: 'Kejaksaan Agung, Polri, KPK, MA, MK, KY, PPATK' },
  { id: 'dpr_k4', code: 'Komisi IV', name: 'Pertanian, Kehutanan & Kelautan', scope: 'Pangan, kehutanan, perikanan & logistik beras', partners: 'Kementan, Kemenhut, KKP, Bulog, Bapanas' },
  { id: 'dpr_k5', code: 'Komisi V', name: 'Infrastruktur & Perhubungan', scope: 'Jalan, bendungan, perumahan, transportasi & desa', partners: 'PU, PKP, Kemenhub, Kemendes, Transmigrasi, BMKG, Basarnas' },
  { id: 'dpr_k6', code: 'Komisi VI', name: 'Perdagangan, Persaingan Usaha & BUMN', scope: 'Perdagangan, perlindungan konsumen, koperasi & BUMN', partners: 'Kemendag, KemenBUMN, Kemenkop, KPPU, BPKN' },
  { id: 'dpr_k7', code: 'Komisi VII', name: 'Perindustrian, UMKM, Ekraf & Pariwisata', scope: 'Industri manufaktur, wisata, ekraf & penyiaran publik', partners: 'Kemenperin, Kemenpar, Ekraf, UMKM, TVRI, RRI' },
  { id: 'dpr_k8', code: 'Komisi VIII', name: 'Agama, Sosial & PPPA', scope: 'Urusan agama, haji, bansos, bencana & perlindungan anak', partners: 'Kemenag, Kemensos, PPPA, BNPB, Baznas, BPKH' },
  { id: 'dpr_k9', code: 'Komisi IX', name: 'Kesehatan, Ketenagakerjaan & Jaminan Sosial', scope: 'Layanan kesehatan, BPJS, buruh & gizi nasional', partners: 'Kemenkes, Kemnaker, BPJS, BPOM, Badan Gizi Nasional' },
  { id: 'dpr_k10', code: 'Komisi X', name: 'Pendidikan, Olahraga, Sains & Teknologi', scope: 'Sekolah, kampus, kebudayaan, riset & olahraga', partners: 'Kemendikdasmen, Dikti/Saintek, Kemenbud, Kemenpora, BRIN, BPS' },
  { id: 'dpr_k11', code: 'Komisi XI', name: 'Keuangan, Perencanaan & Jasa Keuangan', scope: 'APBN, pajak, moneter, perbankan & perencanaan nasional', partners: 'Kemenkeu, Bappenas, BI, OJK, BPK, LPS, BPKP' },
  { id: 'dpr_k12', code: 'Komisi XII', name: 'ESDM, Lingkungan Hidup & Investasi', scope: 'Energi, tambang, iklim, hilirisasi & penanaman modal', partners: 'ESDM, Lingkungan Hidup, Investasi/BKPM, SKK Migas' },
  { id: 'dpr_k13', code: 'Komisi XIII', name: 'Reformasi Regulasi & HAM', scope: 'Harmonisasi hukum, hak asasi manusia & imigrasi/lapas', partners: 'Kemenkum, KemenHAM, Setneg, Imipas, Komnas HAM, LPSK' },
];

/** 4 Komite Resmi DPD RI */
export const DPD_RI_COMMITTEES: CommissionDef[] = [
  { id: 'dpd_k1', code: 'Komite I', name: 'Otonomi Daerah, Desa & Pertanahan', scope: 'Hubungan pusat-daerah, pemekaran, perbatasan, agraria & desa', partners: 'Kemendagri, ATR/BPN, Kemendes, BNPP' },
  { id: 'dpd_k2', code: 'Komite II', name: 'SDA, Pertanian, PUPR & Energi', scope: 'Ketahanan pangan, perhubungan, energi, kehutanan & lingkungan', partners: 'Kementan, PU, Perumahan, Kemenhub, ESDM, KLHK' },
  { id: 'dpd_k3', code: 'Komite III', name: 'Pendidikan, Kesehatan & Sosial', scope: 'Pembangunan manusia, tenaga kerja, budaya, pariwisata & ekraf', partners: 'Kemendikdasmen, Kemenkes, Kemensos, Kemnaker, Kemenpar' },
  { id: 'dpd_k4', code: 'Komite IV', name: 'APBN, Perimbangan Keuangan & UMKM', scope: 'Dana transfer daerah, pajak, perbankan, koperasi & UMKM', partners: 'Kemenkeu, BPK, OJK, Kemenkop & UMKM' },
];

export const DPRD_KAB_COMMISSIONS: CommissionDef[] = [
  { id: 'dprdkab_a', code: 'Komisi A', name: 'Pemerintahan & Hukum', scope: 'Administrasi kependudukan, ketertiban umum & Perda', partners: 'Setda, Satpol PP, Disdukcapil, Inspektorat' },
  { id: 'dprdkab_b', code: 'Komisi B', name: 'Perekonomian & Keuangan', scope: 'PAD, pajak daerah, pasar rakyat, pertanian & UMKM', partners: 'Bapenda, Diskop UMKM, Dinas Pertanian' },
  { id: 'dprdkab_c', code: 'Komisi C', name: 'Pembangunan & Infrastruktur', scope: 'Jalan kabupaten/kota, jembatan, irigasi & drainase', partners: 'Dinas PUPR, Dishub, DLH' },
  { id: 'dprdkab_d', code: 'Komisi D', name: 'Kesejahteraan Rakyat', scope: 'SD/SMP, Puskesmas, bansos & ketenagakerjaan', partners: 'Disdik, Dinkes, Dinsos, Disnaker' },
];

export const DPRD_PROV_COMMISSIONS: CommissionDef[] = [
  { id: 'dprdprov_a', code: 'Komisi A', name: 'Pemerintahan & Aparatur', scope: 'Koordinasi kab/kota, aparatur & hukum provinsi', partners: 'Biro Hukum, BKD, Kesbangpol' },
  { id: 'dprdprov_b', code: 'Komisi B', name: 'Perekonomian & BUMD', scope: 'Perdagangan regional, pariwisata & pengawasan BUMD', partners: 'Disperindag, Dispar, Bank Daerah' },
  { id: 'dprdprov_c', code: 'Komisi C', name: 'Keuangan & Anggaran', scope: 'APBD provinsi, pajak kendaraan & aset daerah', partners: 'BPKAD, Bappeda, Bapenda' },
  { id: 'dprdprov_d', code: 'Komisi D', name: 'Pembangunan Regional', scope: 'Jalan provinsi, bendungan regional & perhubungan', partners: 'Dinas Bina Marga, Dishub Prov., ESDM' },
  { id: 'dprdprov_e', code: 'Komisi E', name: 'Kesra, SMA/SMK & RSUD', scope: 'Pendidikan menengah, RSUD provinsi & bansos regional', partners: 'Disdik Prov., Dinkes Prov., Dinsos Prov.' },
];

export const LEGISLATIVE_ACTIONS: Record<'dprd_kab' | 'dprd_prov' | 'dpr_ri' | 'dpd_ri', LegislativeActionDef[]> = {
  dprd_kab: [
    { id: 'kab_raperda', title: 'Ajukan Raperda Pelayanan Publik', summary: 'Mengusulkan peraturan daerah lokal sesuai bidang komisi Anda.', effectHint: 'Kepuasan +4 · Integritas +3 · Jaringan +2', approvalDelta: 4, popularitasDelta: 3, jaringanDelta: 2, integritasDelta: 3, ecoDelta: 1 },
    { id: 'kab_apbd', title: 'Awasi & Kawal APBD Kab/Kota', summary: 'Memastikan alokasi jalan, SD/SMP, dan bansos lokal tepat sasaran tanpa kebocoran.', effectHint: 'Integritas +4 · Kepuasan +3 · Modal Ekon. +1', approvalDelta: 3, popularitasDelta: 2, jaringanDelta: 1, integritasDelta: 4, ecoDelta: 1 },
    { id: 'kab_reses', title: 'Reses & Serap Aspirasi Warga', summary: 'Turun langsung mendengar keluhan warga di kecamatan untuk diperjuangkan dalam musrenbang.', effectHint: 'Populer +5 · Kepuasan +4 · Jaringan +2', approvalDelta: 4, popularitasDelta: 5, jaringanDelta: 2, integritasDelta: 1, ecoDelta: 0 },
  ],
  dprd_prov: [
    { id: 'prov_perda', title: 'Bahas Raperda Strategis Provinsi', summary: 'Menyusun regulasi lintas kabupaten/kota di sektor infrastruktur, ekonomi, atau pendidikan menengah.', effectHint: 'Kepuasan +4 · Integritas +3 · Jaringan +3', approvalDelta: 4, popularitasDelta: 3, jaringanDelta: 3, integritasDelta: 3, ecoDelta: 2 },
    { id: 'prov_banggar', title: 'Rapat Banggar APBD Provinsi', summary: 'Mengawal anggaran jalan provinsi, RSUD, dan SMA/SMK gratis agar merata antar daerah.', effectHint: 'Integritas +4 · Kepuasan +4 · Modal Ekon. +2', approvalDelta: 4, popularitasDelta: 3, jaringanDelta: 2, integritasDelta: 4, ecoDelta: 2 },
    { id: 'prov_reses', title: 'Reses Lintas Kabupaten/Kota', summary: 'Menjaring aspirasi masyarakat dan mengecek kualitas layanan sekolah menengah & jalan provinsi.', effectHint: 'Populer +5 · Kepuasan +4 · Jaringan +3', approvalDelta: 4, popularitasDelta: 5, jaringanDelta: 3, integritasDelta: 1, ecoDelta: 0 },
  ],
  dpr_ri: [
    { id: 'dpr_raker', title: 'Rapat Kerja bersama Mitra Kementerian', summary: 'Mengevaluasi kinerja, realisasi anggaran, dan program strategis kementerian mitra komisi Anda.', effectHint: 'Integritas +4 · Kepuasan +4 · Jaringan +3', approvalDelta: 4, popularitasDelta: 3, jaringanDelta: 3, integritasDelta: 4, ecoDelta: 2 },
    { id: 'dpr_ruu', title: 'Pembahasan RUU & Panja Legislasi', summary: 'Menyusun rancangan undang-undang nasional yang berdampak langsung pada rakyat dan pelaku usaha.', effectHint: 'Kepuasan +5 · Modal Ekon. +3 · Integritas +3', approvalDelta: 5, popularitasDelta: 4, jaringanDelta: 2, integritasDelta: 3, ecoDelta: 3 },
    { id: 'dpr_dapil', title: 'Kunjungan Kerja & Aspirasi Dapil', summary: 'Memperjuangkan proyek jalan, sekolah, dan bantuan sosial dari pusat ke daerah pemilihan Anda.', effectHint: 'Populer +6 · Kepuasan +5 · Jaringan +3', approvalDelta: 5, popularitasDelta: 6, jaringanDelta: 3, integritasDelta: 1, ecoDelta: 1 },
  ],
  dpd_ri: [
    { id: 'dpd_transfer', title: 'Perjuangkan Dana Transfer Daerah (DAK/DBH)', summary: 'Mendorong pembagian anggaran pusat-daerah yang lebih adil untuk provinsi Anda.', effectHint: 'Kepuasan +5 · Modal Ekon. +3 · Populer +4', approvalDelta: 5, popularitasDelta: 4, jaringanDelta: 3, integritasDelta: 2, ecoDelta: 3 },
    { id: 'dpd_otonomi', title: 'Pengawasan Otonomi & Pemekaran Daerah', summary: 'Meninjau pelaksanaan pembangunan desa, perbatasan, serta tata kelola layanan di daerah.', effectHint: 'Integritas +4 · Kepuasan +4 · Jaringan +2', approvalDelta: 4, popularitasDelta: 3, jaringanDelta: 2, integritasDelta: 4, ecoDelta: 1 },
    { id: 'dpd_apbn', title: 'Sampaikan Pertimbangan RUU APBN', summary: 'Memberi catatan resmi kepentingan provinsi atas rancangan APBN dan proyek nasional.', effectHint: 'Integritas +3 · Jaringan +4 · Kepuasan +3', approvalDelta: 3, popularitasDelta: 3, jaringanDelta: 4, integritasDelta: 3, ecoDelta: 2 },
  ],
};

/** Forum KTT Internasional yang diikuti Indonesia (eksklusif Presiden) */
export const INTERNATIONAL_SUMMITS: InternationalSummitDef[] = [
  {
    id: 'g20',
    name: 'KTT G20',
    shortName: 'G20',
    statusNote: 'Anggota penuh (satu-satunya di ASEAN)',
    focus: 'Ekonomi global, transisi energi & stabilitas keuangan',
    summary: 'Memimpin diplomasi ekonomi bersama 19 negara utama dunia dan Uni Eropa melalui Sherpa Track & Finance Track.',
    effectHint: 'Modal Ekon. +5 · Jaringan +5 · Hub. G20 +8',
    approvalDelta: 4,
    popularitasDelta: 4,
    ecoDelta: 5,
    jaringanDelta: 5,
    boostedCountries: ['usa', 'china', 'japan', 'eu', 'australia', 'brazil', 'india', 'korea'],
    relationBoost: 8,
    agendas: [
      {
        id: 'g20_etwg',
        track: 'sherpa',
        trackLabel: 'Sherpa Track',
        title: 'Transisi Energi Bersih & JETP',
        summary: 'Mendorong pembiayaan transisi energi terbarukan, efisiensi listrik, dan percepatan dekarbonisasi industri.',
        declarationPoint: 'Komitmen pendanaan bersama transisi energi bersih dan teknologi ramah iklim bagi negara berkembang.',
        effectHint: 'Modal Ekon. +6 · Jaringan +5 · Hub. AS/UE/JP +10',
        approvalDelta: 4,
        popularitasDelta: 3,
        ecoDelta: 6,
        jaringanDelta: 5,
        integritasDelta: 2,
        boostedCountries: ['usa', 'eu', 'japan', 'australia', 'korea'],
        relationBoost: 10,
      },
      {
        id: 'g20_food',
        track: 'sherpa',
        trackLabel: 'Sherpa Track',
        title: 'Ketahanan Pangan & Rantai Pasok',
        summary: 'Mengatasi gejolak harga pangan global melalui kerja sama pupuk, logistik maritim, dan pertanian berkelanjutan.',
        declarationPoint: 'Pembentukan koridor stabilisasi pasokan pangan dan berbagi teknologi pertanian adaptif iklim.',
        effectHint: 'Kepuasan +5 · Modal Ekon. +4 · Hub. BR/IN/CN/AU +10',
        approvalDelta: 5,
        popularitasDelta: 4,
        ecoDelta: 4,
        jaringanDelta: 4,
        integritasDelta: 1,
        boostedCountries: ['brazil', 'india', 'china', 'australia'],
        relationBoost: 10,
      },
      {
        id: 'g20_digital',
        track: 'sherpa',
        trackLabel: 'Sherpa Track',
        title: 'Ekonomi Digital & Keamanan Siber',
        summary: 'Menyelaraskan tata kelola arus data tepercaya, konektivitas inklusif, dan perlindungan infrastruktur siber.',
        declarationPoint: 'Kerangka kerja sama ekonomi digital lintas batas dan peningkatan talenta digital negara anggota.',
        effectHint: 'Modal Ekon. +6 · Populer +4 · Hub. KR/SG/JP/US +9',
        approvalDelta: 3,
        popularitasDelta: 4,
        ecoDelta: 6,
        jaringanDelta: 5,
        integritasDelta: 1,
        boostedCountries: ['korea', 'japan', 'usa', 'china', 'india'],
        relationBoost: 9,
      },
      {
        id: 'g20_health',
        track: 'sherpa',
        trackLabel: 'Sherpa Track',
        title: 'Arsitektur Kesehatan Global',
        summary: 'Memperkuat kesiapsiagaan pandemi melalui Pandemic Fund, riset vaksin bersama, dan rantai pasok farmasi.',
        declarationPoint: 'Penguatan dana tanggap darurat kesehatan global serta transfer teknologi manufaktur obat di Selatan Global.',
        effectHint: 'Kepuasan +6 · Integritas +3 · Hub. IN/EU/US +9',
        approvalDelta: 6,
        popularitasDelta: 4,
        ecoDelta: 2,
        jaringanDelta: 4,
        integritasDelta: 3,
        boostedCountries: ['india', 'eu', 'usa', 'japan', 'australia'],
        relationBoost: 9,
      },
      {
        id: 'g20_anticorr',
        track: 'sherpa',
        trackLabel: 'Sherpa Track',
        title: 'Pemberantasan Korupsi & Aset',
        summary: 'Mempercepat ekstradisi pelaku korupsi lintas negara dan pemulihan aset hasil kejahatan keuangan.',
        declarationPoint: 'Protokol transparansi kepemilikan manfaat dan kerja sama pelacakan aset lintas yurisdiksi.',
        effectHint: 'Integritas +5 · Kepuasan +5 · Hub. G20 +7',
        approvalDelta: 5,
        popularitasDelta: 4,
        ecoDelta: 2,
        jaringanDelta: 4,
        integritasDelta: 5,
        boostedCountries: ['usa', 'eu', 'australia', 'japan', 'korea'],
        relationBoost: 7,
      },
      {
        id: 'g20_ifa',
        track: 'finance',
        trackLabel: 'Finance Track',
        title: 'Reformasi Keuangan & Utang Global',
        summary: 'Mendorong reformasi kuota lembaga multilateral dan restrukturisasi utang yang adil bagi negara berkembang.',
        declarationPoint: 'Kesepakatan perluasan jaring pengaman keuangan internasional dan tata kelola perbankan pembangunan yang inklusif.',
        effectHint: 'Modal Ekon. +6 · Jaringan +6 · Hub. BRICS/G20 +9',
        approvalDelta: 3,
        popularitasDelta: 3,
        ecoDelta: 6,
        jaringanDelta: 6,
        integritasDelta: 2,
        boostedCountries: ['china', 'india', 'brazil', 'usa', 'eu'],
        relationBoost: 9,
      },
      {
        id: 'g20_sfwg',
        track: 'finance',
        trackLabel: 'Finance Track',
        title: 'Pembiayaan Berkelanjutan & Pajak',
        summary: 'Menjalankan peta jalan pembiayaan hijau, kredit UMKM digital, dan kesepakatan pajak korporasi global.',
        declarationPoint: 'Harmonisasi standar pembiayaan transisi hijau dan keadilan pajak bagi perusahaan ekonomi digital lintas negara.',
        effectHint: 'Modal Ekon. +7 · Integritas +3 · Hub. EU/JP/US +9',
        approvalDelta: 4,
        popularitasDelta: 2,
        ecoDelta: 7,
        jaringanDelta: 5,
        integritasDelta: 3,
        boostedCountries: ['eu', 'japan', 'usa', 'korea', 'australia'],
        relationBoost: 9,
      },
      {
        id: 'g20_inclusion',
        track: 'finance',
        trackLabel: 'Finance Track',
        title: 'Inklusi Keuangan & UMKM Digital',
        summary: 'Memperluas akses pembayaran lintas negara dan pembiayaan murah bagi UMKM di negara berkembang.',
        declarationPoint: 'Pengembangan sistem pembayaran cepat antarnegara dan skema pembiayaan campuran untuk sektor kecil.',
        effectHint: 'Kepuasan +5 · Modal Ekon. +5 · Hub. G20 +8',
        approvalDelta: 5,
        popularitasDelta: 4,
        ecoDelta: 5,
        jaringanDelta: 4,
        integritasDelta: 1,
        boostedCountries: ['india', 'brazil', 'japan', 'korea', 'china'],
        relationBoost: 8,
      },
    ],
  },
  {
    id: 'asean',
    name: 'KTT ASEAN',
    shortName: 'ASEAN',
    statusNote: 'Negara pendiri (1967)',
    focus: 'Stabilitas kawasan, perdagangan & konektivitas Asia Tenggara',
    summary: 'Memperkuat sentralitas Indonesia di Asia Tenggara, memperluas pasar bebas regional, dan menjaga perdamaian kawasan.',
    effectHint: 'Kepuasan +4 · Jaringan +5 · Hub. ASEAN +12',
    approvalDelta: 4,
    popularitasDelta: 3,
    ecoDelta: 3,
    jaringanDelta: 5,
    boostedCountries: ['malaysia', 'singapore'],
    relationBoost: 12,
    agendas: [
      {
        id: 'asean_trade',
        track: 'umum',
        trackLabel: 'Ekonomi Kawasan',
        title: 'Pembayaran Digital & Perdagangan Bebas',
        summary: 'Menghubungkan sistem QR lintas negara dan memangkas hambatan ekspor-impor di Asia Tenggara.',
        declarationPoint: 'Integrasi pembayaran regional dan kemudahan arus barang UMKM lintas batas ASEAN.',
        effectHint: 'Modal Ekon. +5 · Jaringan +5 · Hub. MY/SG +12',
        approvalDelta: 3,
        popularitasDelta: 3,
        ecoDelta: 5,
        jaringanDelta: 5,
        integritasDelta: 1,
        boostedCountries: ['malaysia', 'singapore'],
        relationBoost: 12,
      },
      {
        id: 'asean_migrant',
        track: 'umum',
        trackLabel: 'Sosial & Perlindungan',
        title: 'Perlindungan Pekerja Migran & Batas',
        summary: 'Memperkuat jaminan hukum pekerja migran Indonesia dan koordinasi pengawasan perbatasan maritim.',
        declarationPoint: 'Peningkatan mekanisme perlindungan bersama bagi pekerja migran serta patroli kawasan.',
        effectHint: 'Kepuasan +6 · Populer +5 · Hub. MY/SG +10',
        approvalDelta: 6,
        popularitasDelta: 5,
        ecoDelta: 1,
        jaringanDelta: 4,
        integritasDelta: 2,
        boostedCountries: ['malaysia', 'singapore'],
        relationBoost: 10,
      },
      {
        id: 'asean_peace',
        track: 'umum',
        trackLabel: 'Stabilitas Kawasan',
        title: 'Sentralitas & Perdamaian Maritim',
        summary: 'Menegaskan Asia Tenggara sebagai kawasan damai, bebas nuklir, dan tidak terjebak rivalitas blok.',
        declarationPoint: 'Penguatan dialog maritim dan komitmen penyelesaian damai sengketa kawasan.',
        effectHint: 'Kepuasan +5 · Integritas +3 · Hub. MY/SG/AU +9',
        approvalDelta: 5,
        popularitasDelta: 4,
        ecoDelta: 2,
        jaringanDelta: 5,
        integritasDelta: 3,
        boostedCountries: ['malaysia', 'singapore', 'australia'],
        relationBoost: 9,
      },
    ],
  },
  {
    id: 'pbb',
    name: 'Sidang Umum PBB',
    shortName: 'PBB',
    statusNote: 'Anggota penuh & Pasukan Garuda',
    focus: 'Perdamaian dunia, hukum internasional & kemanusiaan',
    summary: 'Menyampaikan pidato kenegaraan Indonesia di markas PBB mengenai politik bebas aktif, perdamaian, dan bantuan kemanusiaan.',
    effectHint: 'Kepuasan +5 · Populer +5 · Integritas +3 · Global +6',
    approvalDelta: 5,
    popularitasDelta: 5,
    ecoDelta: 2,
    jaringanDelta: 5,
    boostedCountries: ['usa', 'eu', 'saudi', 'japan', 'china'],
    relationBoost: 6,
    agendas: [
      {
        id: 'pbb_peace',
        track: 'umum',
        trackLabel: 'Perdamaian',
        title: 'Diplomasi Perdamaian & Pasukan Garuda',
        summary: 'Menawarkan peran mediasi netral Indonesia serta menambah kontingen penjaga perdamaian PBB.',
        declarationPoint: 'Resolusi dukungan gencatan senjata, perlindungan warga sipil, dan diplomasi kemanusiaan.',
        effectHint: 'Kepuasan +6 · Populer +6 · Integritas +4',
        approvalDelta: 6,
        popularitasDelta: 6,
        ecoDelta: 1,
        jaringanDelta: 5,
        integritasDelta: 4,
        boostedCountries: ['usa', 'eu', 'saudi', 'china'],
        relationBoost: 7,
      },
      {
        id: 'pbb_climate',
        track: 'umum',
        trackLabel: 'Iklim & SDG',
        title: 'Pendanaan Iklim & Hutan Tropis',
        summary: 'Menegaskan komitmen penurunan emisi serta menagih dukungan finansial global bagi pelestarian hutan tropis.',
        declarationPoint: 'Skema kompensasi pelestarian hutan dan percepatan target pembangunan berkelanjutan (SDGs).',
        effectHint: 'Integritas +4 · Modal Ekon. +4 · Hub. EU/JP/BR +8',
        approvalDelta: 4,
        popularitasDelta: 4,
        ecoDelta: 4,
        jaringanDelta: 5,
        integritasDelta: 4,
        boostedCountries: ['eu', 'japan', 'brazil', 'australia'],
        relationBoost: 8,
      },
      {
        id: 'pbb_reform',
        track: 'umum',
        trackLabel: 'Reformasi Global',
        title: 'Reformasi Dewan Keamanan PBB',
        summary: 'Menyuarakan representasi negara berkembang agar sistem multilateral lebih adil dan efektif.',
        declarationPoint: 'Dorongan bersama reformasi tata kelola PBB yang inklusif bagi kawasan Asia-Pasifik dan Afrika.',
        effectHint: 'Populer +5 · Jaringan +6 · Hub. IN/BR/CN +8',
        approvalDelta: 5,
        popularitasDelta: 5,
        ecoDelta: 2,
        jaringanDelta: 6,
        integritasDelta: 2,
        boostedCountries: ['india', 'brazil', 'china', 'saudi'],
        relationBoost: 8,
      },
    ],
  },
  {
    id: 'apec',
    name: 'KTT APEC',
    shortName: 'APEC',
    statusNote: 'Anggota aktif sejak 1989',
    focus: 'Perdagangan bebas & rantai pasok lingkar Pasifik',
    summary: 'Membuka akses ekspor, investasi teknologi, dan kerja sama UMKM di kawasan Asia-Pasifik.',
    effectHint: 'Modal Ekon. +5 · Jaringan +4 · Hub. Pasifik +9',
    approvalDelta: 3,
    popularitasDelta: 3,
    ecoDelta: 5,
    jaringanDelta: 4,
    boostedCountries: ['japan', 'korea', 'australia', 'usa', 'singapore', 'china'],
    relationBoost: 9,
    agendas: [
      {
        id: 'apec_supply',
        track: 'umum',
        trackLabel: 'Rantai Pasok',
        title: 'Hilirisasi Mineral & Industri EV',
        summary: 'Menarik investasi pabrik baterai dan pengolahan mineral bernilai tambah di Indonesia.',
        declarationPoint: 'Kemitraan rantai pasok baterai dan manufaktur teknologi bersih lingkar Pasifik.',
        effectHint: 'Modal Ekon. +7 · Jaringan +4 · Hub. KR/JP/CN/AU +10',
        approvalDelta: 4,
        popularitasDelta: 3,
        ecoDelta: 7,
        jaringanDelta: 4,
        integritasDelta: 1,
        boostedCountries: ['korea', 'japan', 'china', 'australia'],
        relationBoost: 10,
      },
      {
        id: 'apec_umkm',
        track: 'umum',
        trackLabel: 'Perdagangan Inklusif',
        title: 'Akses Ekspor UMKM & Pariwisata',
        summary: 'Memangkas regulasi bea bagi produk kreatif serta memperkuat rute penerbangan wisata.',
        declarationPoint: 'Fasilitasi ekspor digital bagi pelaku UMKM dan pemulihan konektivitas pariwisata.',
        effectHint: 'Kepuasan +5 · Modal Ekon. +4 · Hub. SG/AU/JP +9',
        approvalDelta: 5,
        popularitasDelta: 4,
        ecoDelta: 4,
        jaringanDelta: 4,
        integritasDelta: 1,
        boostedCountries: ['singapore', 'australia', 'japan', 'usa'],
        relationBoost: 9,
      },
    ],
  },
  {
    id: 'brics',
    name: 'KTT BRICS',
    shortName: 'BRICS',
    statusNote: 'Anggota penuh sejak Januari 2025',
    focus: 'Ekonomi negara berkembang, pangan & kerja sama Selatan Global',
    summary: 'Memperluas kemitraan ekonomi baru melalui pembiayaan pembangunan dan perdagangan komoditas.',
    effectHint: 'Modal Ekon. +4 · Jaringan +4 · Hub. BRICS +12',
    approvalDelta: 3,
    popularitasDelta: 3,
    ecoDelta: 4,
    jaringanDelta: 4,
    boostedCountries: ['china', 'brazil', 'india'],
    relationBoost: 12,
    agendas: [
      {
        id: 'brics_ndb',
        track: 'umum',
        trackLabel: 'Pembiayaan',
        title: 'Akses Pembiayaan Infrastruktur NDB',
        summary: 'Membuka skema pinjaman lunak berdenominasi mata uang lokal untuk proyek pelabuhan dan irigasi.',
        declarationPoint: 'Dukungan pembiayaan infrastruktur jangka panjang melalui bank pembangunan Selatan Global.',
        effectHint: 'Modal Ekon. +6 · Jaringan +5 · Hub. CN/IN/BR +12',
        approvalDelta: 3,
        popularitasDelta: 3,
        ecoDelta: 6,
        jaringanDelta: 5,
        integritasDelta: 1,
        boostedCountries: ['china', 'india', 'brazil'],
        relationBoost: 12,
      },
      {
        id: 'brics_food',
        track: 'umum',
        trackLabel: 'Komoditas & Pangan',
        title: 'Kerja Sama Pangan, Biofuel & Farmasi',
        summary: 'Menggabungkan kekuatan produksi bahan pangan, energi nabati, dan bahan baku obat negara berkembang.',
        declarationPoint: 'Perjanjian pertukaran teknologi bioenergi dan pasokan komoditas strategis saling menguntungkan.',
        effectHint: 'Kepuasan +5 · Modal Ekon. +4 · Hub. BR/IN/CN +11',
        approvalDelta: 5,
        popularitasDelta: 3,
        ecoDelta: 4,
        jaringanDelta: 4,
        integritasDelta: 1,
        boostedCountries: ['brazil', 'india', 'china'],
        relationBoost: 11,
      },
    ],
  },
  {
    id: 'oki',
    name: 'KTT OKI',
    shortName: 'OKI',
    statusNote: 'Negara pendiri (1969)',
    focus: 'Solidaritas kemanusiaan, haji & ekonomi syariah',
    summary: 'Memperkuat kerja sama pendidikan, kemanusiaan, moderasi beragama, serta layanan jamaah haji dan ekonomi syariah.',
    effectHint: 'Kepuasan +4 · Populer +4 · Hub. Mitra +14',
    approvalDelta: 4,
    popularitasDelta: 4,
    ecoDelta: 2,
    jaringanDelta: 3,
    boostedCountries: ['saudi', 'malaysia'],
    relationBoost: 14,
    agendas: [
      {
        id: 'oki_hajj',
        track: 'umum',
        trackLabel: 'Layanan & Diplomasi',
        title: 'Peningkatan Kuota & Layanan Haji',
        summary: 'Menegosiasikan tambahan kuota, fasilitas kesehatan, serta kemudahan imigrasi bagi jamaah Indonesia.',
        declarationPoint: 'Kesepakatan peningkatan kualitas akomodasi dan percepatan layanan jamaah haji.',
        effectHint: 'Kepuasan +6 · Populer +6 · Hub. SA +15',
        approvalDelta: 6,
        popularitasDelta: 6,
        ecoDelta: 1,
        jaringanDelta: 3,
        integritasDelta: 1,
        boostedCountries: ['saudi'],
        relationBoost: 15,
      },
      {
        id: 'oki_halal',
        track: 'umum',
        trackLabel: 'Ekonomi Syariah',
        title: 'Industri Halal & Beasiswa Riset',
        summary: 'Mendorong pengakuan sertifikasi halal timbal balik serta pertukaran pelajar antarnegara anggota.',
        declarationPoint: 'Perluasan ekspor produk halal Indonesia dan program beasiswa perguruan tinggi bersama.',
        effectHint: 'Modal Ekon. +4 · Jaringan +4 · Hub. SA/MY +13',
        approvalDelta: 4,
        popularitasDelta: 3,
        ecoDelta: 4,
        jaringanDelta: 4,
        integritasDelta: 2,
        boostedCountries: ['saudi', 'malaysia'],
        relationBoost: 13,
      },
    ],
  },
];

export const BILATERAL_COUNTRIES: BilateralCountryDef[] = [
  { id: 'malaysia', name: 'Malaysia', region: 'ASEAN', flagCode: 'MY', baseRelation: 72, focus: 'Perbatasan, pekerja migran & kelapa sawit' },
  { id: 'singapore', name: 'Singapura', region: 'ASEAN', flagCode: 'SG', baseRelation: 78, focus: 'Investasi keuangan, digital & konektivitas' },
  { id: 'japan', name: 'Jepang', region: 'Asia Timur', flagCode: 'JP', baseRelation: 80, focus: 'Infrastruktur, manufaktur & transisi energi' },
  { id: 'china', name: 'Tiongkok', region: 'Asia Timur', flagCode: 'CN', baseRelation: 70, focus: 'Perdagangan, hilirisasi & kereta cepat' },
  { id: 'korea', name: 'Korea Selatan', region: 'Asia Timur', flagCode: 'KR', baseRelation: 74, focus: 'Industri baterai EV, budaya & pertahanan' },
  { id: 'usa', name: 'Amerika Serikat', region: 'Amerika', flagCode: 'US', baseRelation: 72, focus: 'Perdagangan, keamanan kawasan & teknologi' },
  { id: 'australia', name: 'Australia', region: 'Pasifik', flagCode: 'AU', baseRelation: 69, focus: 'Keamanan maritim, pendidikan & peternakan' },
  { id: 'saudi', name: 'Arab Saudi', region: 'Timur Tengah', flagCode: 'SA', baseRelation: 76, focus: 'Kuota haji, energi & investasi Timur Tengah' },
  { id: 'eu', name: 'Uni Eropa', region: 'Eropa', flagCode: 'EU', baseRelation: 66, focus: 'Ekspor berkelanjutan & energi terbarukan' },
  { id: 'india', name: 'India', region: 'Asia Selatan', flagCode: 'IN', baseRelation: 71, focus: 'Farmasi, pangan & kerja sama BRICS' },
  { id: 'brazil', name: 'Brasil', region: 'Amerika', flagCode: 'BR', baseRelation: 65, focus: 'Ketahanan pangan, biofuel & forum BRICS' },
];

export const BILATERAL_ACTIONS: BilateralActionDef[] = [
  {
    id: 'kunjungan',
    title: 'Kunjungan Kenegaraan',
    summary: 'Mempererat persahabatan langsung antara kepala negara.',
    effectHint: 'Hubungan +10 · Populer +2 · Jaringan +2',
    relationDelta: 10,
    approvalDelta: 2,
    ecoDelta: 1,
    jaringanDelta: 2,
    popularitasDelta: 2,
  },
  {
    id: 'dagang',
    title: 'Perjanjian Dagang & Investasi',
    summary: 'Membuka keran ekspor produk unggulan dan investasi pabrik baru.',
    effectHint: 'Hubungan +7 · Modal Ekon. +4 · Kepuasan +2',
    relationDelta: 7,
    approvalDelta: 2,
    ecoDelta: 4,
    jaringanDelta: 2,
    popularitasDelta: 1,
  },
  {
    id: 'pendidikan',
    title: 'Kerja Sama Riset & Beasiswa',
    summary: 'Pertukaran pelajar, riset universitas, dan alih teknologi industri.',
    effectHint: 'Hubungan +8 · Kepuasan +2 · Jaringan +3',
    relationDelta: 8,
    approvalDelta: 2,
    ecoDelta: 2,
    jaringanDelta: 3,
    popularitasDelta: 2,
  },
  {
    id: 'kemanusiaan',
    title: 'Dialog Damai & Bantuan Kemanusiaan',
    summary: 'Memperkokoh citra bebas aktif Indonesia di mata masyarakat internasional.',
    effectHint: 'Hubungan +9 · Kepuasan +3 · Populer +3',
    relationDelta: 9,
    approvalDelta: 3,
    ecoDelta: 0,
    jaringanDelta: 2,
    popularitasDelta: 3,
  },
];
