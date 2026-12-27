import { CabinetPresetId, Gender } from '../types/game';

export interface PresidentRecord {
  order: number;
  name: string;
  term: string;
  vicePresident: string;
  era: string;
  note: string;
  current?: boolean;
}

export type CabinetGroup = 'menko' | 'strategis' | 'ekonomi_sosial' | 'lembaga';

export interface CabinetMember {
  id: string;
  role: string;
  name: string;
  gender: Gender;
  group: CabinetGroup;
  partyOrBg: string;
  partyId?: string;
  note?: string;
  mergedFrom?: string;
  isTechnocrat?: boolean;
  isPlayer?: boolean;
}

export interface ReshuffleRecord {
  date: string;
  title: string;
  changes: string[];
}

export interface PartyLeaderInfo {
  chairman: string;
  gender: Gender;
  alignment: 'Koalisi Pemerintah' | 'Penyeimbang / Oposisi' | 'Non-Parlemen / Dinamis';
}

export interface RealRivalTemplate {
  id: string;
  name: string;
  gender: Gender;
  partyId: string;
  roleTitle: string;
  camp: 'Koalisi' | 'Penyeimbang' | 'Independen';
  suitColor: string;
  baseElectability: number;
}

export interface PresidentialContenderTemplate {
  id: string;
  name: string;
  gender: Gender;
  partyId: string;
  birthYear: number;
  role: string;
  specialty?: CabinetGroup;
  isTechnocrat?: boolean;
  initialTerms?: number;
}

export interface MinistryMergeRecommendation {
  id: string;
  title: string;
  sectorHint: string;
  mergedSlot: {
    id: string;
    role: string;
    group: CabinetGroup;
    mergedFrom: string;
  };
  splitSlots: Array<{
    id: string;
    role: string;
    group: CabinetGroup;
  }>;
  savedSeats: number;
  recommended: boolean;
  recommendationLabel: string;
  rationale: string;
  defaultMerged: Record<CabinetPresetId, boolean>;
}

export interface CabinetSizePreset {
  id: CabinetPresetId;
  name: string;
  subtitle: string;
  summary: string;
  badge: string;
  includeExtraMenko: boolean;
  budgetLevel: 'Hemat' | 'Seimbang' | 'Tinggi';
  recommended?: boolean;
}

export const DEFAULT_INDONESIA_CABINET_NAME = 'Kabinet Nusantara Bersatu';

export const CABINET_SIZE_PRESETS: CabinetSizePreset[] = [
  {
    id: 'ramping',
    name: 'Ramping & Efisien',
    subtitle: '4 Menko + sektor prioritas digabung',
    summary:
      'Menggabungkan sektor yang saling bersinggungan seperti PUPR, KLHK, Dikbudristek, dan Parekraf agar koordinasi cepat dan biaya birokrasi hemat.',
    badge: 'Rekomendasi',
    includeExtraMenko: false,
    budgetLevel: 'Hemat',
    recommended: true,
  },
  {
    id: 'standar',
    name: 'Standar / Seimbang',
    subtitle: '4 Menko + keseimbangan teknis & koalisi',
    summary:
      'Menjaga tradisi 4 Kemenko dengan kombinasi sebagian kementerian digabung dan beberapa pos ekonomi-hukum dipisah sesuai beban kerja.',
    badge: 'Seimbang',
    includeExtraMenko: false,
    budgetLevel: 'Seimbang',
  },
  {
    id: 'besar',
    name: 'Kabinet Besar / Spesialis',
    subtitle: '7 Menko + mayoritas kementerian dipisah',
    summary:
      'Setiap sektor penting memiliki menteri khusus dan ruang koalisi lebih luas, tetapi memerlukan koordinasi ketat serta anggaran kementerian lebih tinggi.',
    badge: 'Spesialis',
    includeExtraMenko: true,
    budgetLevel: 'Tinggi',
  },
];

export const MINISTRY_MERGE_RECOMMENDATIONS: MinistryMergeRecommendation[] = [
  {
    id: 'pupr',
    title: 'Pekerjaan Umum & Perumahan Rakyat (PUPR)',
    sectorHint: 'Infrastruktur & hunian',
    mergedSlot: {
      id: 'kemen_pupr',
      role: 'Menteri Pekerjaan Umum & Perumahan Rakyat',
      group: 'ekonomi_sosial',
      mergedFrom: 'Gabungan PU + Perumahan',
    },
    splitSlots: [
      { id: 'kemen_pu', role: 'Menteri Pekerjaan Umum', group: 'ekonomi_sosial' },
      { id: 'kemen_pkp', role: 'Menteri Perumahan & Kawasan Permukiman', group: 'ekonomi_sosial' },
    ],
    savedSeats: 1,
    recommended: true,
    recommendationLabel: 'Sangat Direkomendasikan Digabung',
    rationale: 'Pembangunan jalan, air bersih, sanitasi, dan perumahan rakyat berjalan dalam satu peta tata ruang.',
    defaultMerged: { ramping: true, standar: true, besar: false },
  },
  {
    id: 'dikbudristek',
    title: 'Pendidikan, Kebudayaan & Riset/Dikti',
    sectorHint: 'Pendidikan & inovasi',
    mergedSlot: {
      id: 'kemendikbudristek',
      role: 'Menteri Pendidikan, Kebudayaan, Riset & Teknologi',
      group: 'ekonomi_sosial',
      mergedFrom: 'Gabungan Dikdasmen + Dikti/Riset + Kebudayaan',
    },
    splitSlots: [
      { id: 'mendikdasmen', role: 'Menteri Pendidikan Dasar & Menengah', group: 'ekonomi_sosial' },
      { id: 'mendiktisaintek', role: 'Menteri Pendidikan Tinggi, Sains & Teknologi', group: 'ekonomi_sosial' },
      { id: 'menbud', role: 'Menteri Kebudayaan', group: 'ekonomi_sosial' },
    ],
    savedSeats: 2,
    recommended: true,
    recommendationLabel: 'Direkomendasikan Digabung',
    rationale: 'Menjaga kesinambungan kurikulum dari sekolah dasar hingga perguruan tinggi dan anggaran riset kampus.',
    defaultMerged: { ramping: true, standar: false, besar: false },
  },
  {
    id: 'klhk',
    title: 'Lingkungan Hidup & Kehutanan (KLHK)',
    sectorHint: 'Ekologi & kehutanan',
    mergedSlot: {
      id: 'menlhk',
      role: 'Menteri Lingkungan Hidup & Kehutanan',
      group: 'ekonomi_sosial',
      mergedFrom: 'Gabungan Lingkungan Hidup + Kehutanan',
    },
    splitSlots: [
      { id: 'menlh', role: 'Menteri Lingkungan Hidup', group: 'ekonomi_sosial' },
      { id: 'menhut', role: 'Menteri Kehutanan', group: 'ekonomi_sosial' },
    ],
    savedSeats: 1,
    recommended: true,
    recommendationLabel: 'Sangat Direkomendasikan Digabung',
    rationale: 'Perizinan hutan lindung, restorasi lahan, dan pengendalian emisi jauh lebih sinkron di satu kementerian.',
    defaultMerged: { ramping: true, standar: true, besar: false },
  },
  {
    id: 'parekraf',
    title: 'Pariwisata & Ekonomi Kreatif (Parekraf)',
    sectorHint: 'Destinasi & industri kreatif',
    mergedSlot: {
      id: 'menparekraf',
      role: 'Menteri Pariwisata & Ekonomi Kreatif',
      group: 'ekonomi_sosial',
      mergedFrom: 'Gabungan Pariwisata + Ekonomi Kreatif',
    },
    splitSlots: [
      { id: 'menpar', role: 'Menteri Pariwisata', group: 'ekonomi_sosial' },
      { id: 'menekraf', role: 'Menteri Ekonomi Kreatif', group: 'ekonomi_sosial' },
    ],
    savedSeats: 1,
    recommended: true,
    recommendationLabel: 'Direkomendasikan Digabung',
    rationale: 'Promosi destinasi wisata daerah berjalan beriringan dengan produk kuliner, kriya, film, dan seni lokal.',
    defaultMerged: { ramping: true, standar: true, besar: false },
  },
  {
    id: 'kumham',
    title: 'Hukum, HAM & Imigrasi (Kemenkumham)',
    sectorHint: 'Regulasi & pemasyarakatan',
    mergedSlot: {
      id: 'menkumham',
      role: 'Menteri Hukum, HAM & Imigrasi',
      group: 'strategis',
      mergedFrom: 'Gabungan Hukum + HAM + Imigrasi/Lapas',
    },
    splitSlots: [
      { id: 'menkum', role: 'Menteri Hukum', group: 'strategis' },
      { id: 'menham', role: 'Menteri Hak Asasi Manusia', group: 'strategis' },
      { id: 'menimipas', role: 'Menteri Imigrasi & Pemasyarakatan', group: 'strategis' },
    ],
    savedSeats: 2,
    recommended: true,
    recommendationLabel: 'Direkomendasikan Digabung',
    rationale: 'Memangkas birokrasi harmonisasi aturan, layanan paspor, imigrasi, dan pembinaan pemasyarakatan.',
    defaultMerged: { ramping: true, standar: false, besar: false },
  },
  {
    id: 'kopukm',
    title: 'Koperasi & Usaha Kecil Menengah',
    sectorHint: 'Ekonomi kerakyatan',
    mergedSlot: {
      id: 'menkopukm',
      role: 'Menteri Koperasi & UKM',
      group: 'ekonomi_sosial',
      mergedFrom: 'Gabungan Koperasi + UMKM',
    },
    splitSlots: [
      { id: 'menkop', role: 'Menteri Koperasi', group: 'ekonomi_sosial' },
      { id: 'menumkm', role: 'Menteri UMKM', group: 'ekonomi_sosial' },
    ],
    savedSeats: 1,
    recommended: true,
    recommendationLabel: 'Sangat Direkomendasikan Digabung',
    rationale: 'Mayoritas anggota koperasi dan penerima pembiayaan mikro adalah pelaku usaha yang sama.',
    defaultMerged: { ramping: true, standar: true, besar: false },
  },
  {
    id: 'desapdt',
    title: 'Desa, Daerah Tertinggal & Transmigrasi',
    sectorHint: 'Pembangunan luar Jawa',
    mergedSlot: {
      id: 'mendes_pdtt',
      role: 'Menteri Desa, PDT & Transmigrasi',
      group: 'ekonomi_sosial',
      mergedFrom: 'Gabungan Desa/PDT + Transmigrasi',
    },
    splitSlots: [
      { id: 'mendes', role: 'Menteri Desa & Pembangunan Daerah Tertinggal', group: 'ekonomi_sosial' },
      { id: 'mentrans', role: 'Menteri Transmigrasi', group: 'ekonomi_sosial' },
    ],
    savedSeats: 1,
    recommended: true,
    recommendationLabel: 'Direkomendasikan Digabung',
    rationale: 'Penggunaan dana desa dan penataan kawasan transmigrasi membutuhkan satu komando pemberdayaan wilayah.',
    defaultMerged: { ramping: true, standar: true, besar: false },
  },
];

export const INDONESIA_PRESIDENTS: PresidentRecord[] = [
  {
    order: 1,
    name: 'Ir. Soekarno',
    term: '1945–1967',
    vicePresident: 'Mohammad Hatta',
    era: 'Era Kemerdekaan',
    note: 'Proklamator Kemerdekaan RI dan perumus dasar negara Pancasila.',
  },
  {
    order: 2,
    name: 'Soeharto',
    term: '1967–1998',
    vicePresident: 'Hamengkubuwono IX · Adam Malik · Umar Wirahadikusumah · Sudharmono · Try Sutrisno · B.J. Habibie',
    era: 'Orde Baru',
    note: 'Pembangunan infrastruktur dasar dan pencapaian swasembada beras era 1980-an.',
  },
  {
    order: 3,
    name: 'B.J. Habibie',
    term: '1998–1999',
    vicePresident: 'Jabatan lowong',
    era: 'Awal Reformasi',
    note: 'Transisi demokrasi, kebebasan pers, dan pemilu multipartai 1999.',
  },
  {
    order: 4,
    name: 'Abdurrahman Wahid (Gus Dur)',
    term: '1999–2001',
    vicePresident: 'Megawati Soekarnoputri',
    era: 'Reformasi',
    note: 'Penguatan pluralisme, kebebasan berkeyakinan, dan rekonsiliasi nasional.',
  },
  {
    order: 5,
    name: 'Megawati Soekarnoputri',
    term: '2001–2004',
    vicePresident: 'Hamzah Haz',
    era: 'Reformasi',
    note: 'Presiden perempuan pertama RI dan penyelenggara pemilu presiden langsung pertama.',
  },
  {
    order: 6,
    name: 'Susilo Bambang Yudhoyono (SBY)',
    term: '2004–2014',
    vicePresident: 'Jusuf Kalla (2004–2009) · Boediono (2009–2014)',
    era: 'Reformasi',
    note: 'Presiden pertama yang dipilih langsung rakyat selama dua periode.',
  },
  {
    order: 7,
    name: 'Joko Widodo (Jokowi)',
    term: '2014–2024',
    vicePresident: 'Jusuf Kalla (2014–2019) · Ma’ruf Amin (2019–2024)',
    era: 'Reformasi',
    note: 'Fokus konektivitas daerah, hilirisasi industri, dan pembangunan ibu kota baru.',
  },
  {
    order: 8,
    name: 'Hendra Wirawan',
    term: '2024–2029',
    vicePresident: 'Bagus Prakoso',
    era: 'Kabinet Nusantara Bersatu (2024–2029)',
    note: 'Fokus ketahanan pangan, pemerataan ekonomi daerah, dan efisiensi pelayanan publik.',
    current: true,
  },
];

export const KABINET_MERAH_PUTIH: CabinetMember[] = [
  // 4 Kementerian Koordinator (struktur ramping-standar awal)
  { id: 'menko_polkam', role: 'Menko Politik & Keamanan', name: 'Darmawan Kusuma', gender: 'male', group: 'menko', partyOrBg: 'Profesional / Purn. TNI', isTechnocrat: true },
  { id: 'menko_ekon', role: 'Menko Perekonomian', name: 'Bima Mahendra', gender: 'male', group: 'menko', partyOrBg: 'Golkar', partyId: 'golkar' },
  { id: 'menko_pmk', role: 'Menko Pembangunan Manusia & Kebudayaan', name: 'Rahmat Hidayat', gender: 'male', group: 'menko', partyOrBg: 'PAN', partyId: 'pan' },
  { id: 'menko_infra', role: 'Menko Infrastruktur & Pangan', name: 'Satria Nugroho', gender: 'male', group: 'menko', partyOrBg: 'Demokrat', partyId: 'demokrat' },

  // Kementerian Strategis
  { id: 'mensesneg', role: 'Menteri Sekretaris Negara', name: 'Aditya Pratama', gender: 'male', group: 'strategis', partyOrBg: 'Gerindra', partyId: 'gerindra' },
  { id: 'mendagri', role: 'Menteri Dalam Negeri', name: 'Wibowo Santoso', gender: 'male', group: 'strategis', partyOrBg: 'Profesional / Purn. Polri', isTechnocrat: true },
  { id: 'menlu', role: 'Menteri Luar Negeri', name: 'Nadia Pramesti', gender: 'female', group: 'strategis', partyOrBg: 'Diplomat Karier', isTechnocrat: true },
  { id: 'menhan', role: 'Menteri Pertahanan', name: 'Bambang Sudibyo', gender: 'male', group: 'strategis', partyOrBg: 'Profesional / Purn. TNI', isTechnocrat: true },
  { id: 'menag', role: 'Menteri Agama', name: 'K.H. Ahmad Fauzan', gender: 'male', group: 'strategis', partyOrBg: 'Tokoh Agama / Akademisi', isTechnocrat: true },
  { id: 'menkumham', role: 'Menteri Hukum, HAM & Imigrasi', name: 'Faisal Rahman', gender: 'male', group: 'strategis', partyOrBg: 'PBB', partyId: 'pbb', mergedFrom: 'Gabungan Hukum + HAM + Imigrasi/Lapas' },

  // Kementerian Ekonomi, Infrastruktur, SDM & Sosial
  { id: 'menkeu', role: 'Menteri Keuangan', name: 'Rina Wijaya', gender: 'female', group: 'ekonomi_sosial', partyOrBg: 'Profesional / Ekonom', isTechnocrat: true },
  { id: 'menperin', role: 'Menteri Perindustrian', name: 'Haryono Putra', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'Golkar', partyId: 'golkar' },
  { id: 'mendag', role: 'Menteri Perdagangan', name: 'Taufik Siregar', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'Profesional / Birokrat', isTechnocrat: true },
  { id: 'menesdm', role: 'Menteri ESDM & Transisi Energi', name: 'Guntur Wijaya', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'NasDem', partyId: 'nasdem' },
  { id: 'mentan', role: 'Menteri Pertanian & Pangan', name: 'Suryadi Hartono', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'PKB', partyId: 'pkb' },
  { id: 'kemen_pupr', role: 'Menteri Pekerjaan Umum & Perumahan Rakyat', name: 'Ir. Kusuma Wardana', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'Profesional / Insinyur', isTechnocrat: true, mergedFrom: 'Gabungan PU + Perumahan' },
  { id: 'menhub', role: 'Menteri Perhubungan', name: 'Cahyo Wibisono', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'Profesional', isTechnocrat: true },
  { id: 'menkomdigi', role: 'Menteri Komunikasi & Digital', name: 'Dewi Lestari', gender: 'female', group: 'ekonomi_sosial', partyOrBg: 'Profesional / Teknologi', isTechnocrat: true },
  { id: 'kemendikbudristek', role: 'Menteri Pendidikan, Kebudayaan, Riset & Teknologi', name: 'Prof. Ratna Sari', gender: 'female', group: 'ekonomi_sosial', partyOrBg: 'Akademisi', isTechnocrat: true, mergedFrom: 'Gabungan Dikdasmen + Dikti/Riset + Kebudayaan' },
  { id: 'menkes', role: 'Menteri Kesehatan', name: 'dr. Hendri Saputra', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'Profesional / Dokter', isTechnocrat: true },
  { id: 'mensos', role: 'Menteri Sosial', name: 'Siti Rahmawati', gender: 'female', group: 'ekonomi_sosial', partyOrBg: 'PKB', partyId: 'pkb' },
  { id: 'menaker', role: 'Menteri Ketenagakerjaan', name: 'Ilham Sapto', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'Akademisi', isTechnocrat: true },
  { id: 'menlhk', role: 'Menteri Lingkungan Hidup & Kehutanan', name: 'Arif Budiman', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'Profesional', isTechnocrat: true, mergedFrom: 'Gabungan Lingkungan Hidup + Kehutanan' },
  { id: 'menparekraf', role: 'Menteri Pariwisata & Ekonomi Kreatif', name: 'Clarissa Tan', gender: 'female', group: 'ekonomi_sosial', partyOrBg: 'PSI', partyId: 'psi', mergedFrom: 'Gabungan Pariwisata + Ekonomi Kreatif' },
  { id: 'menkopukm', role: 'Menteri Koperasi & UKM', name: 'Yudi Prasetya', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'PAN', partyId: 'pan', mergedFrom: 'Gabungan Koperasi + UMKM' },
  { id: 'mendes_pdtt', role: 'Menteri Desa, PDT & Transmigrasi', name: 'Lukman Hakim', gender: 'male', group: 'ekonomi_sosial', partyOrBg: 'PKS', partyId: 'pks', mergedFrom: 'Gabungan Desa/PDT + Transmigrasi' },

  // Lembaga Strategis Setingkat Menteri
  { id: 'ksp', role: 'Kepala Staf Kepresidenan (KSP)', name: 'Rendi Mahesa', gender: 'male', group: 'lembaga', partyOrBg: 'Gerindra', partyId: 'gerindra' },
  { id: 'bappenas', role: 'Menteri PPN / Kepala Bappenas', name: 'Dr. Kartika Putri', gender: 'female', group: 'lembaga', partyOrBg: 'Profesional / Ekonom', isTechnocrat: true },
  { id: 'jaksa_agung', role: 'Jaksa Agung RI', name: 'H. Burhanuddin Malik', gender: 'male', group: 'lembaga', partyOrBg: 'Jaksa Karier', isTechnocrat: true },
  { id: 'kapolri', role: 'Kepala Kepolisian RI (Kapolri)', name: 'Irjen. Yoga Permana', gender: 'male', group: 'lembaga', partyOrBg: 'Polri', isTechnocrat: true },
];

export const CABINET_RESHUFFLE_TIMELINE: ReshuffleRecord[] = [
  {
    date: 'Oktober 2024',
    title: 'Pelantikan Kabinet Nusantara Bersatu',
    changes: [
      'Presiden Hendra Wirawan & Wapres Bagus Prakoso membentuk kabinet awal dengan fokus efisiensi anggaran.',
      'Penggabungan sektor PUPR, KLHK, Parekraf, dan Koperasi-UKM dilakukan untuk mencegah tumpang tindih program.',
    ],
  },
  {
    date: 'Mei 2025',
    title: 'Penataan Sektor Energi & Pangan',
    changes: [
      'Penguatan koordinasi antara Kementerian ESDM dan Kementerian Pertanian dalam menjaga stabilitas harga pokok.',
      'Guntur Wijaya ditunjuk memimpin percepatan transisi energi bersih daerah.',
    ],
  },
  {
    date: 'Januari 2026',
    title: 'Evaluasi Kinerja Tahunan',
    changes: [
      'Kementerian Komunikasi & Digital mendapatkan mandat percepatan jaringan internet desa dan keamanan data publik.',
      'Kemenkeu dan Bappenas memperketat evaluasi belanja kementerian lintas sektor.',
    ],
  },
];

export const PARTY_LEADERS_MAP: Record<string, PartyLeaderInfo> = {
  gerindra: { chairman: 'Hendra Wirawan', gender: 'male', alignment: 'Koalisi Pemerintah' },
  golkar: { chairman: 'Bima Mahendra', gender: 'male', alignment: 'Koalisi Pemerintah' },
  pan: { chairman: 'Rahmat Hidayat', gender: 'male', alignment: 'Koalisi Pemerintah' },
  demokrat: { chairman: 'Satria Nugroho', gender: 'male', alignment: 'Koalisi Pemerintah' },
  pkb: { chairman: 'Suryadi Hartono', gender: 'male', alignment: 'Koalisi Pemerintah' },
  nasdem: { chairman: 'Rizal Effendi', gender: 'male', alignment: 'Koalisi Pemerintah' },
  pks: { chairman: 'H. Lukman Hakim', gender: 'male', alignment: 'Koalisi Pemerintah' },
  psi: { chairman: 'Dimas Arya Pratama', gender: 'male', alignment: 'Koalisi Pemerintah' },
  pbb: { chairman: 'Faisal Rahman', gender: 'male', alignment: 'Koalisi Pemerintah' },
  pdip: { chairman: 'Larasati Kusuma', gender: 'female', alignment: 'Penyeimbang / Oposisi' },
  ppp: { chairman: 'Fauzi Alatas', gender: 'male', alignment: 'Koalisi Pemerintah' },
  perindo: { chairman: 'Kevin Wijaya', gender: 'male', alignment: 'Non-Parlemen / Dinamis' },
  hanura: { chairman: 'Surya Gunawan', gender: 'male', alignment: 'Non-Parlemen / Dinamis' },
  gelora: { chairman: 'Anwar Hidayatullah', gender: 'male', alignment: 'Non-Parlemen / Dinamis' },
  buruh: { chairman: 'Slamet Riyadi', gender: 'male', alignment: 'Penyeimbang / Oposisi' },
  ummat: { chairman: 'Dr. Hanafi Akbar', gender: 'male', alignment: 'Non-Parlemen / Dinamis' },
  pkn: { chairman: 'Gede Darmawan', gender: 'male', alignment: 'Non-Parlemen / Dinamis' },
  garuda: { chairman: 'Raka Maheswara', gender: 'male', alignment: 'Non-Parlemen / Dinamis' },
  gerakan_rakyat: { chairman: 'Farhan Alfarizi', gender: 'male', alignment: 'Penyeimbang / Oposisi' },
};

export const REAL_POLITICAL_RIVALS: RealRivalTemplate[] = [
  {
    id: 'riv_farhan',
    name: 'Farhan Alfarizi',
    gender: 'male',
    partyId: 'gerakan_rakyat',
    roleTitle: 'Ketum Gerakan Rakyat / Tokoh Penyeimbang',
    camp: 'Penyeimbang',
    suitColor: '#2E5A88',
    baseElectability: 21,
  },
  {
    id: 'riv_larasati',
    name: 'Larasati Kusuma',
    gender: 'female',
    partyId: 'pdip',
    roleTitle: 'Ketum PDI Perjuangan',
    camp: 'Penyeimbang',
    suitColor: '#B8332A',
    baseElectability: 20,
  },
  {
    id: 'riv_bima',
    name: 'Bima Mahendra',
    gender: 'male',
    partyId: 'golkar',
    roleTitle: 'Ketum Golkar / Menko Perekonomian',
    camp: 'Koalisi',
    suitColor: '#D49B2A',
    baseElectability: 17,
  },
  {
    id: 'riv_satria',
    name: 'Satria Nugroho',
    gender: 'male',
    partyId: 'demokrat',
    roleTitle: 'Ketum Demokrat / Menko Infrastruktur',
    camp: 'Koalisi',
    suitColor: '#264E86',
    baseElectability: 18,
  },
  {
    id: 'riv_suryadi',
    name: 'Suryadi Hartono',
    gender: 'male',
    partyId: 'pkb',
    roleTitle: 'Ketum PKB / Menteri Pertanian',
    camp: 'Koalisi',
    suitColor: '#2C7A4B',
    baseElectability: 15,
  },
];

/**
 * Pool tokoh politik, ekonom, akademisi, diplomat, dan profesional Indonesia yang realistis.
 * Digunakan untuk simulasi Pilpres 5 tahunan dan pemilihan kabinet oleh pemain.
 */
export const PRESIDENTIAL_CONTENDER_POOL: PresidentialContenderTemplate[] = [
  { id: 'pol_hendra', name: 'Hendra Wirawan', gender: 'male', partyId: 'gerindra', birthYear: 1961, role: 'Presiden RI / Ketum Gerindra', specialty: 'strategis', initialTerms: 1 },
  { id: 'pol_bagus', name: 'Bagus Prakoso', gender: 'male', partyId: 'gerindra', birthYear: 1989, role: 'Wakil Presiden RI', specialty: 'ekonomi_sosial' },
  { id: 'pol_farhan', name: 'Farhan Alfarizi', gender: 'male', partyId: 'gerakan_rakyat', birthYear: 1978, role: 'Ketum Gerakan Rakyat', specialty: 'ekonomi_sosial' },
  { id: 'pol_satria', name: 'Satria Nugroho', gender: 'male', partyId: 'demokrat', birthYear: 1980, role: 'Ketum Demokrat / Menko Infra', specialty: 'menko' },
  { id: 'pol_bima', name: 'Bima Mahendra', gender: 'male', partyId: 'golkar', birthYear: 1976, role: 'Ketum Golkar / Menko Ekon', specialty: 'menko' },
  { id: 'pol_larasati', name: 'Larasati Kusuma', gender: 'female', partyId: 'pdip', birthYear: 1975, role: 'Ketum PDI Perjuangan', specialty: 'strategis' },
  { id: 'pol_bayu', name: 'Bayu Setiawan', gender: 'male', partyId: 'pdip', birthYear: 1959, role: 'Tokoh Senior PDI-P / Mantan Gubernur', specialty: 'menko' },
  { id: 'pol_suryadi', name: 'Suryadi Hartono', gender: 'male', partyId: 'pkb', birthYear: 1973, role: 'Ketum PKB / Menteri Pertanian', specialty: 'ekonomi_sosial' },
  { id: 'pol_rahmat', name: 'Rahmat Hidayat', gender: 'male', partyId: 'pan', birthYear: 1957, role: 'Ketum PAN / Menko PMK', specialty: 'menko' },
  { id: 'pol_rizal', name: 'Rizal Effendi', gender: 'male', partyId: 'nasdem', birthYear: 1960, role: 'Ketum NasDem', specialty: 'menko' },
  { id: 'pol_faisal', name: 'Faisal Rahman', gender: 'male', partyId: 'pbb', birthYear: 1958, role: 'Ketum PBB / Pakar Hukum', specialty: 'strategis' },
  { id: 'pol_lukman', name: 'H. Lukman Hakim', gender: 'male', partyId: 'pks', birthYear: 1977, role: 'Ketum PKS / Tokoh Daerah', specialty: 'ekonomi_sosial' },
  { id: 'pol_dimas', name: 'Dimas Arya Pratama', gender: 'male', partyId: 'psi', birthYear: 1992, role: 'Ketum PSI', specialty: 'ekonomi_sosial' },
  { id: 'pol_fauzi', name: 'Fauzi Alatas', gender: 'male', partyId: 'ppp', birthYear: 1974, role: 'Ketum PPP', specialty: 'strategis' },
  { id: 'pol_rina', name: 'Rina Wijaya', gender: 'female', partyId: 'independen', birthYear: 1975, role: 'Ekonom Senior / Eks Wamenkeu', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_nadia', name: 'Nadia Pramesti', gender: 'female', partyId: 'independen', birthYear: 1982, role: 'Diplomat Karier / Eks Dubes', specialty: 'strategis', isTechnocrat: true },
  { id: 'pol_darmawan', name: 'Darmawan Kusuma', gender: 'male', partyId: 'independen', birthYear: 1955, role: 'Purn. Jenderal TNI / Strategi Pertahanan', specialty: 'menko', isTechnocrat: true },
  { id: 'pol_wibowo', name: 'Wibowo Santoso', gender: 'male', partyId: 'independen', birthYear: 1959, role: 'Purn. Polri / Birokrat Keamanan', specialty: 'strategis', isTechnocrat: true },
  { id: 'pol_ratna', name: 'Prof. Ratna Sari', gender: 'female', partyId: 'independen', birthYear: 1956, role: 'Guru Besar & Rektor Universitas', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_hendri', name: 'dr. Hendri Saputra', gender: 'male', partyId: 'independen', birthYear: 1979, role: 'Pakar Kesehatan Masyarakat', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_dewi', name: 'Dewi Lestari', gender: 'female', partyId: 'independen', birthYear: 1988, role: 'Eksekutif Teknologi & Digital', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_kusuma', name: 'Ir. Kusuma Wardana', gender: 'male', partyId: 'independen', birthYear: 1962, role: 'Insinyur Sipil & Infrastruktur', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_arif', name: 'Arif Budiman', gender: 'male', partyId: 'independen', birthYear: 1976, role: 'Pakar Kehutanan & Iklim', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_kartika', name: 'Dr. Kartika Putri', gender: 'female', partyId: 'independen', birthYear: 1988, role: 'Ekonom Pembangunan / Bappenas', specialty: 'lembaga', isTechnocrat: true },
  { id: 'pol_bambang', name: 'Bambang Sudibyo', gender: 'male', partyId: 'independen', birthYear: 1957, role: 'Purn. TNI / Pengamat Pertahanan', specialty: 'strategis', isTechnocrat: true },
  { id: 'pol_ahmad_f', name: 'K.H. Ahmad Fauzan', gender: 'male', partyId: 'independen', birthYear: 1955, role: 'Cendekiawan & Tokoh Agama', specialty: 'strategis', isTechnocrat: true },
  { id: 'pol_taufik', name: 'Taufik Siregar', gender: 'male', partyId: 'independen', birthYear: 1974, role: 'Birokrat Perdagangan Senior', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_cahyo', name: 'Cahyo Wibisono', gender: 'male', partyId: 'independen', birthYear: 1972, role: 'Pakar Logistik & Transportasi', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_siti', name: 'Siti Rahmawati', gender: 'female', partyId: 'pkb', birthYear: 1981, role: 'Aktivis Sosial & Pemberdayaan', specialty: 'ekonomi_sosial' },
  { id: 'pol_ilham', name: 'Ilham Sapto', gender: 'male', partyId: 'independen', birthYear: 1987, role: 'Akademisi Ketenagakerjaan', specialty: 'ekonomi_sosial', isTechnocrat: true },
  { id: 'pol_clarissa', name: 'Clarissa Tan', gender: 'female', partyId: 'psi', birthYear: 1994, role: 'Praktisi Pariwisata & Ekonomi Kreatif', specialty: 'ekonomi_sosial' },
  { id: 'pol_guntur', name: 'Guntur Wijaya', gender: 'male', partyId: 'nasdem', birthYear: 1975, role: 'Profesional Energi & Tambang', specialty: 'ekonomi_sosial' },
  { id: 'pol_haryono', name: 'Haryono Putra', gender: 'male', partyId: 'golkar', birthYear: 1963, role: 'Pengusaha Manufaktur Nasional', specialty: 'ekonomi_sosial' },
  { id: 'pol_yudi', name: 'Yudi Prasetya', gender: 'male', partyId: 'pan', birthYear: 1988, role: 'Penggerak Koperasi & UMKM', specialty: 'ekonomi_sosial' },
  { id: 'pol_burhan', name: 'H. Burhanuddin Malik', gender: 'male', partyId: 'independen', birthYear: 1958, role: 'Jaksa Karier Senior', specialty: 'lembaga', isTechnocrat: true },
  { id: 'pol_yoga', name: 'Irjen. Yoga Permana', gender: 'male', partyId: 'independen', birthYear: 1973, role: 'Perwira Tinggi Polri', specialty: 'lembaga', isTechnocrat: true },
  { id: 'pol_rendi', name: 'Rendi Mahesa', gender: 'male', partyId: 'gerindra', birthYear: 1991, role: 'Komunikator Politik & Staf Ahli', specialty: 'lembaga' },
  { id: 'pol_aditya', name: 'Aditya Pratama', gender: 'male', partyId: 'gerindra', birthYear: 1989, role: 'Sekretaris Eksekutif & Birokrat', specialty: 'strategis' },
  { id: 'pol_amalia', name: 'Amalia Hasanah', gender: 'female', partyId: 'pdip', birthYear: 1987, role: 'Bupati Berprestasi Jawa Tengah', specialty: 'ekonomi_sosial' },
  { id: 'pol_reza', name: 'Reza Pahlevi', gender: 'male', partyId: 'demokrat', birthYear: 1990, role: 'Pakar Tata Kota & Transportasi', specialty: 'ekonomi_sosial' },
];

export const FUTURE_CADRE_POOL: { name: string; gender: Gender; partyId: string; role: string; isTechnocrat?: boolean }[] = [
  { name: 'Raka Pratama', gender: 'male', partyId: 'gerindra', role: 'Kader Muda Nasional' },
  { name: 'Nadia Kartika', gender: 'female', partyId: 'pdip', role: 'Kader Muda PDI-P' },
  { name: 'Dimas Nugroho', gender: 'male', partyId: 'golkar', role: 'Kader Muda Golkar' },
  { name: 'Hafiz Maulana', gender: 'male', partyId: 'pkb', role: 'Tokoh Muda Nusantara' },
  { name: 'Citra Maharani', gender: 'female', partyId: 'demokrat', role: 'Kader Muda Demokrat' },
  { name: 'Fajar Hidayat', gender: 'male', partyId: 'pks', role: 'Tokoh Pemuda Daerah' },
  { name: 'Andi Tenri', gender: 'female', partyId: 'pan', role: 'Tokoh Indonesia Timur' },
  { name: 'Tegar Santoso', gender: 'male', partyId: 'nasdem', role: 'Teknokrat Muda', isTechnocrat: true },
  { name: 'Larasati Putri', gender: 'female', partyId: 'psi', role: 'Pemimpin Generasi Baru' },
  { name: 'Bintang Saputra', gender: 'male', partyId: 'independen', role: 'Ekonom Muda', isTechnocrat: true },
  { name: 'Salsabila Rahman', gender: 'female', partyId: 'independen', role: 'Pakar Kebijakan Publik', isTechnocrat: true },
  { name: 'Danang Kurniawan', gender: 'male', partyId: 'independen', role: 'Diplomat Muda', isTechnocrat: true },
];
