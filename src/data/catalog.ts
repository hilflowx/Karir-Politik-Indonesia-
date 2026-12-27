import {
  BureaucracyTrackId,
  BusinessTier,
  CampusOrgOption,
  FamilyBackgroundId,
  InvestmentCatalogItem,
  InvestmentId,
  MajorCategoryId,
  MajorOption,
  PropertyCatalogItem,
  SchoolOption,
  Stats,
  WorkPathId,
} from '../types/game';

export const FAMILY_BACKGROUNDS: Record<
  FamilyBackgroundId,
  {
    nameId: string;
    nameEn: string;
    descId: string;
    descEn: string;
    startingCash: number; // Rp juta
    statBonus: Partial<Record<'kesehatan' | 'kecerdasan' | 'karisma' | 'integritas' | 'popularitas' | 'jaringan', number>>;
    pressure: number;
  }
> = {
  biasa: {
    nameId: 'Keluarga Biasa',
    nameEn: 'Ordinary Family',
    descId: 'Penghasilan pas-pasan, beban ekonomi keluarga (tekanan 28), namun bebas tekanan politik.',
    descEn: 'Modest household income, everyday economic pressure (28), free from political dynasty pressure.',
    startingCash: 0,
    statBonus: {},
    pressure: 28,
  },
  pedagang: {
    nameId: 'Keluarga Pedagang',
    nameEn: 'Merchant Family',
    descId: 'Harta awal Rp 50 juta, integritas -2. Bisa mewarisi usaha keluarga di usia 22 tahun.',
    descEn: 'Starts with Rp 50M cash, integrity -2. Eligible to inherit the family business at age 22.',
    startingCash: 50,
    statBonus: { integritas: -2 },
    pressure: 8,
  },
  pns: {
    nameId: 'Keluarga Pegawai Negeri',
    nameEn: 'Civil Servant Family',
    descId: 'Integritas +1, jaringan birokrasi +2. Tuntutan stabilitas karier & nama baik keluarga.',
    descEn: 'Integrity +1, bureaucracy network +2. Expectations of stable career and family honor.',
    startingCash: 10,
    statBonus: { integritas: 1, jaringan: 2 },
    pressure: 12,
  },
  dinasti: {
    nameId: 'Keluarga Dinasti Politik',
    nameEn: 'Political Dynasty Family',
    descId: 'Jaringan +5, popularitas +3, orang tua aktif menjabat (Bupati/DPR/DPRD), tekanan tinggi.',
    descEn: 'Network +5, popularity +3, parents may actively hold public office, high family pressure.',
    startingCash: 35,
    statBonus: { jaringan: 5, popularitas: 3 },
    pressure: 40,
  },
};

export const FAMILY_PRESSURE_LABELS: Record<FamilyBackgroundId, string> = {
  biasa: 'Tekanan Ekonomi & Keluarga',
  pedagang: 'Tekanan Usaha & Keluarga',
  pns: 'Tuntutan Karier & Keluarga',
  dinasti: 'Tekanan Politik Keluarga Besar',
};

export interface FamilyBusinessTemplate {
  id: string;
  nameTemplate: string;
  sector: string;
  tier: BusinessTier;
  capital: number;
  annualProfit: number;
  employees: number;
  inheritAge: number;
  description: string;
}

export const FAMILY_BUSINESS_TEMPLATES: FamilyBusinessTemplate[] = [
  {
    id: 'grosir_sembako',
    nameTemplate: 'UD Grosir Sembako {dynasty}',
    sector: 'Perdagangan Grosir & Sembako',
    tier: 'menengah',
    capital: 260,
    annualProfit: 52,
    employees: 12,
    inheritAge: 22,
    description: 'Menyuplai kebutuhan pokok ke puluhan warung kelontong dan pasar kecamatan dengan arus kas harian stabil.',
  },
  {
    id: 'konveksi_seragam',
    nameTemplate: 'CV Konveksi & Garment {dynasty}',
    sector: 'Konveksi & Tekstil',
    tier: 'menengah',
    capital: 310,
    annualProfit: 64,
    employees: 24,
    inheritAge: 22,
    description: 'Produksi seragam sekolah, busana muslim, hingga kaus kampanye dengan pelanggan rutin instansi dan toko.',
  },
  {
    id: 'distributor_pangan',
    nameTemplate: 'CV Distributor {dynasty} Mandiri',
    sector: 'Distribusi Pangan & Material',
    tier: 'menengah',
    capital: 380,
    annualProfit: 78,
    employees: 18,
    inheritAge: 22,
    description: 'Gudang distribusi regional lengkap dengan armada pikap dan truk ringan untuk pasokan toko bangunan dan ritel.',
  },
  {
    id: 'agen_ekspedisi',
    nameTemplate: 'PT Ekspedisi & Logistik {dynasty}',
    sector: 'Jasa Pengiriman & Logistik',
    tier: 'menengah',
    capital: 290,
    annualProfit: 58,
    employees: 15,
    inheritAge: 22,
    description: 'Sub-agen logistik dan transit paket antar-kota yang ramai seiring tumbuhnya belanja daring daerah.',
  },
];

export const DINASTY_INITIAL_OFFICE_POOL: Array<{ officeId: string; weight: number }> = [
  { officeId: 'dprd_kab', weight: 22 },
  { officeId: 'dprd_prov', weight: 22 },
  { officeId: 'bupati', weight: 24 },
  { officeId: 'dpr_ri', weight: 20 },
  { officeId: 'gubernur', weight: 12 },
];

export interface FamilyResponsibilityAction {
  id: string;
  backgrounds: FamilyBackgroundId[];
  minAge: number;
  title: string;
  description: string;
  cost: number; // Rp juta
  pressureDelta: number;
  statDelta: Partial<Record<'kesehatan' | 'kecerdasan' | 'karisma' | 'integritas' | 'popularitas' | 'jaringan', number>>;
  approvalDelta?: number;
  oncePerYear?: boolean;
  requiresLivingParent?: boolean;
  effectHint: string;
}

export const COMING_OF_AGE_FAMILY_ACTIONS: FamilyResponsibilityAction[] = [
  {
    id: 'biasa_kirim_bulanan',
    backgrounds: ['biasa'],
    minAge: 18,
    title: 'Kirim Uang Bulanan Keluarga',
    description: 'Membantu kebutuhan makan, listrik, dan uang sekolah adik di rumah orang tua.',
    cost: 8,
    pressureDelta: -10,
    statDelta: { integritas: 1, karisma: 1 },
    oncePerYear: true,
    requiresLivingParent: true,
    effectHint: 'Biaya Rp 8 jt · Tekanan -10 · Integritas +1 · Karisma +1',
  },
  {
    id: 'biasa_bpjs_ortu',
    backgrounds: ['biasa'],
    minAge: 18,
    title: 'Tanggung BPJS & Berobat Ortu',
    description: 'Menjaga kesehatan orang tua pekerja informal yang tidak memiliki dana pensiun.',
    cost: 12,
    pressureDelta: -12,
    statDelta: { integritas: 2, kesehatan: 1 },
    approvalDelta: 1,
    oncePerYear: true,
    requiresLivingParent: true,
    effectHint: 'Biaya Rp 12 jt · Tekanan -12 · Integritas +2 · Kesehatan +1',
  },
  {
    id: 'biasa_renov_rumah',
    backgrounds: ['biasa'],
    minAge: 21,
    title: 'Cicil Perbaikan Rumah Ortu',
    description: 'Memperbaiki atap bocor, lantai, dan kamar orang tua agar lebih layak huni.',
    cost: 35,
    pressureDelta: -20,
    statDelta: { integritas: 2, popularitas: 2, karisma: 1 },
    approvalDelta: 2,
    oncePerYear: true,
    requiresLivingParent: true,
    effectHint: 'Biaya Rp 35 jt · Tekanan -20 · Integritas +2 · Populer +2',
  },
  {
    id: 'pns_bimbingan_birokrasi',
    backgrounds: ['pns'],
    minAge: 18,
    title: 'Konsultasi Karier & Rekomendasi ASN',
    description: 'Belajar etika birokrasi, tata naskah dinas, dan jejaring pelayanan publik dari orang tua.',
    cost: 0,
    pressureDelta: -6,
    statDelta: { kecerdasan: 1, integritas: 1, jaringan: 2 },
    oncePerYear: true,
    requiresLivingParent: true,
    effectHint: 'Gratis · Tekanan -6 · Jaringan +2 · Cerdas +1 · Integritas +1',
  },
  {
    id: 'dinasti_musyawarah',
    backgrounds: ['dinasti'],
    minAge: 21,
    title: 'Musyawarah Politik Keluarga',
    description: 'Menyelaraskan basis massa, peran keluarga besar, dan strategi karier politik tahunan.',
    cost: 15,
    pressureDelta: -14,
    statDelta: { jaringan: 3, popularitas: 1 },
    oncePerYear: true,
    requiresLivingParent: true,
    effectHint: 'Biaya Rp 15 jt · Tekanan -14 · Jaringan +3 · Populer +1',
  },
];

export interface FamilyEducationProfile {
  educationLabel: string;
  occupationLabel: string;
  prefix: string;
  suffix: string;
}

export const FAMILY_EDUCATION_PROFILES: Record<
  FamilyBackgroundId,
  {
    eduSummaryId: string;
    eduSummaryEn: string;
    fatherProfiles: FamilyEducationProfile[];
    motherProfiles: FamilyEducationProfile[];
    siblingAdultProfiles: FamilyEducationProfile[];
  }
> = {
  biasa: {
    eduSummaryId: 'Ortu: Maks. SMA/SMK',
    eduSummaryEn: 'Parents: Max. High School',
    fatherProfiles: [
      { educationLabel: 'SMA', occupationLabel: 'Buruh pabrik kontrak (tanpa pensiun)', prefix: '', suffix: '' },
      { educationLabel: 'SMK', occupationLabel: 'Buruh bangunan & tukang harian', prefix: '', suffix: '' },
      { educationLabel: 'SMA', occupationLabel: 'Petani penggarap & pedagang pasar', prefix: '', suffix: '' },
      { educationLabel: 'SMK', occupationLabel: 'Sopir angkot / ojek daring & jasa antar', prefix: '', suffix: '' },
      { educationLabel: 'SMK', occupationLabel: 'Teknisi bengkel & satpam swasta', prefix: '', suffix: '' },
    ],
    motherProfiles: [
      { educationLabel: 'SMA', occupationLabel: 'Pemilik warung kelontong kecil & ibu rumah tangga', prefix: '', suffix: '' },
      { educationLabel: 'SMK', occupationLabel: 'Penjahit rumahan & jasa setrika/cuci', prefix: '', suffix: '' },
      { educationLabel: 'SMA', occupationLabel: 'Pedagang sayur keliling & merawat keluarga', prefix: '', suffix: '' },
      { educationLabel: 'SMA', occupationLabel: 'Tenaga kebersihan & pekerja harian informal', prefix: '', suffix: '' },
    ],
    siblingAdultProfiles: [
      { educationLabel: 'SMA', occupationLabel: 'Buruh / staf toko swasta', prefix: '', suffix: '' },
      { educationLabel: 'SMK', occupationLabel: 'Teknisi bengkel & pekerja lapangan', prefix: '', suffix: '' },
    ],
  },
  pedagang: {
    eduSummaryId: 'Ortu: SMA/SMK · D3/S1 Bisnis',
    eduSummaryEn: 'Parents: Trade & Econ (SMA–S1)',
    fatherProfiles: [
      { educationLabel: 'SMA · Pengalaman Niaga', occupationLabel: 'Pemilik toko grosir & distributor lokal', prefix: '', suffix: '' },
      { educationLabel: 'D3 Manajemen (A.Md.)', occupationLabel: 'Pengusaha perdagangan & logistik', prefix: '', suffix: 'A.Md.' },
      { educationLabel: 'S1 Ekonomi (S.E.)', occupationLabel: 'Pemilik usaha dagang & konveksi', prefix: '', suffix: 'S.E.' },
      { educationLabel: 'S1 Akuntansi (S.Ak.)', occupationLabel: 'Pengusaha & pengelola keuangan usaha', prefix: '', suffix: 'S.Ak.' },
    ],
    motherProfiles: [
      { educationLabel: 'SMK Akuntansi', occupationLabel: 'Pengelola toko & pembukuan keluarga', prefix: '', suffix: '' },
      { educationLabel: 'D3 Akuntansi (A.Md.)', occupationLabel: 'Bendahara usaha keluarga', prefix: '', suffix: 'A.Md.' },
      { educationLabel: 'S1 Manajemen (S.M.)', occupationLabel: 'Pengusaha ritel & kuliner keluarga', prefix: '', suffix: 'S.M.' },
    ],
    siblingAdultProfiles: [
      { educationLabel: 'S1 Ekonomi (S.E.)', occupationLabel: 'Manajer usaha keluarga', prefix: '', suffix: 'S.E.' },
      { educationLabel: 'D3 Bisnis (A.Md.)', occupationLabel: 'Staf pemasaran & dagang', prefix: '', suffix: 'A.Md.' },
    ],
  },
  pns: {
    eduSummaryId: 'Ortu: S1/S2 ASN & Pendidikan',
    eduSummaryEn: 'Parents: Civil Service (S1–S2)',
    fatherProfiles: [
      { educationLabel: 'S1 Ilmu Pemerintahan (S.IP.)', occupationLabel: 'ASN / Kepala Seksi Dinas Daerah', prefix: '', suffix: 'S.IP.' },
      { educationLabel: 'S1 Ilmu Sosial (S.Sos.)', occupationLabel: 'ASN / Pejabat Administrasi Pemerintah', prefix: '', suffix: 'S.Sos.' },
      { educationLabel: 'S1 Hukum (S.H.)', occupationLabel: 'ASN / Analis Hukum & Regulasi Daerah', prefix: '', suffix: 'S.H.' },
      { educationLabel: 'S2 Administrasi Publik (M.Si.)', occupationLabel: 'ASN / Pejabat Eselon Dinas Daerah', prefix: '', suffix: 'M.Si.' },
    ],
    motherProfiles: [
      { educationLabel: 'S1 Pendidikan (S.Pd.)', occupationLabel: 'Guru ASN & pendamping keluarga', prefix: '', suffix: 'S.Pd.' },
      { educationLabel: 'S1 Ilmu Sosial (S.Sos.)', occupationLabel: 'ASN / Staf Pelayanan Publik', prefix: '', suffix: 'S.Sos.' },
      { educationLabel: 'S1 Kesehatan (S.K.M.)', occupationLabel: 'ASN / Tenaga Kesehatan Puskesmas', prefix: '', suffix: 'S.K.M.' },
    ],
    siblingAdultProfiles: [
      { educationLabel: 'S1 Administrasi (S.AP.)', occupationLabel: 'ASN muda & analis pemerintahan', prefix: '', suffix: 'S.AP.' },
      { educationLabel: 'S1 Pendidikan (S.Pd.)', occupationLabel: 'Guru / tenaga pendidik', prefix: '', suffix: 'S.Pd.' },
    ],
  },
  dinasti: {
    eduSummaryId: 'Ortu: S1–S3 Hukum & Politik',
    eduSummaryEn: 'Parents: Law & Politics (S1–S3)',
    fatherProfiles: [
      { educationLabel: 'S1 & S2 Hukum (S.H., M.H.)', occupationLabel: 'Tokoh politik senior & pejabat daerah', prefix: '', suffix: 'S.H., M.H.' },
      { educationLabel: 'S2 Ilmu Politik (M.Si.)', occupationLabel: 'Politisi senior & pengurus partai', prefix: '', suffix: 'M.Si.' },
      { educationLabel: 'S3 Kebijakan Publik (Dr.)', occupationLabel: 'Negarawan daerah & akademisi hukum', prefix: 'Dr.', suffix: '' },
      { educationLabel: 'S2 Manajemen (S.E., M.M.)', occupationLabel: 'Tokoh politik & pengusaha besar daerah', prefix: '', suffix: 'S.E., M.M.' },
    ],
    motherProfiles: [
      { educationLabel: 'S1 Hukum (S.H.)', occupationLabel: 'Aktivis sosial & pengurus yayasan keluarga', prefix: '', suffix: 'S.H.' },
      { educationLabel: 'S2 Ilmu Komunikasi (M.I.Kom.)', occupationLabel: 'Tokoh organisasi & humas politik', prefix: '', suffix: 'M.I.Kom.' },
      { educationLabel: 'S1 Ilmu Politik (S.IP.)', occupationLabel: 'Penggerak jaringan masyarakat & keluarga', prefix: '', suffix: 'S.IP.' },
    ],
    siblingAdultProfiles: [
      { educationLabel: 'S1 Hukum (S.H.)', occupationLabel: 'Staf ahli hukum & kader muda', prefix: '', suffix: 'S.H.' },
      { educationLabel: 'S1 Ilmu Politik (S.IP.)', occupationLabel: 'Pengurus sayap partai', prefix: '', suffix: 'S.IP.' },
    ],
  },
};

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function stripAcademicTitle(name: string): string {
  return name
    .replace(/^(Prof\.|Dr\.|Drs\.|Dra\.|Ir\.|H\.|Hj\.|drg?\.|apt\.|Ns\.)\s+/gi, '')
    .replace(
      /,\s*(S\.E\.|S\.H\.|S\.IP\.|S\.Sos\.|S\.Pd\.|S\.Ak\.|S\.M\.|S\.AP\.|S\.K\.M\.|S\.T\.|S\.Kom\.|S\.Si\.|S\.Ked\.|S\.KG\.|S\.Farm\.|S\.Kep\.|S\.Gz\.|S\.Hub\.Int\.|S\.I\.Kom\.|S\.Psi\.|S\.P\.|S\.S\.|S\.Ag\.|S\.Tr\.Par\.|S\.Tr\.\(Han\)\.|A\.Md\.|M\.Si\.|M\.H\.|M\.M\.|M\.E\.|M\.Ak\.|M\.Pd\.|M\.I\.Kom\.|M\.T\.|M\.Kom\.|M\.MSI\.|M\.Sc\.|M\.Kes\.|M\.KG\.|M\.Farm\.|M\.Kep\.|M\.K\.M\.|M\.P\.|M\.Psi\.|M\.Hum\.|M\.Par\.|M\.Han\.|M\.Ag\.|Ak\.|Ph\.D\.)(\s*,\s*(S\.E\.|S\.H\.|M\.H\.|M\.M\.|M\.Si\.|M\.Pd\.|M\.T\.|M\.Kom\.|M\.Kes\.|M\.Ag\.|Ak\.|Apt\.|Ph\.D\.))*$/gi,
      '',
    )
    .trim();
}

export function formatNameWithAcademicTitle(baseName: string, prefix = '', suffix = ''): string {
  const clean = stripAcademicTitle(baseName);
  const p = prefix.trim() ? `${prefix.trim()} ` : '';
  const s = suffix.trim() ? `, ${suffix.trim()}` : '';
  return `${p}${clean}${s}`;
}

export function getSiblingEducationByAge(
  age: number,
  background: FamilyBackgroundId,
  seedKey: string,
): FamilyEducationProfile {
  if (age <= 2) {
    return { educationLabel: 'Belum sekolah', occupationLabel: 'Balita', prefix: '', suffix: '' };
  }
  if (age <= 5) {
    return { educationLabel: 'PAUD / TK', occupationLabel: 'Siswa PAUD / TK', prefix: '', suffix: '' };
  }
  if (age <= 11) {
    return { educationLabel: 'SD', occupationLabel: 'Siswa SD', prefix: '', suffix: '' };
  }
  if (age <= 14) {
    return { educationLabel: 'SMP', occupationLabel: 'Siswa SMP', prefix: '', suffix: '' };
  }
  if (age <= 17) {
    return { educationLabel: 'SMA/SMK', occupationLabel: 'Siswa SMA/SMK', prefix: '', suffix: '' };
  }
  const pool = (FAMILY_EDUCATION_PROFILES[background] ?? FAMILY_EDUCATION_PROFILES.biasa).siblingAdultProfiles;
  const picked = pool[hashSeed(seedKey) % pool.length];
  // Avoid awarding bachelor's degree before typical graduation age (22)
  if (age < 22 && picked.educationLabel.startsWith('S1')) {
    return {
      educationLabel: background === 'biasa' ? 'SMA/SMK' : 'Mahasiswa S1',
      occupationLabel: background === 'biasa' ? picked.occupationLabel : 'Sedang kuliah & membantu keluarga',
      prefix: '',
      suffix: '',
    };
  }
  return picked;
}

export function resolveFamilyMemberProfile(
  member: {
    relation: 'Ayah' | 'Ibu' | 'Saudara';
    name: string;
    age: number;
    note: string;
    educationLabel?: string;
    occupationLabel?: string;
    preserveProfile?: boolean;
  },
  background: FamilyBackgroundId,
): { displayName: string; educationLabel: string; note: string } {
  if (member.preserveProfile) {
    return {
      displayName: member.name,
      educationLabel: member.educationLabel || '-',
      note: member.occupationLabel || member.note || member.relation,
    };
  }
  const bgPack = FAMILY_EDUCATION_PROFILES[background] ?? FAMILY_EDUCATION_PROFILES.biasa;
  const cleanBase = stripAcademicTitle(member.name);
  const seed = `${background}:${member.relation}:${cleanBase}`;

  if (member.relation === 'Saudara') {
    const byAge = getSiblingEducationByAge(member.age, background, seed);
    const edu = member.educationLabel && member.age >= 22 ? member.educationLabel : byAge.educationLabel;
    const isAdultGrad = member.age >= 22 && byAge.suffix;
    const displayName = member.educationLabel
      ? background === 'biasa'
        ? cleanBase
        : member.name
      : isAdultGrad
        ? formatNameWithAcademicTitle(cleanBase, byAge.prefix, byAge.suffix)
        : cleanBase;
    const occ = member.occupationLabel ?? byAge.occupationLabel;
    const noteText =
      member.note && !member.note.toLowerCase().includes('kakak')
        ? member.note
        : `${member.note || 'Saudara'} · ${occ}`;
    return { displayName, educationLabel: edu, note: noteText };
  }

  const pool = member.relation === 'Ayah' ? bgPack.fatherProfiles : bgPack.motherProfiles;
  const picked = pool[hashSeed(seed) % pool.length];
  const isBiasa = background === 'biasa';
  const displayName = isBiasa
    ? cleanBase
    : member.educationLabel
      ? member.name
      : formatNameWithAcademicTitle(cleanBase, picked.prefix, picked.suffix);
  const educationLabel = isBiasa
    ? member.educationLabel && /^(SMA|SMK)(\b|\s)/i.test(member.educationLabel)
      ? member.educationLabel
      : picked.educationLabel
    : member.educationLabel ?? picked.educationLabel;
  const note = member.occupationLabel ?? (member.note && member.note !== FAMILY_BACKGROUNDS[background]?.nameId && member.note !== 'Merawat & mendampingi masa kecil' ? member.note : picked.occupationLabel);

  return { displayName, educationLabel, note };
}

export const PROPERTY_CATALOG: PropertyCatalogItem[] = [
  {
    id: 'kontrakan',
    nameId: 'Kontrakan',
    nameEn: 'Rental Room',
    category: 'house',
    price: 50,
    annualIncome: 6,
    annualMaintenance: 1,
    bonus: {},
    creditType: 'kpr',
  },
  {
    id: 'rumah_subsidi',
    nameId: 'Rumah Subsidi (FLPP)',
    nameEn: 'Subsidized Home (FLPP)',
    category: 'house',
    price: 180,
    annualIncome: 0,
    annualMaintenance: 2,
    bonus: { kesehatan: 1 },
    creditType: 'kpr',
  },
  {
    id: 'rumah_sederhana',
    nameId: 'Rumah Sederhana',
    nameEn: 'Modest House',
    category: 'house',
    price: 300,
    annualIncome: 0,
    annualMaintenance: 3,
    bonus: { kesehatan: 1 },
    creditType: 'kpr',
  },
  {
    id: 'apartemen',
    nameId: 'Apartemen Studio',
    nameEn: 'Studio Apartment',
    category: 'house',
    price: 450,
    annualIncome: 28,
    annualMaintenance: 6,
    bonus: { karisma: 1 },
    creditType: 'kpr',
  },
  {
    id: 'rumah_menengah',
    nameId: 'Rumah Menengah',
    nameEn: 'Mid-Size House',
    category: 'house',
    price: 800,
    annualIncome: 0,
    annualMaintenance: 8,
    bonus: { popularitas: 1 },
    creditType: 'kpr',
  },
  {
    id: 'rumah_besar',
    nameId: 'Rumah Besar',
    nameEn: 'Grand Residence',
    category: 'house',
    price: 2000,
    annualIncome: 0,
    annualMaintenance: 20,
    bonus: { popularitas: 2, karisma: 1 },
    creditType: 'kpr',
  },
  {
    id: 'vila_bali',
    nameId: 'Vila Liburan (Bali/Puncak)',
    nameEn: 'Resort Villa (Bali/Puncak)',
    category: 'house',
    price: 3500,
    annualIncome: 210,
    annualMaintenance: 35,
    bonus: { popularitas: 2, karisma: 2 },
    creditType: 'kpr',
  },
  {
    id: 'kios_pasar',
    nameId: 'Kios Pasar / Lapak',
    nameEn: 'Market Stall / Kiosk',
    category: 'commercial',
    price: 90,
    annualIncome: 14,
    annualMaintenance: 1,
    bonus: { jaringan: 1 },
    creditType: 'cash',
  },
  {
    id: 'kos_kosan',
    nameId: 'Kos-kosan (6 Kamar)',
    nameEn: 'Boarding House (6 Rooms)',
    category: 'commercial',
    price: 400,
    annualIncome: 48,
    annualMaintenance: 6,
    bonus: { jaringan: 1 },
    creditType: 'kpr',
  },
  {
    id: 'ruko',
    nameId: 'Ruko 2 Lantai',
    nameEn: '2-Story Shophouse (Ruko)',
    category: 'commercial',
    price: 1200,
    annualIncome: 110,
    annualMaintenance: 12,
    bonus: { jaringan: 2, popularitas: 1 },
    creditType: 'kpr',
  },
  {
    id: 'sawah',
    nameId: 'Sawah 1 Hektar',
    nameEn: '1-Hectare Rice Field',
    category: 'land',
    price: 100,
    annualIncome: 15,
    annualMaintenance: 2,
    bonus: {},
    creditType: 'cash',
  },
  {
    id: 'tambak_ikan',
    nameId: 'Tambak Ikan / Udang',
    nameEn: 'Fish / Shrimp Pond',
    category: 'land',
    price: 180,
    annualIncome: 26,
    annualMaintenance: 4,
    bonus: { kesehatan: 1 },
    creditType: 'cash',
  },
  {
    id: 'tanah_kavling',
    nameId: 'Tanah Kavling Strategis',
    nameEn: 'Strategic Land Plot',
    category: 'land',
    price: 200,
    annualIncome: 8,
    annualMaintenance: 1,
    bonus: { popularitas: 1 },
    creditType: 'cash',
  },
  {
    id: 'lahan_kebun',
    nameId: 'Lahan Kebun',
    nameEn: 'Plantation Land',
    category: 'land',
    price: 500,
    annualIncome: 60,
    annualMaintenance: 10,
    bonus: {},
    creditType: 'cash',
  },
  {
    id: 'kebun_sawit',
    nameId: 'Kebun Sawit (3 Ha)',
    nameEn: 'Palm Oil Plantation (3 Ha)',
    category: 'land',
    price: 950,
    annualIncome: 125,
    annualMaintenance: 18,
    bonus: { jaringan: 1 },
    creditType: 'cash',
  },
  {
    id: 'motor_listrik',
    nameId: 'Motor Listrik',
    nameEn: 'Electric Scooter',
    category: 'vehicle',
    price: 18,
    annualIncome: 0,
    annualMaintenance: 1,
    bonus: { integritas: 1 },
    mobilityBonus: true,
    creditType: 'vehicle',
  },
  {
    id: 'motor',
    nameId: 'Motor',
    nameEn: 'Motorcycle',
    category: 'vehicle',
    price: 25,
    annualIncome: 0,
    annualMaintenance: 2,
    bonus: {},
    mobilityBonus: true,
    creditType: 'vehicle',
  },
  {
    id: 'kapal_nelayan',
    nameId: 'Perahu / Kapal Nelayan',
    nameEn: 'Fishing Boat',
    category: 'vehicle',
    price: 120,
    annualIncome: 20,
    annualMaintenance: 5,
    bonus: { kesehatan: 1 },
    creditType: 'vehicle',
  },
  {
    id: 'mobil_niaga',
    nameId: 'Mobil Pick-Up / Niaga',
    nameEn: 'Pickup / Cargo Van',
    category: 'vehicle',
    price: 160,
    annualIncome: 18,
    annualMaintenance: 8,
    bonus: {},
    mobilityBonus: true,
    creditType: 'vehicle',
  },
  {
    id: 'mobil_keluarga',
    nameId: 'Mobil Keluarga',
    nameEn: 'Family Car',
    category: 'vehicle',
    price: 250,
    annualIncome: 0,
    annualMaintenance: 10,
    bonus: { karisma: 1 },
    creditType: 'vehicle',
  },
  {
    id: 'mobil_listrik',
    nameId: 'Mobil Listrik (EV)',
    nameEn: 'Electric Car (EV)',
    category: 'vehicle',
    price: 650,
    annualIncome: 0,
    annualMaintenance: 12,
    bonus: { karisma: 2, integritas: 1 },
    mobilityBonus: true,
    creditType: 'vehicle',
  },
  {
    id: 'mobil_mewah',
    nameId: 'Mobil Mewah',
    nameEn: 'Luxury Car',
    category: 'vehicle',
    price: 1500,
    annualIncome: 0,
    annualMaintenance: 30,
    bonus: { karisma: 3 },
    ottRiskDelta: 4,
    creditType: 'vehicle',
  },
];

export const INVESTMENT_CATALOG: InvestmentCatalogItem[] = [
  {
    id: 'emas',
    ticker: 'LM-AU',
    nameId: 'Emas Batangan',
    nameEn: 'Gold Bars',
    risk: 'sangat_rendah',
    riskLabelId: 'Sangat Rendah',
    descId: 'Lindung nilai inflasi & aman saat pasar krisis. Cenderung menguat ketika ekonomi melambat.',
    minInvest: 5,
    minReturnPct: -3,
    maxReturnPct: 14,
    dividendYieldPct: 0,
    color: '#D99B26',
    badgeBg: '#FBE7B5',
    unitHint: 'Logam Mulia',
  },
  {
    id: 'reksadana_indeks',
    ticker: 'IDX30',
    nameId: 'Reksa Dana Indeks Saham',
    nameEn: 'Stock Index Mutual Fund',
    risk: 'rendah',
    riskLabelId: 'Rendah',
    descId: 'Terdiversifikasi otomatis di 30 saham unggulan BEI. Cocok untuk pertumbuhan stabil jangka panjang.',
    minInvest: 5,
    minReturnPct: -6,
    maxReturnPct: 16,
    dividendYieldPct: 2,
    color: '#3C7D42',
    badgeBg: '#DCF2DC',
    unitHint: 'Indeks BEI',
  },
  {
    id: 'saham_bluechip',
    ticker: 'BCHIP',
    nameId: 'Portofolio Saham Blue-Chip',
    nameEn: 'Blue-Chip Stocks',
    risk: 'menengah',
    riskLabelId: 'Menengah',
    descId: 'Saham perbankan besar & konsumer nasional. Membagikan dividen rutin ke kas setiap tahun.',
    minInvest: 10,
    minReturnPct: -14,
    maxReturnPct: 24,
    dividendYieldPct: 3.5,
    color: '#2E5A88',
    badgeBg: '#DCECF9',
    unitHint: 'Lot Saham',
  },
  {
    id: 'saham_teknologi',
    ticker: 'TECH',
    nameId: 'Saham Teknologi',
    nameEn: 'Technology Stocks',
    risk: 'menengah',
    riskLabelId: 'Menengah',
    descId: 'Emiten digital, e-commerce, data center & AI. Potensi tumbuh cepat dengan ayunan harga sedang-tinggi.',
    minInvest: 10,
    minReturnPct: -24,
    maxReturnPct: 40,
    dividendYieldPct: 0,
    color: '#5B3E8C',
    badgeBg: '#EDE4F7',
    unitHint: 'Lot Growth',
  },
  {
    id: 'kripto',
    ticker: 'KRPT',
    nameId: 'Aset Kripto',
    nameEn: 'Crypto Assets',
    risk: 'tinggi',
    riskLabelId: 'Tinggi',
    descId: 'Aset digital global dengan volatilitas ekstrem. Bisa meroket drastis atau anjlok tajam dalam setahun.',
    minInvest: 5,
    minReturnPct: -55,
    maxReturnPct: 105,
    dividendYieldPct: 0,
    color: '#C43E2F',
    badgeBg: '#FCE4DF',
    unitHint: 'Koin Digital',
  },
];

export const INVESTMENT_PRESETS: {
  id: 'konservatif' | 'seimbang' | 'agresif';
  label: string;
  desc: string;
  weights: Record<InvestmentId, number>;
}[] = [
  {
    id: 'konservatif',
    label: 'Konservatif',
    desc: '50% Emas · 40% Indeks · 10% Blue-Chip',
    weights: {
      emas: 0.5,
      reksadana_indeks: 0.4,
      saham_bluechip: 0.1,
      saham_teknologi: 0,
      kripto: 0,
    },
  },
  {
    id: 'seimbang',
    label: 'Seimbang',
    desc: '25% Emas · 30% Indeks · 25% Blue-Chip · 15% Tech · 5% Kripto',
    weights: {
      emas: 0.25,
      reksadana_indeks: 0.3,
      saham_bluechip: 0.25,
      saham_teknologi: 0.15,
      kripto: 0.05,
    },
  },
  {
    id: 'agresif',
    label: 'Agresif',
    desc: '10% Emas · 15% Indeks · 20% Blue-Chip · 30% Tech · 25% Kripto',
    weights: {
      emas: 0.1,
      reksadana_indeks: 0.15,
      saham_bluechip: 0.2,
      saham_teknologi: 0.3,
      kripto: 0.25,
    },
  },
];

export const SCHOOL_OPTIONS: SchoolOption[] = [
  // PAUD / TK (3–5 thn)
  { id: 'paud_desa', level: 'PAUD', typeId: 'PAUD / TK Negeri', typeEn: 'Public Preschool', minGrade: 0, annualCost: 0, graduationBonus: { kecerdasan: 1 }, descId: 'Ramah lingkungan sekitar & bermain bersama.' },
  { id: 'paud_swasta', level: 'PAUD', typeId: 'TK Swasta / Agama', typeEn: 'Private / Faith Preschool', minGrade: 0, annualCost: 4, graduationBonus: { karisma: 1, integritas: 1 }, descId: 'Pembentukan karakter sejak dini.' },
  { id: 'paud_elit', level: 'PAUD', typeId: 'TK Elit (Anak Pejabat)', typeEn: 'Elite Preschool', minGrade: 0, annualCost: 28, graduationBonus: { karisma: 1, jaringan: 2 }, networkTag: 'Anak Pejabat & Pengusaha', networkPeerRole: 'pejabat', networkBonusOnEnroll: 2, descId: 'Lingkungan keluarga pejabat & pengusaha.' },
  { id: 'paud_inter', level: 'PAUD', typeId: 'TK Internasional (Montessori)', typeEn: 'International Preschool', minGrade: 0, annualCost: 45, graduationBonus: { kecerdasan: 2, jaringan: 2, karisma: 1 }, networkTag: 'Anak Diplomat & Ekspat', networkPeerRole: 'diplomat', networkBonusOnEnroll: 2, descId: 'Bilingual dengan keluarga ekspatriat & diplomat.' },
  // SD (6–12 thn)
  { id: 'sd_negeri', level: 'SD', typeId: 'SD Negeri Lokal', typeEn: 'Local Public', minGrade: 0, annualCost: 0, graduationBonus: { kecerdasan: 1 }, descId: 'Sekolah dasar negeri dekat rumah.' },
  { id: 'sd_unggulan', level: 'SD', typeId: 'SD Negeri Unggulan', typeEn: 'Top Public', minGrade: 55, annualCost: 0, graduationBonus: { kecerdasan: 2, jaringan: 1 }, descId: 'Akademik kuat & favorit daerah.' },
  { id: 'sd_swasta', level: 'SD', typeId: 'SD Swasta / Terpadu', typeEn: 'Private', minGrade: 0, annualCost: 6, graduationBonus: { karisma: 1, kecerdasan: 1, integritas: 1 }, descId: 'Ekskul aktif & fasilitas modern.' },
  { id: 'sd_elit', level: 'SD', typeId: 'SD Elit (Anak Pejabat)', typeEn: 'Elite Private', minGrade: 40, annualCost: 32, graduationBonus: { karisma: 2, jaringan: 3 }, networkTag: 'Anak Pejabat & Konglomerat', networkPeerRole: 'pejabat', networkBonusOnEnroll: 3, descId: 'Relasi erat keluarga elite & pengusaha.' },
  { id: 'sd_inter', level: 'SD', typeId: 'SD Internasional (IB/Cambridge)', typeEn: 'International School', minGrade: 45, annualCost: 60, graduationBonus: { kecerdasan: 2, jaringan: 3, karisma: 2 }, networkTag: 'Jaringan Global & Diplomat', networkPeerRole: 'diplomat', networkBonusOnEnroll: 3, descId: 'Kurikulum global & teman lintas negara.' },
  // SMP (13–15 thn)
  { id: 'smp_negeri', level: 'SMP', typeId: 'SMP Negeri Lokal', typeEn: 'Local Public', minGrade: 35, annualCost: 0, graduationBonus: { kecerdasan: 1 }, descId: 'Sekolah menengah negeri umum.' },
  { id: 'smp_unggulan', level: 'SMP', typeId: 'SMP Negeri Unggulan', typeEn: 'Top Public', minGrade: 70, annualCost: 0, graduationBonus: { kecerdasan: 3, integritas: 1, jaringan: 1 }, descId: 'Persaingan akademik & OSIS bergengsi.' },
  { id: 'smp_pesantren', level: 'SMP', typeId: 'Pesantren / Madrasah', typeEn: 'Boarding School (Pesantren)', minGrade: 30, annualCost: 8, graduationBonus: { integritas: 2, jaringan: 2 }, networkTag: 'Jaringan Tokoh & Santri', networkPeerRole: 'tokoh', networkBonusOnEnroll: 1, descId: 'Disiplin asrama & jejaring tokoh masyarakat.' },
  { id: 'smp_elit', level: 'SMP', typeId: 'SMP Swasta Elit (Anak Pejabat)', typeEn: 'Elite Private', minGrade: 50, annualCost: 42, graduationBonus: { jaringan: 3, karisma: 2 }, networkTag: 'Anak Pejabat & Pengusaha', networkPeerRole: 'pejabat', networkBonusOnEnroll: 3, descId: 'Lingkaran pertemanan elite nasional.' },
  { id: 'smp_inter', level: 'SMP', typeId: 'SMP Internasional (IB/Cambridge)', typeEn: 'International School', minGrade: 50, annualCost: 85, graduationBonus: { kecerdasan: 3, jaringan: 4, karisma: 2 }, networkTag: 'Jaringan Global & Diplomat', networkPeerRole: 'diplomat', networkBonusOnEnroll: 4, descId: 'Kurikulum IB/Cambridge & komunitas diplomat.' },
  // SMA / SMK (16–17 thn)
  { id: 'sma_negeri', level: 'SMA', typeId: 'SMA Negeri Lokal', typeEn: 'Local Public', minGrade: 35, annualCost: 0, graduationBonus: { kecerdasan: 1 }, descId: 'Jalur reguler menuju kuliah atau kerja.' },
  { id: 'sma_unggulan', level: 'SMA', typeId: 'SMA Negeri Unggulan', typeEn: 'Top Public', minGrade: 75, annualCost: 0, graduationBonus: { kecerdasan: 3, jaringan: 2 }, networkTag: 'Alumni Berpengaruh', networkPeerRole: 'tokoh', networkBonusOnEnroll: 2, descId: 'Lumbung alumni PTN top & pejabat muda.' },
  { id: 'sma_smk', level: 'SMA', typeId: 'Kejuruan (SMK)', typeEn: 'Vocational (SMK)', minGrade: 30, annualCost: 3, graduationBonus: { kesehatan: 1, modalEkonomi: 2 }, descId: 'Siap kerja & praktik keterampilan usaha.' },
  { id: 'sma_pesantren', level: 'SMA', typeId: 'Pesantren / MAN Unggulan', typeEn: 'Boarding School (Pesantren)', minGrade: 30, annualCost: 10, graduationBonus: { integritas: 2, jaringan: 2 }, networkTag: 'Jaringan Tokoh & Ulama', networkPeerRole: 'tokoh', networkBonusOnEnroll: 1, descId: 'Karakter kuat & jejaring ormas luas.' },
  { id: 'sma_taruna', level: 'SMA', typeId: 'SMA Taruna (Semi-Militer)', typeEn: 'Military-Prep High School', minGrade: 70, annualCost: 25, graduationBonus: { kesehatan: 2, integritas: 2, jaringan: 3 }, networkTag: 'Anak Perwira & Pejabat', networkPeerRole: 'pejabat', networkBonusOnEnroll: 3, descId: 'Bekal favorit Akmil, AAL, AAU & Akpol.' },
  { id: 'sma_elit', level: 'SMA', typeId: 'SMA Swasta Elit (Anak Pejabat)', typeEn: 'Elite Private', minGrade: 50, annualCost: 55, graduationBonus: { jaringan: 4, karisma: 2 }, networkTag: 'Anak Pejabat & Konglomerat', networkPeerRole: 'pengusaha', networkBonusOnEnroll: 4, descId: 'Koneksi kuat ke bisnis & elite politik.' },
  { id: 'sma_inter', level: 'SMA', typeId: 'SMA Internasional (IB/Cambridge)', typeEn: 'International School', minGrade: 55, annualCost: 110, graduationBonus: { kecerdasan: 3, jaringan: 5, karisma: 2 }, networkTag: 'Jaringan Global & Diplomat', networkPeerRole: 'diplomat', networkBonusOnEnroll: 5, descId: 'Jembatan ke kampus luar negeri & diplomat.' },
  // Universitas (S1)
  { id: 'uni_negeri', level: 'Universitas', typeId: 'PTN Umum', typeEn: 'State University', minGrade: 60, annualCost: 5, graduationBonus: { kecerdasan: 2, jaringan: 2 }, descId: 'Biaya terjangkau & jaringan alumni daerah.' },
  { id: 'uni_ternama', level: 'Universitas', typeId: 'PTN Top / Ternama', typeEn: 'Top State University', minGrade: 80, annualCost: 15, graduationBonus: { kecerdasan: 3, jaringan: 5 }, networkTag: 'Alumni Pejabat & Menteri', networkPeerRole: 'pejabat', networkBonusOnEnroll: 4, descId: 'Jejaring alumni di kementerian, MA, & BUMN.' },
  { id: 'uni_swasta', level: 'Universitas', typeId: 'PTS Swasta', typeEn: 'Private University', minGrade: 35, annualCost: 25, graduationBonus: { karisma: 1, jaringan: 2 }, descId: 'Terbuka luas & fleksibel untuk semua jurusan.' },
  { id: 'uni_elit', level: 'Universitas', typeId: 'PTS Elit / Kelas Internasional', typeEn: 'Elite Private / Intl Class', minGrade: 55, annualCost: 75, graduationBonus: { kecerdasan: 2, karisma: 2, jaringan: 5 }, networkTag: 'Anak Pengusaha & Eksekutif', networkPeerRole: 'pengusaha', networkBonusOnEnroll: 5, descId: 'Lingkungan bisnis, korporasi & keluarga elite.' },
  { id: 'uni_luar', level: 'Universitas', typeId: 'Universitas Luar Negeri', typeEn: 'Overseas University', minGrade: 75, annualCost: 200, graduationBonus: { kecerdasan: 4, jaringan: 6, popularitas: 2 }, networkTag: 'Jaringan Global & Diplomat', networkPeerRole: 'diplomat', networkBonusOnEnroll: 6, descId: 'Gelar global & relasi internasional kelas atas.' },
  // S2 (Magister — 2 tahun)
  { id: 's2_negeri', level: 'S2', typeId: 'Negeri (Dalam Negeri)', typeEn: 'Domestic Public Master', minGrade: 65, annualCost: 15, graduationBonus: { kecerdasan: 4, jaringan: 2, integritas: 1 } },
  { id: 's2_lpdp', level: 'S2', typeId: 'Beasiswa LPDP', typeEn: 'LPDP Scholarship Master', minGrade: 80, annualCost: 0, graduationBonus: { kecerdasan: 5, integritas: 2, jaringan: 4 }, networkTag: 'Jejaring Awardee LPDP', networkPeerRole: 'tokoh', networkBonusOnEnroll: 3 },
  { id: 's2_swasta', level: 'S2', typeId: 'Swasta / Eksekutif', typeEn: 'Executive Private Master', minGrade: 55, annualCost: 35, graduationBonus: { kecerdasan: 3, jaringan: 5, karisma: 1 }, networkTag: 'Eksekutif & Pengusaha', networkPeerRole: 'pengusaha', networkBonusOnEnroll: 3 },
  { id: 's2_luar', level: 'S2', typeId: 'Luar Negeri', typeEn: 'Overseas Master', minGrade: 75, annualCost: 220, graduationBonus: { kecerdasan: 6, jaringan: 6, popularitas: 2 }, networkTag: 'Jaringan Global & Diplomat', networkPeerRole: 'diplomat', networkBonusOnEnroll: 5 },
  // S3 (Doktor — 3 tahun)
  { id: 's3_negeri', level: 'S3', typeId: 'Negeri Riset', typeEn: 'Domestic Research PhD', minGrade: 70, annualCost: 20, graduationBonus: { kecerdasan: 6, integritas: 3, jaringan: 3 } },
  { id: 's3_lpdp', level: 'S3', typeId: 'Beasiswa LPDP Riset', typeEn: 'LPDP Research PhD', minGrade: 85, annualCost: 0, graduationBonus: { kecerdasan: 8, integritas: 4, popularitas: 3 }, networkTag: 'Jejaring Pakar Nasional', networkPeerRole: 'tokoh', networkBonusOnEnroll: 4 },
  { id: 's3_luar', level: 'S3', typeId: 'Luar Negeri (PhD)', typeEn: 'Overseas PhD', minGrade: 80, annualCost: 260, graduationBonus: { kecerdasan: 9, jaringan: 7, popularitas: 4 }, networkTag: 'Jaringan Global & Diplomat', networkPeerRole: 'diplomat', networkBonusOnEnroll: 6 },
];

export const MAJOR_CATEGORIES: Array<{
  id: MajorCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  bg: string;
}> = [
  {
    id: 'komputer_teknik',
    label: 'Komputer & Teknik',
    shortLabel: 'Komputer',
    description: 'Teknologi informasi, rekayasa, dan sistem digital',
    bg: '#DCECF9',
  },
  {
    id: 'hukum_politik',
    label: 'Hukum & Pemerintahan',
    shortLabel: 'Hukum',
    description: 'Ilmu hukum, politik, birokrasi, dan pertahanan',
    bg: '#FCE4DF',
  },
  {
    id: 'kesehatan_sains',
    label: 'Kesehatan & Pertanian',
    shortLabel: 'Kesehatan',
    description: 'Medis, layanan kesehatan, dan ketahanan pangan',
    bg: '#DCF2DC',
  },
  {
    id: 'ekonomi_sosial',
    label: 'Ekonomi, Sosial & Vokasi',
    shortLabel: 'Ekonomi',
    description: 'Bisnis, komunikasi publik, dan perhotelan',
    bg: '#FFF3CF',
  },
  {
    id: 'pendidikan_agama',
    label: 'Pendidikan & Agama',
    shortLabel: 'Pendidikan',
    description: 'Keguruan, pembinaan karakter, dan studi keagamaan',
    bg: '#EDE4F7',
  },
];

export const MAJORS: MajorOption[] = [
  // Komputer & Teknik
  { id: 'informatika', nameId: 'Teknik Informatika', nameEn: 'Informatics Engineering', minGrade: 62, bonus: { kecerdasan: 3 }, careerPathId: 'swasta', category: 'komputer_teknik' },
  { id: 'sistem_informasi', nameId: 'Sistem Informasi', nameEn: 'Information Systems', minGrade: 58, bonus: { kecerdasan: 2, jaringan: 1 }, careerPathId: 'swasta', category: 'komputer_teknik' },
  { id: 'sains_data', nameId: 'Sains Data & AI', nameEn: 'Data Science & AI', minGrade: 68, bonus: { kecerdasan: 3, modalEkonomi: 1 }, careerPathId: 'swasta', category: 'komputer_teknik' },
  { id: 'teknik', nameId: 'Teknik Sipil', nameEn: 'Civil Engineering', minGrade: 60, bonus: { kecerdasan: 2, jaringan: 1 }, careerPathId: 'profesional', category: 'komputer_teknik' },
  { id: 'teknik_elektro', nameId: 'Teknik Elektro', nameEn: 'Electrical Engineering', minGrade: 64, bonus: { kecerdasan: 3 }, careerPathId: 'profesional', category: 'komputer_teknik' },
  { id: 'teknik_mesin', nameId: 'Teknik Mesin', nameEn: 'Mechanical Engineering', minGrade: 60, bonus: { kecerdasan: 2, kesehatan: 1 }, careerPathId: 'profesional', category: 'komputer_teknik' },
  // Kesehatan & Pertanian
  { id: 'kedokteran', nameId: 'Kedokteran Umum', nameEn: 'General Medicine', minGrade: 80, bonus: { kesehatan: 2, popularitas: 1 }, careerPathId: 'profesional', category: 'kesehatan_sains' },
  { id: 'kedokteran_gigi', nameId: 'Kedokteran Gigi', nameEn: 'Dentistry', minGrade: 76, bonus: { kesehatan: 2, karisma: 1 }, careerPathId: 'profesional', category: 'kesehatan_sains' },
  { id: 'farmasi', nameId: 'Farmasi & Apoteker', nameEn: 'Pharmacy', minGrade: 70, bonus: { kesehatan: 2, kecerdasan: 1 }, careerPathId: 'profesional', category: 'kesehatan_sains' },
  { id: 'keperawatan', nameId: 'Keperawatan', nameEn: 'Nursing', minGrade: 58, bonus: { kesehatan: 2, integritas: 1 }, careerPathId: 'profesional', category: 'kesehatan_sains' },
  { id: 'kesehatan_masyarakat', nameId: 'Gizi & Kesehatan Masyarakat', nameEn: 'Nutrition & Public Health', minGrade: 56, bonus: { kesehatan: 1, popularitas: 1, integritas: 1 }, careerPathId: 'pns', category: 'kesehatan_sains' },
  { id: 'pertanian', nameId: 'Pertanian / Agribisnis', nameEn: 'Agriculture / Agribusiness', minGrade: 45, bonus: { jaringan: 1, kesehatan: 1 }, careerPathId: 'pns', category: 'kesehatan_sains' },
  // Hukum & Pemerintahan
  { id: 'hukum', nameId: 'Ilmu Hukum', nameEn: 'Law', minGrade: 65, bonus: { integritas: 2, kecerdasan: 1 }, careerPathId: 'profesional', category: 'hukum_politik' },
  { id: 'politik', nameId: 'Ilmu Politik & Pemerintahan', nameEn: 'Political Science & Governance', minGrade: 60, bonus: { jaringan: 2, karisma: 1 }, careerPathId: 'lsm', category: 'hukum_politik' },
  { id: 'hubungan_internasional', nameId: 'Hubungan Internasional', nameEn: 'International Relations', minGrade: 66, bonus: { jaringan: 2, popularitas: 1 }, careerPathId: 'pns', category: 'hukum_politik' },
  { id: 'militer', nameId: 'Militer (Akademi Pertahanan)', nameEn: 'Military Academy', minGrade: 70, bonus: { kesehatan: 2, integritas: 1 }, careerPathId: 'pns', category: 'hukum_politik' },
  // Ekonomi, Sosial & Vokasi
  { id: 'ekonomi', nameId: 'Manajemen & Bisnis', nameEn: 'Management & Business', minGrade: 55, bonus: { modalEkonomi: 2, jaringan: 1 }, careerPathId: 'pengusaha', category: 'ekonomi_sosial' },
  { id: 'akuntansi', nameId: 'Akuntansi', nameEn: 'Accounting', minGrade: 60, bonus: { integritas: 2, modalEkonomi: 1 }, careerPathId: 'profesional', category: 'ekonomi_sosial' },
  { id: 'ilmu_ekonomi', nameId: 'Ilmu Ekonomi', nameEn: 'Economics', minGrade: 62, bonus: { kecerdasan: 2, modalEkonomi: 1 }, careerPathId: 'profesional', category: 'ekonomi_sosial' },
  { id: 'komunikasi', nameId: 'Ilmu Komunikasi', nameEn: 'Communication Science', minGrade: 50, bonus: { popularitas: 2, karisma: 1 }, careerPathId: 'swasta', category: 'ekonomi_sosial' },
  { id: 'psikologi', nameId: 'Psikologi', nameEn: 'Psychology', minGrade: 58, bonus: { karisma: 2, integritas: 1 }, careerPathId: 'profesional', category: 'ekonomi_sosial' },
  { id: 'tataboga', nameId: 'Tata Boga & Perhotelan', nameEn: 'Culinary & Hospitality', minGrade: 45, bonus: { karisma: 2, modalEkonomi: 1 }, careerPathId: 'swasta', category: 'ekonomi_sosial' },
  // Pendidikan & Agama
  { id: 'pendidikan', nameId: 'Pendidikan / Keguruan', nameEn: 'Education / Teaching', minGrade: 50, bonus: { integritas: 2, kecerdasan: 1 }, careerPathId: 'profesional', category: 'pendidikan_agama' },
  { id: 'sastra', nameId: 'Sastra & Bahasa', nameEn: 'Literature & Languages', minGrade: 50, bonus: { karisma: 1, popularitas: 2 }, careerPathId: 'swasta', category: 'pendidikan_agama' },
  { id: 'agama', nameId: 'Agama / Syariah', nameEn: 'Islamic / Sharia Studies', minGrade: 45, bonus: { integritas: 2, jaringan: 1 }, careerPathId: 'lsm', category: 'pendidikan_agama' },
];

export const MAJOR_DEGREES: Record<
  string,
  { s1Suffix: string; s2Suffix: string; s1Label: string; s2Label: string }
> = {
  // Komputer & Teknik
  informatika: { s1Suffix: 'S.Kom.', s2Suffix: 'M.Kom.', s1Label: 'Sarjana Komputer', s2Label: 'Magister Komputer' },
  sistem_informasi: { s1Suffix: 'S.Kom.', s2Suffix: 'M.MSI.', s1Label: 'Sarjana Sistem Informasi', s2Label: 'Magister Sistem Informasi' },
  sains_data: { s1Suffix: 'S.Si.', s2Suffix: 'M.Sc.', s1Label: 'Sarjana Sains Data', s2Label: 'Master of Science' },
  teknik: { s1Suffix: 'S.T.', s2Suffix: 'M.T.', s1Label: 'Sarjana Teknik Sipil', s2Label: 'Magister Teknik' },
  teknik_elektro: { s1Suffix: 'S.T.', s2Suffix: 'M.T.', s1Label: 'Sarjana Teknik Elektro', s2Label: 'Magister Teknik' },
  teknik_mesin: { s1Suffix: 'S.T.', s2Suffix: 'M.T.', s1Label: 'Sarjana Teknik Mesin', s2Label: 'Magister Teknik' },
  // Kesehatan & Pertanian
  kedokteran: { s1Suffix: 'S.Ked.', s2Suffix: 'M.Kes.', s1Label: 'Sarjana Kedokteran', s2Label: 'Magister Kesehatan' },
  kedokteran_gigi: { s1Suffix: 'S.KG.', s2Suffix: 'M.KG.', s1Label: 'Sarjana Kedokteran Gigi', s2Label: 'Magister Kedokteran Gigi' },
  farmasi: { s1Suffix: 'S.Farm.', s2Suffix: 'M.Farm.', s1Label: 'Sarjana Farmasi', s2Label: 'Magister Farmasi' },
  keperawatan: { s1Suffix: 'S.Kep.', s2Suffix: 'M.Kep.', s1Label: 'Sarjana Keperawatan', s2Label: 'Magister Keperawatan' },
  kesehatan_masyarakat: { s1Suffix: 'S.K.M.', s2Suffix: 'M.K.M.', s1Label: 'Sarjana Kesehatan Masyarakat', s2Label: 'Magister Kesehatan Masyarakat' },
  pertanian: { s1Suffix: 'S.P.', s2Suffix: 'M.P.', s1Label: 'Sarjana Pertanian', s2Label: 'Magister Pertanian' },
  // Hukum & Pemerintahan
  hukum: { s1Suffix: 'S.H.', s2Suffix: 'M.H.', s1Label: 'Sarjana Hukum', s2Label: 'Magister Hukum' },
  politik: { s1Suffix: 'S.IP.', s2Suffix: 'M.Si.', s1Label: 'Sarjana Ilmu Politik', s2Label: 'Magister Sains' },
  hubungan_internasional: { s1Suffix: 'S.Hub.Int.', s2Suffix: 'M.Si.', s1Label: 'Sarjana Hubungan Internasional', s2Label: 'Magister Sains' },
  militer: { s1Suffix: 'S.Tr.(Han).', s2Suffix: 'M.Han.', s1Label: 'Sarjana Terapan Pertahanan', s2Label: 'Magister Pertahanan' },
  // Ekonomi, Sosial & Vokasi
  ekonomi: { s1Suffix: 'S.E.', s2Suffix: 'M.M.', s1Label: 'Sarjana Ekonomi', s2Label: 'Magister Manajemen' },
  akuntansi: { s1Suffix: 'S.Ak.', s2Suffix: 'M.Ak.', s1Label: 'Sarjana Akuntansi', s2Label: 'Magister Akuntansi' },
  ilmu_ekonomi: { s1Suffix: 'S.E.', s2Suffix: 'M.E.', s1Label: 'Sarjana Ilmu Ekonomi', s2Label: 'Magister Ilmu Ekonomi' },
  komunikasi: { s1Suffix: 'S.I.Kom.', s2Suffix: 'M.I.Kom.', s1Label: 'Sarjana Ilmu Komunikasi', s2Label: 'Magister Ilmu Komunikasi' },
  psikologi: { s1Suffix: 'S.Psi.', s2Suffix: 'M.Psi.', s1Label: 'Sarjana Psikologi', s2Label: 'Magister Psikologi' },
  tataboga: { s1Suffix: 'S.Tr.Par.', s2Suffix: 'M.Par.', s1Label: 'Sarjana Terapan Pariwisata', s2Label: 'Magister Pariwisata' },
  // Pendidikan & Agama
  pendidikan: { s1Suffix: 'S.Pd.', s2Suffix: 'M.Pd.', s1Label: 'Sarjana Pendidikan', s2Label: 'Magister Pendidikan' },
  sastra: { s1Suffix: 'S.S.', s2Suffix: 'M.Hum.', s1Label: 'Sarjana Sastra', s2Label: 'Magister Humaniora' },
  agama: { s1Suffix: 'S.Ag.', s2Suffix: 'M.Ag.', s1Label: 'Sarjana Agama', s2Label: 'Magister Agama' },
};

export const CAMPUS_ORGS: CampusOrgOption[] = [
  { id: 'bem', nameId: 'BEM Universitas', nameEn: 'Student Executive Board (BEM)', reqStat: 'grade', reqVal: 60, bonus: { popularitas: 2, jaringan: 2 }, trackId: 'Ketua BEM' },
  { id: 'olahraga', nameId: 'UKM Olahraga', nameEn: 'Sports Club', reqStat: 'kesehatan', reqVal: 50, bonus: { kesehatan: 1, karisma: 1 }, trackId: 'Kapten Tim' },
  { id: 'seni', nameId: 'UKM Seni dan Budaya', nameEn: 'Arts & Culture Club', reqStat: 'karisma', reqVal: 40, bonus: { karisma: 2, popularitas: 1 }, trackId: 'Kampanye & Pidato' },
  { id: 'agama', nameId: 'Organisasi Keagamaan', nameEn: 'Religious Organization', reqStat: 'integritas', reqVal: 40, bonus: { integritas: 2, jaringan: 1 }, trackId: 'Ormas & DPR' },
  { id: 'partai_mhs', nameId: 'Partai Mahasiswa', nameEn: 'Student Political Party', reqStat: 'jaringan', reqVal: 50, bonus: { jaringan: 3, popularitas: 1 }, trackId: 'Kader Partai' },
];

export const WORK_PATHS: Record<
  Exclude<WorkPathId, 'none'>,
  {
    nameId: string;
    nameEn: string;
    reqDegree: boolean;
    minGrade?: number;
    minCash?: number;
    baseSalary: number;
    bonusStat: string;
  }
> = {
  swasta: {
    nameId: 'Pegawai Swasta',
    nameEn: 'Private Employee',
    reqDegree: true,
    baseSalary: 90,
    bonusStat: 'Jaringan +1/thn',
  },
  pns: {
    nameId: 'PNS',
    nameEn: 'Civil Servant (PNS)',
    reqDegree: true,
    minGrade: 60,
    baseSalary: 78,
    bonusStat: 'Integritas +1, Jaringan +1',
  },
  pengusaha: {
    nameId: 'Pengusaha',
    nameEn: 'Entrepreneur',
    reqDegree: false,
    minCash: 40,
    baseSalary: 0,
    bonusStat: 'Modal ekonomi +2',
  },
  profesional: {
    nameId: 'Profesional',
    nameEn: 'Licensed Professional',
    reqDegree: true,
    baseSalary: 145,
    bonusStat: 'Sesuai jurusan kuliah',
  },
  lsm: {
    nameId: 'Aktivis LSM',
    nameEn: 'NGO Activist',
    reqDegree: true,
    baseSalary: 48,
    bonusStat: 'Popularitas +2, Integritas +1',
  },
};

export type JobEducationReq = 'none' | 'SD' | 'SMP' | 'SMA' | 'S1' | 'S2' | 'S3';

export interface JobCatalogItem {
  id: string;
  nameId: string;
  category: 'umum' | 'kantoran';
  workPath: Exclude<WorkPathId, 'none' | 'pengusaha' | 'pns'>;
  minEdu: JobEducationReq;
  /** Kosong/tidak diisi = terbuka untuk semua jurusan */
  reqMajors?: string[];
  salary: number; // Rp juta / tahun
  bonusLabel: string;
  desc: string;
  statBoost?: Partial<Stats>;
}

export const JOB_CATALOG: JobCatalogItem[] = [
  // === PEKERJAAN UMUM (Bisa diambil kapan saja tanpa wajib kuliah) ===
  {
    id: 'tukang_masak',
    nameId: 'Tukang Masak / Koki Dapur',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SD',
    salary: 34,
    bonusLabel: 'Kesehatan +1 · Karisma +1',
    desc: 'Mengolah masakan di rumah makan, katering, atau warung kuliner.',
    statBoost: { kesehatan: 1, karisma: 1 },
  },
  {
    id: 'barista_pelayan',
    nameId: 'Barista & Pramusaji',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SMP',
    salary: 30,
    bonusLabel: 'Karisma +1 · Jaringan +1',
    desc: 'Melayani pelanggan di kedai kopi, kafe, atau restoran.',
    statBoost: { karisma: 1, jaringan: 1 },
  },
  {
    id: 'kurir_ojek',
    nameId: 'Pengemudi Ojek / Kurir Paket',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SMP',
    salary: 38,
    bonusLabel: 'Kesehatan +1 · Populer +1',
    desc: 'Mengantar penumpang dan paket harian ke seluruh penjuru kota.',
    statBoost: { kesehatan: 1, popularitas: 1 },
  },
  {
    id: 'kasir_toko',
    nameId: 'Kasir & Pramuniaga',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SMA',
    salary: 36,
    bonusLabel: 'Integritas +1 · Karisma +1',
    desc: 'Mengelola transaksi dan pelayanan di minimarket atau toko ritel.',
    statBoost: { integritas: 1, karisma: 1 },
  },
  {
    id: 'teknisi_bengkel',
    nameId: 'Teknisi Bengkel & Servis',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SMA',
    salary: 42,
    bonusLabel: 'Kecerdasan +1 · Kesehatan +1',
    desc: 'Perbaikan kendaraan, kelistrikan, AC, atau peralatan rumah tangga.',
    statBoost: { kecerdasan: 1, kesehatan: 1 },
  },
  {
    id: 'satpam_keamanan',
    nameId: 'Petugas Keamanan (Satpam)',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SMA',
    salary: 38,
    bonusLabel: 'Kesehatan +1 · Integritas +1',
    desc: 'Menjaga keamanan gedung, perumahan, bank, atau area usaha.',
    statBoost: { kesehatan: 1, integritas: 1 },
  },
  {
    id: 'admin_gudang',
    nameId: 'Admin Gudang & Logistik',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SMA',
    salary: 44,
    bonusLabel: 'Kecerdasan +1 · Jaringan +1',
    desc: 'Mencatat stok barang masuk-keluar serta pengiriman ekspedisi.',
    statBoost: { kecerdasan: 1, jaringan: 1 },
  },
  {
    id: 'staf_kantor_sma',
    nameId: 'Staf Kantoran / Customer Service',
    category: 'umum',
    workPath: 'swasta',
    minEdu: 'SMA',
    salary: 48,
    bonusLabel: 'Karisma +1 · Jaringan +1',
    desc: 'Posisi administrasi awal dan layanan pelanggan di kantor swasta.',
    statBoost: { karisma: 1, jaringan: 1 },
  },

  // === PEKERJAAN KANTORAN & PROFESI (Sesuai Pendidikan & Jurusan Kuliah) ===
  {
    id: 'advokat',
    nameId: 'Advokat / Pengacara',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['hukum'],
    salary: 165,
    bonusLabel: 'Integritas +1 · Jaringan +2',
    desc: 'Membela klien di pengadilan serta memberi pendampingan hukum profesional.',
    statBoost: { integritas: 1, jaringan: 2 },
  },
  {
    id: 'legal_corp',
    nameId: 'Konsultan Hukum Perusahaan',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['hukum'],
    salary: 135,
    bonusLabel: 'Kecerdasan +1 · Jaringan +1',
    desc: 'Menyusun kontrak bisnis, kepatuhan regulasi, dan urusan hukum korporat.',
    statBoost: { kecerdasan: 1, jaringan: 1 },
  },
  {
    id: 'notaris',
    nameId: 'Notaris / PPAT',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S2',
    reqMajors: ['hukum'],
    salary: 240,
    bonusLabel: 'Integritas +2 · Jaringan +2',
    desc: 'Membuat akta otentik pendirian usaha, perjanjian, dan jual beli tanah.',
    statBoost: { integritas: 2, jaringan: 2 },
  },
  {
    id: 'guru_sekolah',
    nameId: 'Guru Sekolah (SD/SMP/SMA)',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['pendidikan', 'agama', 'komunikasi', 'pertanian', 'ekonomi', 'sastra', 'psikologi'],
    salary: 72,
    bonusLabel: 'Integritas +2 · Populer +1',
    desc: 'Mendidik generasi muda dan membina kegiatan belajar di sekolah.',
    statBoost: { integritas: 2, popularitas: 1 },
  },
  {
    id: 'dosen_univ',
    nameId: 'Dosen Universitas',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S2',
    salary: 135,
    bonusLabel: 'Kecerdasan +2 · Integritas +2',
    desc: 'Mengajar mahasiswa, membimbing skripsi, serta melakukan riset ilmiah.',
    statBoost: { kecerdasan: 2, integritas: 2 },
  },
  {
    id: 'profesor_peneliti',
    nameId: 'Peneliti Utama / Profesor',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S3',
    salary: 230,
    bonusLabel: 'Kecerdasan +3 · Populer +2',
    desc: 'Memimpin riset strategis nasional dan publikasi ilmiah tingkat tinggi.',
    statBoost: { kecerdasan: 3, popularitas: 2 },
  },
  {
    id: 'dokter_umum',
    nameId: 'Dokter Umum',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['kedokteran'],
    salary: 185,
    bonusLabel: 'Kesehatan +2 · Populer +2',
    desc: 'Melayani pasien di klinik, puskesmas, maupun rumah sakit daerah.',
    statBoost: { kesehatan: 2, popularitas: 2 },
  },
  {
    id: 'dokter_spesialis',
    nameId: 'Dokter Spesialis',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S2',
    reqMajors: ['kedokteran'],
    salary: 360,
    bonusLabel: 'Kesehatan +2 · Jaringan +2',
    desc: 'Dokter ahli dengan praktik spesialis di rumah sakit besar.',
    statBoost: { kesehatan: 2, jaringan: 2 },
  },
  {
    id: 'dokter_gigi',
    nameId: 'Dokter Gigi',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['kedokteran_gigi'],
    salary: 170,
    bonusLabel: 'Kesehatan +2 · Karisma +1',
    desc: 'Melayani kesehatan gigi dan mulut di klinik atau rumah sakit.',
    statBoost: { kesehatan: 2, karisma: 1 },
  },
  {
    id: 'apoteker_rs',
    nameId: 'Apoteker / Farmasi Klinis',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['farmasi'],
    salary: 120,
    bonusLabel: 'Kesehatan +2 · Kecerdasan +1',
    desc: 'Mengelola racikan obat, mutu farmasi, dan edukasi pasien di RS atau apotek.',
    statBoost: { kesehatan: 2, kecerdasan: 1 },
  },
  {
    id: 'perawat_klinis',
    nameId: 'Perawat / Tenaga Medis',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['keperawatan', 'kesehatan_masyarakat'],
    salary: 88,
    bonusLabel: 'Kesehatan +2 · Integritas +2',
    desc: 'Merawat pasien rawat inap, IGD, dan layanan kesehatan masyarakat.',
    statBoost: { kesehatan: 2, integritas: 2 },
  },
  {
    id: 'insinyur_sipil',
    nameId: 'Insinyur Sipil / Elektro / Mesin',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['teknik', 'teknik_elektro', 'teknik_mesin'],
    salary: 130,
    bonusLabel: 'Kecerdasan +2 · Jaringan +1',
    desc: 'Merancang dan mengawasi proyek konstruksi, kelistrikan, atau mesin industri.',
    statBoost: { kecerdasan: 2, jaringan: 1 },
  },
  {
    id: 'arsitek',
    nameId: 'Arsitek & Perancang Kota',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['teknik', 'teknik_mesin'],
    salary: 150,
    bonusLabel: 'Kecerdasan +2 · Karisma +1',
    desc: 'Membuat desain hunian, perkantoran, serta tata ruang perkotaan.',
    statBoost: { kecerdasan: 2, karisma: 1 },
  },
  {
    id: 'software_eng',
    nameId: 'Software Engineer / Programmer',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    reqMajors: ['informatika', 'sistem_informasi', 'sains_data', 'teknik_elektro'],
    salary: 155,
    bonusLabel: 'Kecerdasan +2 · Jaringan +1',
    desc: 'Membangun aplikasi, sistem perbankan, dan layanan digital nasional.',
    statBoost: { kecerdasan: 2, jaringan: 1 },
  },
  {
    id: 'data_analyst',
    nameId: 'Data Analyst & Spesialis TI',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    reqMajors: ['informatika', 'sistem_informasi', 'sains_data', 'ekonomi', 'ilmu_ekonomi'],
    salary: 145,
    bonusLabel: 'Kecerdasan +2 · Karisma +1',
    desc: 'Mengolah data bisnis untuk membantu keputusan manajemen perusahaan.',
    statBoost: { kecerdasan: 2, karisma: 1 },
  },
  {
    id: 'akuntan_publik',
    nameId: 'Akuntan Publik / Auditor',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['akuntansi', 'ekonomi', 'ilmu_ekonomi'],
    salary: 125,
    bonusLabel: 'Integritas +2 · Kecerdasan +1',
    desc: 'Menyusun laporan keuangan, pajak perusahaan, serta audit pembukuan.',
    statBoost: { integritas: 2, kecerdasan: 1 },
  },
  {
    id: 'analis_keuangan',
    nameId: 'Analis Keuangan & Bankir',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    reqMajors: ['ekonomi', 'akuntansi', 'ilmu_ekonomi'],
    salary: 140,
    bonusLabel: 'Jaringan +2 · Kecerdasan +1',
    desc: 'Bekerja di bank nasional, perusahaan sekuritas, atau pembiayaan.',
    statBoost: { jaringan: 2, kecerdasan: 1 },
  },
  {
    id: 'manajer_hrd',
    nameId: 'Staf HRD / Pemasaran',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    reqMajors: ['ekonomi', 'komunikasi', 'psikologi'],
    salary: 108,
    bonusLabel: 'Karisma +2 · Jaringan +1',
    desc: 'Mengelola rekrutmen karyawan, kampanye merek, dan hubungan klien.',
    statBoost: { karisma: 2, jaringan: 1 },
  },
  {
    id: 'jurnalis_media',
    nameId: 'Jurnalis & Produser Media',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    reqMajors: ['komunikasi', 'politik', 'sastra', 'hubungan_internasional'],
    salary: 86,
    bonusLabel: 'Populer +2 · Jaringan +1',
    desc: 'Meliput berita nasional, wawancara tokoh, dan produksi program.',
    statBoost: { popularitas: 2, jaringan: 1 },
  },
  {
    id: 'humas_korporat',
    nameId: 'Spesialis Humas / Public Relations',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    reqMajors: ['komunikasi', 'psikologi', 'sastra', 'hubungan_internasional'],
    salary: 98,
    bonusLabel: 'Karisma +2 · Populer +1',
    desc: 'Menjaga citra perusahaan, siaran pers, dan komunikasi krisis.',
    statBoost: { karisma: 2, popularitas: 1 },
  },
  {
    id: 'analis_kebijakan',
    nameId: 'Analis Kebijakan / Konsultan Politik',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['politik', 'hubungan_internasional', 'ilmu_ekonomi'],
    salary: 112,
    bonusLabel: 'Jaringan +2 · Kecerdasan +1',
    desc: 'Menyusun kajian kebijakan publik, survei opini, dan strategi daerah.',
    statBoost: { jaringan: 2, kecerdasan: 1 },
  },
  {
    id: 'aktivis_lsm',
    nameId: 'Peneliti & Aktivis LSM',
    category: 'kantoran',
    workPath: 'lsm',
    minEdu: 'S1',
    reqMajors: ['politik', 'hubungan_internasional', 'komunikasi', 'agama', 'hukum', 'kesehatan_masyarakat', 'psikologi'],
    salary: 62,
    bonusLabel: 'Populer +2 · Integritas +2',
    desc: 'Advokasi masyarakat sipil, lingkungan hidup, dan pengawasan publik.',
    statBoost: { popularitas: 2, integritas: 2 },
  },
  {
    id: 'chef_hotel',
    nameId: 'Chef Eksekutif / Koki Hotel',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['tataboga'],
    salary: 120,
    bonusLabel: 'Karisma +2 · Populer +1',
    desc: 'Memimpin dapur hotel berbintang dan meracik menu restoran utama.',
    statBoost: { karisma: 2, popularitas: 1 },
  },
  {
    id: 'manajer_resto',
    nameId: 'Manajer Restoran & Perhotelan',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    reqMajors: ['tataboga', 'ekonomi'],
    salary: 105,
    bonusLabel: 'Jaringan +1 · Karisma +1',
    desc: 'Mengelola operasional jaringan restoran, katering besar, atau hotel.',
    statBoost: { jaringan: 1, karisma: 1 },
  },
  {
    id: 'ahli_agronomi',
    nameId: 'Ahli Agronomi & Konsultan Pangan',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['pertanian'],
    salary: 90,
    bonusLabel: 'Kesehatan +1 · Jaringan +2',
    desc: 'Pendampingan perkebunan, ketahanan pangan, dan agribisnis modern.',
    statBoost: { kesehatan: 1, jaringan: 2 },
  },
  {
    id: 'konsultan_syariah',
    nameId: 'Pengajar & Konsultan Syariah',
    category: 'kantoran',
    workPath: 'lsm',
    minEdu: 'S1',
    reqMajors: ['agama'],
    salary: 82,
    bonusLabel: 'Integritas +2 · Populer +1',
    desc: 'Membina majelis pendidikan, lembaga zakat, dan perbankan syariah.',
    statBoost: { integritas: 2, popularitas: 1 },
  },
  {
    id: 'analis_pertahanan',
    nameId: 'Analis Keamanan & Strategis',
    category: 'kantoran',
    workPath: 'profesional',
    minEdu: 'S1',
    reqMajors: ['militer', 'politik'],
    salary: 118,
    bonusLabel: 'Kecerdasan +2 · Jaringan +1',
    desc: 'Kajian keamanan nasional, manajemen risiko, dan konsultasi strategis.',
    statBoost: { kecerdasan: 2, jaringan: 1 },
  },
  {
    id: 'staf_eksekutif_s1',
    nameId: 'Staf Kantoran / Eksekutif Junior',
    category: 'kantoran',
    workPath: 'swasta',
    minEdu: 'S1',
    salary: 86,
    bonusLabel: 'Jaringan +1 · Karisma +1',
    desc: 'Posisi kantoran umum untuk lulusan S1 dari semua jurusan.',
    statBoost: { jaringan: 1, karisma: 1 },
  },
];

export const BUSINESS_CATALOG: Record<
  BusinessTier,
  {
    labelId: string;
    labelEn: string;
    capital: number;
    baseProfit: number;
    risk: number;
    types: string[];
  }
> = {
  kecil: {
    labelId: 'Usaha Kecil',
    labelEn: 'Small Business',
    capital: 35,
    baseProfit: 18,
    risk: 0.1,
    types: ['Warung', 'Toko Kelontong', 'Bengkel', 'Laundry', 'Konter HP'],
  },
  menengah: {
    labelId: 'Usaha Menengah',
    labelEn: 'Medium Business',
    capital: 220,
    baseProfit: 75,
    risk: 0.18,
    types: ['Restoran', 'Kafe', 'Rental Mobil', 'Kos-kosan', 'Travel'],
  },
  besar: {
    labelId: 'Usaha Besar',
    labelEn: 'Large Enterprise',
    capital: 1200,
    baseProfit: 340,
    risk: 0.25,
    types: [
      'Perkebunan Sawit',
      'Tambang',
      'Pabrik',
      'Logistik',
      'Properti',
      'Kontraktor Proyek Pemerintah',
    ],
  },
  digital: {
    labelId: 'Usaha Digital',
    labelEn: 'Digital Venture',
    capital: 90,
    baseProfit: 52,
    risk: 0.22,
    types: ['Toko Online', 'Jasa Aplikasi', 'Konten Kreator'],
  },
};

export interface CollegeSideJob {
  id: string;
  nameId: string;
  salary: number; // Rp juta / tahun
  bonusLabel: string;
  statDelta: Partial<Stats>;
  modalEkonomiDelta?: number;
  collegeOnly?: boolean;
  minGrade?: number;
  reqNote: string;
}

export const COLLEGE_SIDE_JOBS: CollegeSideJob[] = [
  {
    id: 'barista',
    nameId: 'Barista / Kru Kafe',
    salary: 18,
    bonusLabel: 'Karisma +1, Jaringan +1',
    statDelta: { karisma: 1, jaringan: 1 },
    reqNote: 'Fleksibel saat kuliah',
  },
  {
    id: 'tutor',
    nameId: 'Guru Les / Asisten Lab',
    salary: 24,
    bonusLabel: 'Cerdas +2, Integritas +1',
    statDelta: { kecerdasan: 2, integritas: 1 },
    minGrade: 65,
    reqNote: 'Nilai min. 65',
  },
  {
    id: 'freelance',
    nameId: 'Freelancer Desain / IT / Konten',
    salary: 32,
    bonusLabel: 'Cerdas +1, Modal Ekon. +1',
    statDelta: { kecerdasan: 1 },
    modalEkonomiDelta: 1,
    minGrade: 60,
    reqNote: 'Nilai min. 60',
  },
  {
    id: 'driver',
    nameId: 'Mitra Ojek / Kurir Online',
    salary: 22,
    bonusLabel: 'Jaringan +1, Kesehatan -1',
    statDelta: { jaringan: 1, kesehatan: -1 },
    reqNote: 'Jam kerja bebas',
  },
  {
    id: 'eo_sales',
    nameId: 'Crew Event / Sales Part-Time',
    salary: 26,
    bonusLabel: 'Karisma +2, Populer +1',
    statDelta: { karisma: 2, popularitas: 1 },
    reqNote: 'Melatih komunikasi',
  },
  {
    id: 'magang',
    nameId: 'Magang Berbayar Kantor / Startup',
    salary: 28,
    bonusLabel: 'Jaringan +2, Cerdas +1',
    statDelta: { jaringan: 2, kecerdasan: 1 },
    collegeOnly: true,
    reqNote: 'Khusus mahasiswa aktif',
  },
];

export const BUSINESS_TIER_CONFIG: Record<
  BusinessTier,
  {
    startEmployees: number;
    maxEmployees: number;
    hireCost: number; // Rp jt per karyawan (biaya rekrut & pelatihan)
    profitPerEmployee: number; // tambahan laba bersih Rp jt/thn per karyawan
    nextTier: Exclude<BusinessTier, 'kecil' | 'digital'> | null;
    upgradeCost: number; // Rp jt
    managePromoCost: number;
    manageQualityCost: number;
  }
> = {
  kecil: {
    startEmployees: 2,
    maxEmployees: 8,
    hireCost: 2,
    profitPerEmployee: 3,
    nextTier: 'menengah',
    upgradeCost: 160,
    managePromoCost: 5,
    manageQualityCost: 4,
  },
  menengah: {
    startEmployees: 8,
    maxEmployees: 30,
    hireCost: 4,
    profitPerEmployee: 6,
    nextTier: 'besar',
    upgradeCost: 850,
    managePromoCost: 20,
    manageQualityCost: 15,
  },
  besar: {
    startEmployees: 25,
    maxEmployees: 120,
    hireCost: 6,
    profitPerEmployee: 12,
    nextTier: null,
    upgradeCost: 0,
    managePromoCost: 60,
    manageQualityCost: 45,
  },
  digital: {
    startEmployees: 4,
    maxEmployees: 25,
    hireCost: 4,
    profitPerEmployee: 7,
    nextTier: 'menengah',
    upgradeCost: 130,
    managePromoCost: 12,
    manageQualityCost: 10,
  },
};

export const BUSINESS_UPGRADE_CHAINS: Record<string, string> = {
  // Usaha Kecil -> Menengah -> Besar
  'Warung': 'Supermarket',
  'Supermarket': 'Mall',
  'Toko Kelontong': 'Minimarket & Swalayan',
  'Minimarket & Swalayan': 'Pusat Grosir & Retail',
  'Bengkel': 'Bengkel Resmi & Dealer',
  'Bengkel Resmi & Dealer': 'Showroom & Servis Terpadu',
  'Laundry': 'Laundry Industri & Dry Clean',
  'Laundry Industri & Dry Clean': 'Pabrik Garmen & Tekstil',
  'Konter HP': 'Toko Elektronik & Gadget',
  'Toko Elektronik & Gadget': 'Distributor Teknologi Nasional',
  // Usaha Menengah -> Besar
  'Restoran': 'Grup Restoran & Hotel',
  'Kafe': 'Pabrik F&B & Franchise Nasional',
  'Rental Mobil': 'Armada Logistik Nasional',
  'Kos-kosan': 'Apartemen & Properti',
  'Travel': 'Grup Hotel & Pariwisata',
  // Usaha Digital -> Menengah -> Besar
  'Toko Online': 'Marketplace & E-Commerce',
  'Marketplace & E-Commerce': 'Ekosistem Super-App Nasional',
  'Jasa Aplikasi': 'Software House',
  'Software House': 'Perusahaan Teknologi Nasional',
  'Konten Kreator': 'Agensi Media & Produksi',
  'Agensi Media & Produksi': 'Grup Media & Penyiaran',
};

export const POLITICAL_LADDER = [
  { level: 0, titleId: 'Warga Sipil', titleEn: 'Private Citizen', salary: 0, reqNet: 0, reqPop: 0 },
  { level: 1, titleId: 'Kader Partai', titleEn: 'Party Cadre', salary: 0, reqNet: 30, reqPop: 0 },
  { level: 2, titleId: 'Pengurus DPC', titleEn: 'Branch Board (DPC)', salary: 36, reqNet: 50, reqPop: 40 },
  { level: 3, titleId: 'Anggota DPRD Kab/Kota', titleEn: 'Regency DPRD Member', salary: 240, reqNet: 35, reqPop: 30 },
  { level: 4, titleId: 'Bupati / Wali Kota', titleEn: 'Regent / Mayor', salary: 360, reqNet: 45, reqPop: 40 },
  { level: 5, titleId: 'Anggota DPRD Provinsi', titleEn: 'Provincial DPRD Member', salary: 320, reqNet: 50, reqPop: 42 },
  { level: 6, titleId: 'Gubernur', titleEn: 'Governor', salary: 520, reqNet: 60, reqPop: 52 },
  { level: 7, titleId: 'Anggota DPR RI', titleEn: 'House Member (DPR RI)', salary: 680, reqNet: 65, reqPop: 58 },
  { level: 8, titleId: 'Menteri', titleEn: 'Cabinet Minister', salary: 850, reqNet: 72, reqPop: 60 },
  { level: 9, titleId: 'Presiden RI', titleEn: 'President of Indonesia', salary: 1200, reqNet: 78, reqPop: 65 },
];

export const BUSINESS_LEGAL_FORMS = {
  umkm: {
    id: 'umkm' as const,
    label: 'UMKM / Perorangan',
    short: 'UMKM',
    cost: 0,
    profitMult: 1,
    riskDelta: 0,
    note: 'Usaha rintisan pribadi sesuai PP 7/2021 (omzet mikro/kecil).',
  },
  pt_perorangan: {
    id: 'pt_perorangan' as const,
    label: 'PT Perorangan (AHU/OSS)',
    short: 'PT Perorangan',
    cost: 5,
    profitMult: 1.15,
    riskDelta: -2,
    note: 'Badan hukum 1 pendiri tanpa akta notaris, daftar elektronik di AHU & NIB OSS.',
  },
  cv: {
    id: 'cv' as const,
    label: 'CV (Persekutuan Komanditer)',
    short: 'CV',
    cost: 15,
    profitMult: 1.25,
    riskDelta: -3,
    note: 'Akta notaris & NPWP badan, cocok untuk ikut tender lokal dan kemitraan.',
  },
  pt: {
    id: 'pt' as const,
    label: 'PT (Perseroan Terbatas)',
    short: 'PT',
    cost: 40,
    profitMult: 1.4,
    riskDelta: -5,
    note: 'Badan hukum penuh (SK Kemenkumham & NIB OSS-RBA), aset pribadi terpisah & siap naik kelas.',
  },
  holding: {
    id: 'holding' as const,
    label: 'PT Holding / Grup Usaha',
    short: 'Holding',
    cost: 60,
    profitMult: 1.25,
    riskDelta: -6,
    note: 'Penggabungan 2+ usaha di bawah induk PT Holding (KBLI aktivitas holding) dengan sinergi laba +25–35%.',
  },
};

export interface BureaucracyReqs {
  minAge?: number;
  maxAge?: number;
  minEdu: JobEducationReq;
  reqMajors?: string[];
  preferredMajors?: string[];
  minGrade?: number;
  minHealth?: number;
  minSmart?: number;
  minIntegrity?: number;
  summary: string;
}

export const BUREAUCRACY_TRACKS: Record<
  BureaucracyTrackId,
  {
    labelId: string;
    labelEn: string;
    ranks: string[];
    salaries: number[];
    mustResignForElection: boolean;
    group: 'tni_polri' | 'hukum_lembaga' | 'asn' | 'bumn';
    branch?: 'tni' | 'tni_ad' | 'tni_al' | 'tni_au' | 'polri';
    legacyOnly?: boolean;
    lawNote: string;
    reqs: BureaucracyReqs;
  }
> = {
  pns_daerah: {
    labelId: 'PNS Pemerintah Daerah',
    labelEn: 'Regional Civil Service',
    ranks: [
      'CPNS / Pelaksana Pemda',
      'Pengawas / Kepala Seksi',
      'Administrator / Kepala Dinas',
      'JPT Pratama / Sekretaris Daerah',
    ],
    salaries: [72, 112, 188, 295],
    mustResignForElection: true,
    group: 'asn',
    lawNote: 'UU ASN No. 20/2023: ASN wajib netral & mundur permanen saat ditetapkan sebagai calon pemilu.',
    reqs: {
      minAge: 18,
      maxAge: 35,
      minEdu: 'SMA',
      minGrade: 50,
      minIntegrity: 35,
      summary: 'Usia 18–35 · Min. SMA (S1 langsung Gol. III/a) · Nilai ≥50',
    },
  },
  asn_kementerian: {
    labelId: 'PNS Kementerian & Lembaga',
    labelEn: 'Central Ministry Civil Service',
    ranks: [
      'CPNS / Analis Kebijakan Pertama',
      'Pengawas / Kasubbag',
      'Administrator / Kepala Bagian',
      'JPT Madya / Sekjen Kementerian',
    ],
    salaries: [88, 138, 235, 390],
    mustResignForElection: true,
    group: 'asn',
    lawNote: 'UU ASN No. 20/2023: jabatan manajerial pusat (Pengawas, Administrator, JPT) wajib netral.',
    reqs: {
      minAge: 20,
      maxAge: 35,
      minEdu: 'S1',
      minGrade: 60,
      minIntegrity: 45,
      summary: 'Usia 20–35 · Min. S1 · Nilai ≥60 · Integritas ≥45',
    },
  },
  asn_pppk: {
    labelId: 'PPPK (Pegawai Perjanjian Kerja)',
    labelEn: 'Government Contract Officer (PPPK)',
    ranks: [
      'PPPK Ahli Pertama',
      'PPPK Ahli Muda',
      'PPPK Ahli Madya',
      'PPPK Ahli Utama / Spesialis',
    ],
    salaries: [68, 98, 148, 225],
    mustResignForElection: true,
    group: 'asn',
    lawNote: 'UU ASN No. 20/2023: PPPK diangkat dengan perjanjian kerja pada jabatan fungsional/teknis.',
    reqs: {
      minAge: 20,
      minEdu: 'SMA',
      minGrade: 50,
      summary: 'Usia ≥20 · Min. SMA · Nilai ≥50',
    },
  },
  asn_kemenkeu: {
    labelId: 'Pajak & Bea Cukai (Kemenkeu)',
    labelEn: 'Tax & Customs (MoF)',
    ranks: [
      'Pelaksana / Account Rep (DJP/DJBC)',
      'Pemeriksa Pajak / Bea Cukai Madya',
      'Kepala KPP / Kantor Bea Cukai',
      'Dirjen Pajak / Bea Cukai',
    ],
    salaries: [125, 220, 385, 620],
    mustResignForElection: true,
    group: 'asn',
    lawNote: 'UU ASN No. 20/2023 & Kode Etik Kemenkeu: integritas tinggi & bebas konflik kepentingan.',
    reqs: {
      minAge: 19,
      maxAge: 30,
      minEdu: 'S1',
      preferredMajors: ['ekonomi', 'akuntansi', 'ilmu_ekonomi', 'hukum', 'informatika', 'sistem_informasi', 'sains_data'],
      minGrade: 65,
      minIntegrity: 55,
      summary: 'Usia 19–30 · Min. S1 (utamakan Ekon/Hukum/TI) · Nilai ≥65 · Integritas ≥55',
    },
  },
  asn_diplomat: {
    labelId: 'Diplomat (Kemenlu RI)',
    labelEn: 'Diplomat (MoFA)',
    ranks: [
      'Atase / Diplomat Pertama',
      'Sekretaris Pertama KBRI',
      'Konsul Jenderal (Konjen)',
      'Duta Besar LBBP',
    ],
    salaries: [115, 210, 360, 580],
    mustResignForElection: true,
    group: 'asn',
    lawNote: 'UU ASN & UU Hubungan Luar Negeri: perwakilan RI di negara sahabat & forum internasional.',
    reqs: {
      minAge: 21,
      maxAge: 32,
      minEdu: 'S1',
      preferredMajors: ['hubungan_internasional', 'politik', 'hukum', 'ekonomi', 'ilmu_ekonomi', 'sastra'],
      minGrade: 68,
      minSmart: 50,
      summary: 'Usia 21–32 · Min. S1 (utamakan Politik/Hukum/Ekon) · Cerdas ≥50 · Nilai ≥68',
    },
  },
  asn_guru_nakes: {
    labelId: 'Guru / Dosen / Nakes ASN',
    labelEn: 'Public Educators & Health Workers',
    ranks: [
      'Guru / Dokter / Nakes Pertama',
      'Kepala Sekolah / Dokter Madya',
      'Kepala RSUD / Pengawas Pendidikan',
      'Guru Besar / Kepala Dinas',
    ],
    salaries: [78, 132, 225, 340],
    mustResignForElection: true,
    group: 'asn',
    lawNote: 'UU ASN No. 20/2023: jabatan fungsional prioritas pelayanan dasar pendidikan & kesehatan.',
    reqs: {
      minAge: 21,
      minEdu: 'S1',
      minGrade: 58,
      minIntegrity: 45,
      summary: 'Usia ≥21 · Min. S1 · Nilai ≥58 · Integritas ≥45',
    },
  },
  kejaksaan: {
    labelId: 'Kejaksaan RI',
    labelEn: 'Prosecution Office',
    ranks: [
      'Jaksa Pratama (Gol. III/a)',
      'Kasi Pidum / Pidsus (Gol. III/d)',
      'Kepala Kejaksaan Negeri (Gol. IV/b)',
      'Jaksa Agung',
    ],
    salaries: [98, 150, 265, 620],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU Kejaksaan: jaksa aktif dilarang berpolitik praktis dan wajib mundur untuk nyalon.',
    reqs: {
      minAge: 21,
      minEdu: 'S1',
      reqMajors: ['hukum'],
      minGrade: 60,
      minIntegrity: 45,
      summary: 'Wajib S1 Hukum · Nilai ≥60 · Integritas ≥45',
    },
  },
  tni_polri: {
    labelId: 'TNI / Polri (Arsip Lama)',
    labelEn: 'Military / Police',
    ranks: [
      'Perwira Pertama (Letda / Ipda)',
      'Perwira Menengah (Mayor / Kompol)',
      'Perwira Tinggi (Brigjen / Kapolda)',
      'Panglima TNI / Kapolri',
    ],
    salaries: [96, 155, 310, 680],
    mustResignForElection: true,
    group: 'tni_polri',
    legacyOnly: true,
    lawNote: 'UU TNI & UU Polri: wajib pensiun/mundur sebelum maju pemilu atau jabatan sipil.',
    reqs: {
      minAge: 18,
      minEdu: 'SMA',
      summary: 'Jalur lama (gunakan TNI AD / AL / AU / Polri)',
    },
  },
  tni_akmil: {
    labelId: 'TNI Akademi (Arsip Lama)',
    labelEn: 'TNI Academy (Legacy)',
    ranks: [
      'Taruna Akademi TNI (Akmil/AAL/AAU)',
      'Letnan Dua (Letda) — Perwira Pertama',
      'Mayor — Perwira Menengah',
      'Brigjen / Laksma / Marsma',
      'Panglima TNI',
    ],
    salaries: [36, 98, 165, 330, 720],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni',
    legacyOnly: true,
    lawNote: 'UU TNI: jalur pendidikan perwira TNI. Wajib pensiun untuk pemilu.',
    reqs: {
      minAge: 18,
      maxAge: 23,
      minEdu: 'SMA',
      summary: 'Jalur lama (gunakan Akmil AD / AAL AL / AAU AU)',
    },
  },
  tni_bintara: {
    labelId: 'TNI Bintara (Arsip Lama)',
    labelEn: 'TNI NCO (Legacy)',
    ranks: [
      'Prada / Serda (Pendidikan Pertama)',
      'Sertu / Serma (Babinsa Senior)',
      'Peltu (Pembantu Letnan Satu)',
      'Letda (Alih Golongan Perwira)',
    ],
    salaries: [52, 68, 86, 118],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni',
    legacyOnly: true,
    lawNote: 'UU TNI: prajurit aktif wajib netral dalam pemilu.',
    reqs: {
      minAge: 18,
      maxAge: 26,
      minEdu: 'SMA',
      summary: 'Jalur lama (gunakan Bintara AD / AL / AU)',
    },
  },
  tni_ad_akmil: {
    labelId: 'TNI AD · Akmil (Perwira)',
    labelEn: 'Army Academy (Akmil)',
    ranks: [
      'Taruna Akmil (Magelang)',
      'Letda / Kapten — Perwira Pertama',
      'Mayor / Letkol / Kolonel — Pamen',
      'Brigjen / Mayjen / Letjen — Pati',
      'Jenderal TNI (KSAD / Panglima)',
    ],
    salaries: [38, 100, 175, 340, 720],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni_ad',
    lawNote: 'PP No. 39/2010 & UU TNI: jalur perwira TNI Angkatan Darat (Akmil Magelang).',
    reqs: {
      minAge: 18,
      maxAge: 23,
      minEdu: 'SMA',
      minGrade: 65,
      minHealth: 50,
      minIntegrity: 40,
      summary: 'Usia 18–23 · Min. SMA · Sehat ≥50 · Nilai ≥65 · Integritas ≥40',
    },
  },
  tni_ad_bintara: {
    labelId: 'TNI AD · Bintara / Tamtama',
    labelEn: 'Army NCO (AD)',
    ranks: [
      'Serda (Secaba / Dodik)',
      'Sertu / Serka / Serma (Babinsa)',
      'Pelda / Peltu (Bintara Tinggi)',
      'Letda (Alih Golongan Secapa)',
    ],
    salaries: [52, 68, 86, 120],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni_ad',
    lawNote: 'PP No. 39/2010 & UU TNI: prajurit aktif AD wajib netral dalam pemilu.',
    reqs: {
      minAge: 18,
      maxAge: 26,
      minEdu: 'SMA',
      minHealth: 45,
      summary: 'Usia 18–26 · Min. SMA · Sehat ≥45',
    },
  },
  tni_al_aal: {
    labelId: 'TNI AL · AAL (Perwira)',
    labelEn: 'Naval Academy (AAL)',
    ranks: [
      'Taruna AAL (Surabaya)',
      'Letda Laut / Kapten Laut — Pama',
      'Mayor / Letkol / Kolonel Laut — Pamen',
      'Laksma / Laksda / Laksdya — Pati',
      'Laksamana TNI (KSAL / Panglima)',
    ],
    salaries: [40, 104, 180, 345, 725],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni_al',
    lawNote: 'PP No. 39/2010 & UU TNI: jalur perwira TNI Angkatan Laut (AAL Surabaya).',
    reqs: {
      minAge: 18,
      maxAge: 23,
      minEdu: 'SMA',
      minGrade: 65,
      minHealth: 55,
      minIntegrity: 40,
      summary: 'Usia 18–23 · Min. SMA · Sehat ≥55 · Nilai ≥65 · Integritas ≥40',
    },
  },
  tni_al_bintara: {
    labelId: 'TNI AL · Bintara (Marinir / KRI)',
    labelEn: 'Navy NCO (AL)',
    ranks: [
      'Serda (Kodiklatal)',
      'Sertu / Serka / Serma (KRI / Marinir)',
      'Pelda / Peltu (Bintara Tinggi)',
      'Letda Laut (Alih Golongan Secapa)',
    ],
    salaries: [54, 70, 88, 122],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni_al',
    lawNote: 'PP No. 39/2010 & UU TNI: penjaga kedaulatan maritim & armada KRI/Marinir.',
    reqs: {
      minAge: 18,
      maxAge: 26,
      minEdu: 'SMA',
      minHealth: 50,
      summary: 'Usia 18–26 · Min. SMA · Sehat ≥50',
    },
  },
  tni_au_aau: {
    labelId: 'TNI AU · AAU (Perwira)',
    labelEn: 'Air Force Academy (AAU)',
    ranks: [
      'Taruna AAU (Yogyakarta)',
      'Letda / Kapten — Penerbang & Teknik',
      'Mayor / Letkol / Kolonel — Pamen',
      'Marsma / Marsda / Marsdya — Pati',
      'Marsekal TNI (KSAU / Panglima)',
    ],
    salaries: [40, 106, 185, 350, 730],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni_au',
    lawNote: 'PP No. 39/2010 & UU TNI: jalur perwira TNI Angkatan Udara (AAU Yogyakarta).',
    reqs: {
      minAge: 18,
      maxAge: 23,
      minEdu: 'SMA',
      minGrade: 68,
      minHealth: 55,
      minIntegrity: 40,
      summary: 'Usia 18–23 · Min. SMA · Sehat ≥55 · Nilai ≥68 · Integritas ≥40',
    },
  },
  tni_au_bintara: {
    labelId: 'TNI AU · Bintara (Lanud / Radar)',
    labelEn: 'Air Force NCO (AU)',
    ranks: [
      'Serda (Lanud Adi Soemarmo)',
      'Sertu / Serka / Serma (Teknik / Radar)',
      'Pelda / Peltu (Bintara Tinggi)',
      'Letda (Alih Golongan Setukpa)',
    ],
    salaries: [54, 72, 90, 124],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'tni_au',
    lawNote: 'PP No. 39/2010 & UU TNI: menjaga kedaulatan ruang udara & pangkalan TNI AU.',
    reqs: {
      minAge: 18,
      maxAge: 26,
      minEdu: 'SMA',
      minHealth: 50,
      summary: 'Usia 18–26 · Min. SMA · Sehat ≥50',
    },
  },
  polri_akpol: {
    labelId: 'Polri · Akpol (Perwira)',
    labelEn: 'Police Academy Officer',
    ranks: [
      'Taruna Akpol (Semarang)',
      'Ipda / AKP — Perwira Pertama',
      'Kompol / AKBP / Kombes — Pamen',
      'Brigjen / Irjen / Komjen — Kapolda',
      'Jenderal Polisi (Kapolri)',
    ],
    salaries: [38, 102, 175, 345, 725],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'polri',
    lawNote: 'UU Polri: perwira aktif wajib netral & mengundurkan diri bila maju pemilu.',
    reqs: {
      minAge: 18,
      maxAge: 23,
      minEdu: 'SMA',
      minGrade: 65,
      minHealth: 50,
      minIntegrity: 45,
      summary: 'Usia 18–23 · Min. SMA · Sehat ≥50 · Nilai ≥65 · Integritas ≥45',
    },
  },
  polri_bintara: {
    labelId: 'Polri · Jalur Bintara',
    labelEn: 'Police NCO',
    ranks: [
      'Bripda (SPN / Pendidikan Bintara)',
      'Bripka (Bhabinkamtibmas)',
      'Aipda / Aiptu',
      'Ipda (Sekolah Inspektur Polisi)',
    ],
    salaries: [54, 72, 92, 125],
    mustResignForElection: true,
    group: 'tni_polri',
    branch: 'polri',
    lawNote: 'UU Polri: anggota Polri wajib netral & mengundurkan diri bila maju pemilu.',
    reqs: {
      minAge: 18,
      maxAge: 26,
      minEdu: 'SMA',
      minHealth: 45,
      minIntegrity: 35,
      summary: 'Usia 18–26 · Min. SMA · Sehat ≥45 · Integritas ≥35',
    },
  },
  yudikatif: {
    labelId: 'Yudikatif (Arsip Lama)',
    labelEn: 'Judiciary (Legacy)',
    ranks: [
      'Calon Hakim / Hakim Pratama (Gol. III/a)',
      'Ketua Pengadilan Negeri (Gol. IV/a)',
      'Hakim Agung (MA)',
      'Ketua Mahkamah Konstitusi (MK)',
    ],
    salaries: [128, 225, 450, 720],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    legacyOnly: true,
    lawNote: 'UU Kekuasaan Kehakiman: hakim wajib menjaga independensi & mundur bila terjun ke politik.',
    reqs: {
      minAge: 22,
      minEdu: 'S1',
      reqMajors: ['hukum'],
      minGrade: 70,
      minIntegrity: 55,
      summary: 'Jalur lama (gunakan MA / MK / KY)',
    },
  },
  mahkamah_agung: {
    labelId: 'Mahkamah Agung (MA)',
    labelEn: 'Supreme Court (MA)',
    ranks: [
      'Calon Hakim / Hakim Pratama PN',
      'Ketua Pengadilan Negeri (PN)',
      'Hakim Tinggi (PT)',
      'Hakim Agung (MA)',
      'Ketua Mahkamah Agung (MA)',
    ],
    salaries: [128, 210, 320, 480, 700],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU Mahkamah Agung: hakim wajib independen & mengundurkan diri bila terjun ke politik.',
    reqs: {
      minAge: 22,
      minEdu: 'S1',
      reqMajors: ['hukum'],
      minGrade: 70,
      minIntegrity: 55,
      summary: 'Wajib S1 Hukum · Nilai ≥70 · Integritas ≥55',
    },
  },
  mahkamah_konstitusi: {
    labelId: 'Mahkamah Konstitusi (MK)',
    labelEn: 'Constitutional Court (MK)',
    ranks: [
      'Asisten Ahli / Peneliti MK',
      'Panitera Pengganti MK',
      'Hakim Konstitusi',
      'Ketua Mahkamah Konstitusi (MK)',
    ],
    salaries: [145, 240, 520, 760],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU MK: hakim konstitusi wajib negarawan, tidak berpolitik praktis, dan bebas konflik kepentingan.',
    reqs: {
      minAge: 23,
      minEdu: 'S1',
      reqMajors: ['hukum'],
      minGrade: 72,
      minIntegrity: 60,
      summary: 'Wajib S1 Hukum · Nilai ≥72 · Integritas ≥60',
    },
  },
  komisi_yudisial: {
    labelId: 'Komisi Yudisial (KY)',
    labelEn: 'Judicial Commission (KY)',
    ranks: [
      'Analis Pengawasan Hakim',
      'Kepala Biro Etik & Advokasi',
      'Komisioner KY',
      'Ketua Komisi Yudisial (KY)',
    ],
    salaries: [115, 195, 360, 560],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU KY: menjaga kehormatan & perilaku hakim; wajib netral dari partai politik.',
    reqs: {
      minAge: 22,
      minEdu: 'S1',
      reqMajors: ['hukum'],
      minGrade: 65,
      minIntegrity: 60,
      summary: 'Wajib S1 Hukum · Nilai ≥65 · Integritas ≥60',
    },
  },
  bin: {
    labelId: 'BIN (Intelijen Negara)',
    labelEn: 'State Intelligence (BIN)',
    ranks: [
      'Analis BIN (Gol. III/a)',
      'Direktur BIN (Gol. IV/a)',
      'Deputi BIN (Gol. IV/c)',
      'Kepala BIN',
    ],
    salaries: [115, 200, 345, 650],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'Aparatur intelijen wajib netral dan mengundurkan diri sebelum mendaftar pemilu.',
    reqs: {
      minAge: 21,
      minEdu: 'S1',
      minSmart: 45,
      minHealth: 45,
      minIntegrity: 45,
      summary: 'Min. S1 · Cerdas ≥45 · Sehat ≥45 · Integritas ≥45',
    },
  },
  lembaga: {
    labelId: 'Lembaga Pengawas (Arsip Lama)',
    labelEn: 'Oversight Institutions (Legacy)',
    ranks: [
      'Penyidik / Auditor / Analis Lembaga',
      'Kepala Divisi Pengawasan',
      'Komisioner Lembaga',
      'Pimpinan Lembaga Negara',
    ],
    salaries: [135, 215, 385, 640],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    legacyOnly: true,
    lawNote: 'Lembaga pengawas independen wajib netral & mundur saat mencalonkan diri.',
    reqs: {
      minAge: 22,
      minEdu: 'S1',
      preferredMajors: ['hukum', 'ekonomi', 'informatika', 'politik'],
      minGrade: 65,
      minIntegrity: 60,
      summary: 'Jalur lama (gunakan KPK / BPK / Bawaslu / Ombudsman)',
    },
  },
  kpk: {
    labelId: 'KPK (Pemberantasan Korupsi)',
    labelEn: 'Anti-Corruption Commission (KPK)',
    ranks: [
      'Penyelidik KPK',
      'Penyidik Utama KPK',
      'Deputi Penindakan & Eksekusi',
      'Ketua KPK',
    ],
    salaries: [155, 260, 440, 720],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU KPK: pegawai & pimpinan KPK wajib bebas kepentingan politik dan mundur bila maju pemilu.',
    reqs: {
      minAge: 22,
      minEdu: 'S1',
      preferredMajors: ['hukum', 'ekonomi', 'informatika'],
      minGrade: 68,
      minIntegrity: 65,
      summary: 'Min. S1 (utamakan Hukum/Ekon/TI) · Nilai ≥68 · Integritas ≥65',
    },
  },
  bpk: {
    labelId: 'BPK RI (Pemeriksa Keuangan)',
    labelEn: 'Audit Board (BPK)',
    ranks: [
      'Auditor Pertama BPK',
      'Kepala Perwakilan BPK',
      'Anggota BPK RI',
      'Ketua BPK RI',
    ],
    salaries: [120, 225, 410, 640],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU BPK: pemeriksa keuangan negara wajib independen & objektif.',
    reqs: {
      minAge: 21,
      minEdu: 'S1',
      preferredMajors: ['ekonomi', 'hukum', 'informatika'],
      minGrade: 65,
      minIntegrity: 60,
      summary: 'Min. S1 (utamakan Ekon/Hukum/TI) · Nilai ≥65 · Integritas ≥60',
    },
  },
  bawaslu: {
    labelId: 'Bawaslu RI (Pengawas Pemilu)',
    labelEn: 'Election Supervisory Agency',
    ranks: [
      'Staf Pengawas Pemilu',
      'Komisioner Bawaslu Daerah',
      'Komisioner Bawaslu RI',
      'Ketua Bawaslu RI',
    ],
    salaries: [96, 175, 320, 520],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU Pemilu: penyelenggara pemilu wajib netral dan tidak terafiliasi partai.',
    reqs: {
      minAge: 21,
      minEdu: 'S1',
      preferredMajors: ['hukum', 'politik'],
      minGrade: 60,
      minIntegrity: 55,
      summary: 'Min. S1 (utamakan Hukum/Politik) · Nilai ≥60 · Integritas ≥55',
    },
  },
  ombudsman: {
    labelId: 'Ombudsman RI (Layanan Publik)',
    labelEn: 'Ombudsman RI',
    ranks: [
      'Asisten Ombudsman',
      'Kepala Perwakilan Daerah',
      'Anggota Ombudsman RI',
      'Ketua Ombudsman RI',
    ],
    salaries: [98, 170, 305, 490],
    mustResignForElection: true,
    group: 'hukum_lembaga',
    lawNote: 'UU Ombudsman: mengawasi maladministrasi layanan publik secara independen.',
    reqs: {
      minAge: 21,
      minEdu: 'S1',
      preferredMajors: ['hukum', 'politik', 'ekonomi'],
      minGrade: 60,
      minIntegrity: 55,
      summary: 'Min. S1 (utamakan Hukum/Politik/Ekon) · Nilai ≥60 · Integritas ≥55',
    },
  },
  bumn: {
    labelId: 'BUMN (Arsip Lama)',
    labelEn: 'State-Owned Enterprises (Legacy)',
    ranks: [
      'Management Trainee / Officer BUMN',
      'VP / Direktur Anak Perusahaan',
      'Direktur Utama (Dirut) BUMN',
      'Komisaris Utama (Komut) BUMN',
    ],
    salaries: [120, 380, 820, 960],
    mustResignForElection: true,
    group: 'bumn',
    legacyOnly: true,
    lawNote: 'UU Pemilu & BUMN: pejabat/direksi BUMN wajib mundur sejak ditetapkan sebagai calon.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      summary: 'Jalur lama (pilih klaster BUMN)',
    },
  },
  bumn_bank: {
    labelId: 'Perbankan & Keuangan (Himbara)',
    labelEn: 'Banking & Finance SOE',
    ranks: [
      'ODP / Officer (Mandiri · BRI · BNI · BTN)',
      'Branch Manager / VP Keuangan',
      'Direktur Perbankan / IFG',
      'Direktur Utama Himbara',
    ],
    salaries: [145, 340, 720, 980],
    mustResignForElection: true,
    group: 'bumn',
    lawNote: 'Klaster Jasa Keuangan (Danantara/BUMN): direksi wajib mundur bila maju pemilu.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      preferredMajors: ['ekonomi', 'akuntansi', 'ilmu_ekonomi', 'hukum', 'informatika', 'sistem_informasi', 'sains_data'],
      minGrade: 62,
      summary: 'Min. S1 (utamakan Ekonomi/Hukum/TI) · Nilai ≥62',
    },
  },
  bumn_energi: {
    labelId: 'Energi, Migas & Tambang',
    labelEn: 'Energy & Mining SOE',
    ranks: [
      'Engineer / Analyst (Pertamina · PLN · MIND ID)',
      'General Manager Regional',
      'Direktur Operasi / Transisi Energi',
      'Direktur Utama BUMN Energi',
    ],
    salaries: [155, 390, 780, 1020],
    mustResignForElection: true,
    group: 'bumn',
    lawNote: 'Klaster Energi & ESDM (Danantara/BUMN): wajib mundur bila mencalonkan diri.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      preferredMajors: ['teknik', 'teknik_elektro', 'teknik_mesin', 'ekonomi', 'ilmu_ekonomi', 'hukum'],
      minGrade: 62,
      summary: 'Min. S1 (utamakan Teknik/Ekonomi/Hukum) · Nilai ≥62',
    },
  },
  bumn_telko: {
    labelId: 'Telekomunikasi & Digital',
    labelEn: 'Telco & Digital SOE',
    ranks: [
      'Tech / Product Officer (Telkom · Telkomsel)',
      'VP Digital & Infrastruktur',
      'Direktur Teknologi & Bisnis',
      'Direktur Utama Telkom Group',
    ],
    salaries: [140, 320, 680, 920],
    mustResignForElection: true,
    group: 'bumn',
    lawNote: 'Klaster Telko & Media (Danantara/BUMN): direksi wajib netral saat pemilu.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      preferredMajors: ['informatika', 'sistem_informasi', 'sains_data', 'teknik_elektro', 'teknik', 'ekonomi'],
      minGrade: 60,
      summary: 'Min. S1 (utamakan TI/Teknik/Ekonomi) · Nilai ≥60',
    },
  },
  bumn_infra: {
    labelId: 'Infrastruktur & Logistik',
    labelEn: 'Infrastructure & Logistics SOE',
    ranks: [
      'MT (Pelindo · Jasa Marga · KAI · Garuda)',
      'GM Wilayah / Cabang',
      'Direktur Operasi / Proyek',
      'Direktur Utama Infra & Logistik',
    ],
    salaries: [120, 290, 620, 860],
    mustResignForElection: true,
    group: 'bumn',
    lawNote: 'Klaster Infrastruktur & Logistik (Danantara/BUMN): wajib mundur saat pemilu.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      preferredMajors: ['teknik', 'teknik_elektro', 'teknik_mesin', 'ekonomi', 'hukum'],
      minGrade: 58,
      summary: 'Min. S1 (utamakan Teknik/Ekonomi/Hukum) · Nilai ≥58',
    },
  },
  bumn_industri: {
    labelId: 'Industri Manufaktur & Baja',
    labelEn: 'Manufacturing & Steel SOE',
    ranks: [
      'Plant Engineer (Krakatau · Pindad · PAL)',
      'Kepala Pabrik / Divisi Industri',
      'Direktur Produksi & Alutsista',
      'Direktur Utama Industri Strategis',
    ],
    salaries: [115, 275, 580, 820],
    mustResignForElection: true,
    group: 'bumn',
    lawNote: 'Klaster Manufaktur & Pertahanan (Danantara/BUMN): wajib mundur saat pemilu.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      preferredMajors: ['teknik', 'teknik_elektro', 'teknik_mesin', 'ekonomi'],
      minGrade: 58,
      summary: 'Min. S1 (utamakan Teknik/Ekonomi) · Nilai ≥58',
    },
  },
  bumn_pangan: {
    labelId: 'Pangan, Pupuk & Kesehatan',
    labelEn: 'Food, Fertilizer & Health SOE',
    ranks: [
      'Officer (Pupuk Indonesia · Bulog · Bio Farma)',
      'Kepala Divisi Distribusi / Produksi',
      'Direktur Rantai Pasok & Farmasi',
      'Direktur Utama Pangan / Kesehatan',
    ],
    salaries: [110, 260, 560, 790],
    mustResignForElection: true,
    group: 'bumn',
    lawNote: 'Klaster Pangan, Pupuk & Kesehatan (Danantara/BUMN): penopang ketahanan nasional.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      preferredMajors: ['ekonomi', 'pertanian', 'farmasi', 'kedokteran', 'kesehatan_masyarakat', 'teknik', 'hukum'],
      minGrade: 58,
      summary: 'Min. S1 · Nilai ≥58',
    },
  },
  bumn_wisata: {
    labelId: 'Pariwisata & Kawasan Industri',
    labelEn: 'Tourism & Estates SOE',
    ranks: [
      'Business Analyst (InJourney · ITDC · Danareksa)',
      'GM Kawasan / Destinasi',
      'Direktur Komersial & Investasi',
      'Direktur Utama Pariwisata / Kawasan',
    ],
    salaries: [108, 255, 540, 760],
    mustResignForElection: true,
    group: 'bumn',
    lawNote: 'Klaster Pariwisata & Kawasan Industri (Danantara/BUMN): wajib mundur saat pemilu.',
    reqs: {
      minAge: 20,
      minEdu: 'S1',
      preferredMajors: ['ekonomi', 'politik', 'hukum'],
      minGrade: 58,
      summary: 'Min. S1 · Nilai ≥58',
    },
  },
};

export const MINISTERIAL_TITLES = [
  'Staf Ahli Menteri',
  'Wakil Menteri',
  'Menteri Dalam Negeri',
  'Menteri Keuangan',
  'Menteri Infrastruktur',
  'Menteri Koordinator',
  'Kepala Lembaga Nonkementerian',
  'Duta Besar RI',
];

export const BALLOT_FRAMES = [
  { id: 'classic', nameId: 'Klasik Arsip', nameEn: 'Archival Classic', cost: 0, className: 'frame-classic' },
  { id: 'garuda-gold', nameId: 'Emas Kenegaraan', nameEn: 'State Gold', cost: 120, className: 'frame-garuda-gold' },
  { id: 'merah-putih', nameId: 'Merah Putih', nameEn: 'Red & White', cost: 180, className: 'frame-merah-putih' },
  { id: 'batik-indigo', nameId: 'Batik Indigo', nameEn: 'Indigo Batik', cost: 240, className: 'frame-batik-indigo' },
  { id: 'jade-negara', nameId: 'Zamrud Nusantara', nameEn: 'Archipelago Jade', cost: 320, className: 'frame-jade-negara' },
];

export const SHOP_PRICES = {
  consultantPack: 150,
  dynastyRename: 80,
};

export const FICTIONAL_FIRST_NAMES_MALE = [
  // Jawa & Sunda
  'Adi', 'Agung', 'Arif', 'Bagas', 'Bambang', 'Bima', 'Budi', 'Cakra', 'Darma', 'Dedi',
  'Dimas', 'Dwi', 'Eko', 'Fajar', 'Galih', 'Gatot', 'Gunarto', 'Hadi', 'Hendra', 'Heru',
  'Imam', 'Jaka', 'Jati', 'Kurnia', 'Lukman', 'Mahendra', 'Nugroho', 'Oki', 'Pandu', 'Pratama',
  'Raka', 'Satria', 'Sigit', 'Slamet', 'Surya', 'Tegar', 'Tri', 'Wahyu', 'Wira', 'Yudha',
  // Sumatera, Minang, Batak, Aceh & Melayu
  'Ahmad', 'Aziz', 'Chairul', 'Darmawan', 'Faisal', 'Farhan', 'Hafiz', 'Irfan', 'Ismail', 'Khairul',
  'Muhammad', 'Rizki', 'Syahrul', 'Taufik', 'Zulfikar', 'Teuku', 'Maruli', 'Partogi',
  // Bali, Sulawesi, Kalimantan, Maluku & Papua
  'I Made', 'I Nyoman', 'I Wayan', 'Andi', 'La Ode', 'Daeng', 'Yohanes', 'Karel', 'Frans', 'Petrus',
  'Samuel', 'Markus', 'Lukas', 'Jefry', 'Yance', 'Arnold',
];

export const FICTIONAL_FIRST_NAMES_FEMALE = [
  // Jawa & Sunda
  'Anisa', 'Arini', 'Ayu', 'Bunga', 'Citra', 'Dewi', 'Dian', 'Dyah', 'Eka', 'Endah',
  'Fitri', 'Gita', 'Hana', 'Indah', 'Intan', 'Kartika', 'Laras', 'Lestari', 'Melati', 'Nadia',
  'Niken', 'Nurul', 'Pertiwi', 'Putri', 'Rahma', 'Ratna', 'Retno', 'Sari', 'Sekar', 'Sri',
  'Tania', 'Tri', 'Utami', 'Widyawati', 'Wulan', 'Yanti', 'Yuliana', 'Zahra',
  // Sumatera, Sulawesi, Bali, Maluku & Papua
  'Cut', 'Fadhila', 'Halimah', 'Khairunnisa', 'Naila', 'Rasyidah', 'Safitri', 'Tiara',
  'Ni Luh', 'Ni Made', 'Ni Putu', 'Andi Tenri', 'Siti', 'Maria', 'Martha', 'Yosefina', 'Ruth',
];

export const FICTIONAL_MIDDLE_NAMES_OFFICIAL = [
  'Adi', 'Agung', 'Arief', 'Bagus', 'Cahya', 'Dharma', 'Fadillah', 'Hardi', 'Indra', 'Jaya',
  'Karya', 'Laksamana', 'Mulia', 'Nusa', 'Perdana', 'Pramono', 'Putra', 'Putri', 'Rama', 'Sakti',
  'Setia', 'Sukma', 'Tama', 'Utama', 'Wibawa', 'Yudhistira',
];

export const FICTIONAL_LAST_NAMES = [
  // Jawa / Sunda / Nasional
  'Wijaya', 'Santoso', 'Prakoso', 'Nugraha', 'Hidayat', 'Kusuma', 'Permana', 'Setiawan',
  'Maulana', 'Saputra', 'Gunawan', 'Wibowo', 'Suryadi', 'Rahman', 'Hartono', 'Sudirman',
  'Suhardi', 'Prasetyo', 'Purnomo', 'Kurniawan', 'Subekti', 'Mulyadi', 'Hermawan', 'Darmadi',
  // Batak / Minang / Aceh / Melayu
  'Siregar', 'Simanjuntak', 'Harahap', 'Nasution', 'Lubis', 'Sihombing', 'Tampubolon', 'Panjaitan',
  'Basri', 'Hakim', 'Tanjung', 'Chaniago', 'Piliang', 'Iskandar', 'Hasanuddin', 'Syamsuddin',
  // Sulawesi / Bali / Kalimantan / Maluku / Papua
  'Mappanyukki', 'Karaeng', 'Makassar', 'Lontoh', 'Roring', 'Kandouw', 'Sudiarta', 'Wirawan',
  'Pattinama', 'Latuconsina', 'Wanggai', 'Mandowen', 'Yoku', 'Rumkorem', 'Kogoya', 'Bawazier',
];

interface RegionalNamePool {
  male: string[];
  female: string[];
  last: string[];
  skipMiddle?: boolean;
}

const REGIONAL_NAME_POOLS: Record<string, RegionalNamePool> = {
  aceh: {
    male: ['Teuku', 'Teungku', 'Syahrul', 'Zulkifli', 'Irwandi', 'Muzakir', 'Fadli', 'Bustami'],
    female: ['Cut', 'Pocut', 'Meutia', 'Rahma', 'Farah', 'Nadia', 'Salma', 'Syarifah'],
    last: ['Rasyid', 'Ismail', 'Meuraxa', 'Iskandar', 'Syah', 'Basyir', 'Muda', 'Hasan', 'Nasrullah'],
    skipMiddle: true,
  },
  batak: {
    male: ['Binsar', 'Togar', 'Pardamean', 'Parulian', 'Saut', 'Maringan', 'Maruli', 'Poltak', 'Partogi', 'Hotman'],
    female: ['Butet', 'Tiurma', 'Risma', 'Sondang', 'Melva', 'Martha', 'Roida', 'Sinta', 'Lamria'],
    last: ['Siregar', 'Nasution', 'Harahap', 'Lubis', 'Simanjuntak', 'Hutapea', 'Panjaitan', 'Sitompul', 'Manullang', 'Sinaga', 'Sihombing', 'Tampubolon'],
    skipMiddle: true,
  },
  minang: {
    male: ['Sutan', 'Fadli', 'Rizal', 'Hafiz', 'Rahmat', 'Alamsyah', 'Zulkarnain', 'Bachtiar'],
    female: ['Aisyah', 'Rani', 'Putri', 'Naila', 'Silvia', 'Dina', 'Siska', 'Zahara'],
    last: ['Chaniago', 'Piliang', 'Tanjung', 'Koto', 'Sikumbang', 'Guci', 'Malayu', 'Basri', 'Hakim'],
    skipMiddle: true,
  },
  melayu: {
    male: ['Aziz', 'Chairul', 'Faisal', 'Farhan', 'Irfan', 'Khairul', 'Taufik', 'Rizki', 'Darmawan'],
    female: ['Fadhila', 'Halimah', 'Khairunnisa', 'Safitri', 'Tiara', 'Rasyidah', 'Wulan', 'Dina'],
    last: ['Rahman', 'Syamsuddin', 'Hasanuddin', 'Mulyadi', 'Gunawan', 'Saputra', 'Setiawan', 'Hidayat', 'Kurniawan', 'Hakim'],
  },
  sunda: {
    male: ['Asep', 'Cecep', 'Dadan', 'Dedi', 'Galih', 'Ginanjar', 'Ilham', 'Jaka', 'Nandang', 'Raka', 'Tatang', 'Yayan'],
    female: ['Ai', 'Cicih', 'Dede', 'Euis', 'Imas', 'Lilis', 'Neng', 'Rina', 'Siti', 'Tati', 'Yanti'],
    last: ['Permana', 'Nugraha', 'Setiawan', 'Wijaya', 'Hermawan', 'Kurnia', 'Mulyana', 'Suryana', 'Suherman', 'Supriatna', 'Hidayat'],
  },
  jakarta: {
    male: ['Darma', 'Bagas', 'Budi', 'Fajar', 'Hendra', 'Rizki', 'Jati', 'Satria', 'Wahyu', 'Raka'],
    female: ['Anisa', 'Ayu', 'Citra', 'Dewi', 'Fitri', 'Indah', 'Lestari', 'Nadia', 'Putri', 'Sari'],
    last: ['Wijaya', 'Santoso', 'Prakoso', 'Maulana', 'Saputra', 'Gunawan', 'Prasetyo', 'Hidayat', 'Kurniawan', 'Bawazier'],
  },
  jawa: {
    male: ['Adi', 'Agung', 'Bambang', 'Bima', 'Dwi', 'Eko', 'Gatot', 'Gunarto', 'Hadi', 'Heru', 'Pratama', 'Sigit', 'Slamet', 'Surya', 'Tegar', 'Tri', 'Wira', 'Yudha'],
    female: ['Arini', 'Dyah', 'Endah', 'Gita', 'Kartika', 'Laras', 'Melati', 'Niken', 'Ratna', 'Retno', 'Sekar', 'Sri', 'Utami', 'Widyawati'],
    last: ['Santoso', 'Prakoso', 'Wibowo', 'Suryadi', 'Hartono', 'Sudirman', 'Suhardi', 'Prasetyo', 'Purnomo', 'Subekti', 'Darmadi', 'Kusuma'],
  },
  bali: {
    male: ['I Wayan', 'I Made', 'I Nyoman', 'I Ketut', 'I Putu', 'I Gede', 'I Komang', 'I Gusti Ngurah', 'Ida Bagus', 'Anak Agung Gde'],
    female: ['Ni Luh', 'Ni Wayan', 'Ni Made', 'Ni Nyoman', 'Ni Ketut', 'Ni Putu', 'Ni Komang', 'Ida Ayu', 'Anak Agung Ayu'],
    last: ['Putra', 'Sari', 'Pradnyana', 'Mahardika', 'Sudarma', 'Mahendra', 'Darmawan', 'Suardana', 'Sudiarta', 'Wirawan', 'Artawan', 'Suputra'],
    skipMiddle: true,
  },
  ntb: {
    male: ['Lalu', 'Ahmad', 'Fauzi', 'Zainul', 'Rizal', 'Suparman', 'Samsul', 'Hamzan'],
    female: ['Baiq', 'Nurlaila', 'Siti', 'Rina', 'Fitriani', 'Amina', 'Lestari', 'Hidayati'],
    last: ['Hidayat', 'Rahman', 'Saputra', 'Maulana', 'Wiratama', 'Fauzan', 'Zaini', 'Syah'],
    skipMiddle: true,
  },
  ntt: {
    male: ['Yosef', 'Fransiskus', 'Petrus', 'Gregorius', 'Andreas', 'Kornelius', 'Benediktus', 'Martinus', 'Melkianus', 'Umbu'],
    female: ['Maria', 'Yosefina', 'Fransiska', 'Katarina', 'Margareta', 'Agatha', 'Kristina', 'Elisabet', 'Veronika', 'Rambu'],
    last: ['Kleden', 'Dhae', 'Seda', 'Laka', 'Ndolu', 'Bhae', 'Nggadas', 'Tefa', 'Bollu', 'Woleka', 'Rihi'],
    skipMiddle: true,
  },
  kalimantan: {
    male: ['Muhammad', 'Ahmad', 'Syarif', 'Aji', 'Gusti', 'Rahmat', 'Surya', 'Bima', 'Ardiansyah', 'Darma'],
    female: ['Siti', 'Nor', 'Dewi', 'Rahma', 'Aji', 'Gusti', 'Nadia', 'Fitri', 'Yuliana', 'Rini'],
    last: ['Hidayat', 'Rahman', 'Saputra', 'Anwar', 'Fauzi', 'Noor', 'Effendi', 'Kurniawan', 'Wijaya', 'Usman'],
  },
  sulut: {
    male: ['Jefry', 'Robby', 'Ferry', 'Steven', 'Hendra', 'Joppy', 'Wempy', 'Olden', 'Frits', 'Dolf'],
    female: ['Marsha', 'Vero', 'Gracia', 'Stefi', 'Meidy', 'Novita', 'Cindy', 'Kezya', 'Riska', 'Lidya'],
    last: ['Lontoh', 'Roring', 'Kandouw', 'Wenas', 'Sondakh', 'Tumbel', 'Lumowa', 'Warouw', 'Pondaag', 'Wowor', 'Katuuk'],
    skipMiddle: true,
  },
  sulawesi: {
    male: ['Andi', 'Daeng', 'La Ode', 'Syahrul', 'Irwan', 'Arif', 'Zulfikar', 'Hendra', 'Faisal'],
    female: ['Andi Tenri', 'Wa Ode', 'Siti', 'Nurul', 'Rahma', 'Risma', 'Hasna', 'Aulia', 'Fitri', 'Naila'],
    last: ['Mappanyukki', 'Karaeng', 'Makassar', 'Pattinaja', 'Hasanuddin', 'Baharuddin', 'Mappa', 'Palallo', 'Yusuf', 'Rahim', 'Syam'],
    skipMiddle: true,
  },
  maluku: {
    male: ['Jhon', 'Samuel', 'Petrus', 'Karel', 'Arnold', 'Hendrik', 'Yosua', 'Rony', 'Ferdinand', 'Marthin'],
    female: ['Ruth', 'Esther', 'Naomi', 'Debora', 'Martha', 'Lydia', 'Grace', 'Sella', 'Sarah', 'Yuliana'],
    last: ['Pattinama', 'Latuconsina', 'Pattimura', 'Wattimena', 'Leiwakabessy', 'Tuhuteru', 'Sahetapy', 'Manuhutu', 'Hehamahua', 'Pelupessy'],
    skipMiddle: true,
  },
  papua: {
    male: ['Yance', 'Frans', 'Markus', 'Yohanes', 'Benny', 'Lukas', 'Petrus', 'Karel', 'Mathius', 'Silas', 'Dortheus', 'Paskalis', 'Obed', 'Arnold', 'Eduard'],
    female: ['Yolanda', 'Maria', 'Yuliana', 'Agustina', 'Marthina', 'Selvi', 'Fransiska', 'Dorothea', 'Elisabet', 'Kristina', 'Novalina', 'Regina', 'Yosefina'],
    last: ['Wenda', 'Tabuni', 'Kogoya', 'Yoman', 'Numberi', 'Rumbiak', 'Rumkorem', 'Fakdawer', 'Wanimbo', 'Kaisepo', 'Suebu', 'Mote', 'Gebze', 'Kambuaya', 'Solossa', 'Komba', 'Imbiri', 'Wamafma', 'Korwa', 'Yoku', 'Wanggai', 'Mandowen'],
    skipMiddle: true,
  },
};

export function getRegionalNamePoolKey(provinceId?: number): string | null {
  if (!provinceId) return null;
  if (provinceId === 1) return 'aceh';
  if (provinceId === 2) return 'batak';
  if (provinceId === 3) return 'minang';
  if (provinceId >= 4 && provinceId <= 10) return 'melayu';
  if (provinceId === 11 || provinceId === 13) return 'sunda';
  if (provinceId === 12) return 'jakarta';
  if (provinceId >= 14 && provinceId <= 16) return 'jawa';
  if (provinceId === 17) return 'bali';
  if (provinceId === 18) return 'ntb';
  if (provinceId === 19) return 'ntt';
  if (provinceId >= 20 && provinceId <= 24) return 'kalimantan';
  if (provinceId === 25) return 'sulut';
  if (provinceId >= 26 && provinceId <= 30) return 'sulawesi';
  if (provinceId === 31 || provinceId === 32) return 'maluku';
  if (provinceId >= 33 && provinceId <= 38) return 'papua';
  return null;
}

export function isPapuaProvince(provinceId?: number): boolean {
  return typeof provinceId === 'number' && provinceId >= 33 && provinceId <= 38;
}

export function generateRandomOfficialName(
  gender: 'male' | 'female',
  options?: { formalThreePart?: boolean; provinceId?: number },
): { firstName: string; lastName: string; fullName: string } {
  const poolKey = getRegionalNamePoolKey(options?.provinceId);
  const regional = poolKey ? REGIONAL_NAME_POOLS[poolKey] : undefined;
  const firstPool = regional
    ? gender === 'male'
      ? regional.male
      : regional.female
    : gender === 'male'
      ? FICTIONAL_FIRST_NAMES_MALE
      : FICTIONAL_FIRST_NAMES_FEMALE;
  const lastPool = regional ? regional.last : FICTIONAL_LAST_NAMES;

  const first = firstPool[Math.floor(Math.random() * firstPool.length)];
  const last = lastPool[Math.floor(Math.random() * lastPool.length)];
  const allowMiddle = !regional?.skipMiddle;
  const useMiddle = allowMiddle && (options?.formalThreePart ?? Math.random() < 0.4);
  if (useMiddle) {
    const mid =
      FICTIONAL_MIDDLE_NAMES_OFFICIAL[
        Math.floor(Math.random() * FICTIONAL_MIDDLE_NAMES_OFFICIAL.length)
      ];
    if (mid !== first && mid !== last) {
      return {
        firstName: `${first} ${mid}`,
        lastName: last,
        fullName: `${first} ${mid} ${last}`,
      };
    }
  }
  return { firstName: first, lastName: last, fullName: `${first} ${last}` };
}
